"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { SPEED, moveWithin, type IPoint, type TFace, type TSceneId } from "@/entities/scene";
import { useLatestRef } from "@/shared/hooks";
import { callRpc, createClient } from "@/shared/supabase";
import type { IFrame } from "../world/useGameLoop";

// [정책]: presence에는 사용자 id를 넣지 않아요 (R-02).
export interface IPeerMeta {
  sid: string;
  nickname: string;
  color: string;
  level: number;
  seat?: string | null;
  with?: string | null;
}

export const SCENE_EVENTS = [
  "promise_request",
  "promise_answer",
  "outing_request",
  "outing_answer",
  "cinema_sync",
  "cinema_react",
  "music_sync",
  "music_invite",
  "music_answer",
  "wish_hung",
] as const;
export type TSceneEvent = (typeof SCENE_EVENTS)[number];

interface IPositionFix extends IPoint {
  remainingSec: number;
}

export interface IPeerState extends IPoint {
  dx: number;
  dy: number;
  face: TFace;
  fix: IPositionFix | null;
  isKnown: boolean;
}

export type TChannelStatus = "connecting" | "online" | "offline" | "full";

interface ISendState {
  dx: number;
  dy: number;
  sentAt: number;
  isPending: boolean;
  isHidden: boolean;
}

interface IMovePayload extends IPoint {
  sid: string;
  dx: number;
  dy: number;
}

// [정책]: 한 마을 최대 인원은 30명이에요 (D-11).
const MAX_PEOPLE = 30;
// [정책]: 움직이는 동안 2초마다 위치를 다시 맞추고, move는 초당 2번을 넘지 않게 묶어요 (D-13).
const RESYNC_MS = 2000;
const MIN_SEND_GAP_MS = 500;
const POSITION_FIX_SEC = 0.2;
const FAILED_STATUSES: readonly string[] = ["CHANNEL_ERROR", "TIMED_OUT", "CLOSED"];

const faceOf = (dx: number): TFace => (dx < 0 ? "left" : "right");

interface IStepPeerParams {
  scene: TSceneId;
  peer: IPeerState;
  deltaSec: number;
}

function stepPeer({ scene, peer, deltaSec }: IStepPeerParams) {
  if (peer.dx || peer.dy) {
    const length = Math.hypot(peer.dx, peer.dy);
    const stepX = (peer.dx / length) * SPEED * deltaSec;
    const stepY = (peer.dy / length) * SPEED * deltaSec;
    moveWithin({ scene, position: peer, target: { x: peer.x + stepX, y: peer.y + stepY } });
    if (peer.fix) moveWithin({ scene, position: peer.fix, target: { x: peer.fix.x + stepX, y: peer.fix.y + stepY } });
  }
  const fix = peer.fix;
  if (!fix) return;
  const blend = Math.min(1, deltaSec / fix.remainingSec);
  peer.x += (fix.x - peer.x) * blend;
  peer.y += (fix.y - peer.y) * blend;
  fix.remainingSec -= deltaSec;
  if (fix.remainingSec > 0) return;
  peer.x = fix.x;
  peer.y = fix.y;
  peer.fix = null;
}

interface IVillageChannelHandlers {
  onEmote: (sid: string) => void;
  onLevel: (sid: string, level: number) => void;
  onEvent?: (event: TSceneEvent, payload: Record<string, unknown>) => void;
}

interface IUseVillageChannelParams {
  scene: TSceneId;
  me: Omit<IPeerMeta, "sid">;
  isEnabled: boolean;
  isTracking: boolean;
  handlers: IVillageChannelHandlers;
}

// [주의]: 접속 목록(presence)만 React 상태로 두고 위치는 ref에 둬요. 위치를 상태로 바꾸면 프레임마다 마을 전체가 다시 그려져요.
export function useVillageChannel({ scene, me, isEnabled, isTracking, handlers }: IUseVillageChannelParams) {
  const [peers, setPeers] = useState<IPeerMeta[]>([]);
  const [status, setStatus] = useState<TChannelStatus>(isEnabled ? "connecting" : "online");
  const sidRef = useRef<string>("");
  const channelRef = useRef<RealtimeChannel | null>(null);
  const statesRef = useRef<Map<string, IPeerState>>(new Map());
  const sendStateRef = useRef<ISendState>({ dx: 0, dy: 0, sentAt: 0, isPending: false, isHidden: false });
  const handlersRef = useLatestRef(handlers);
  const meRef = useLatestRef(me);

  const tick = useCallback(
    ({ deltaSec, player, direction }: IFrame) => {
      const channel = channelRef.current;
      const sendState = sendStateRef.current;
      const now = performance.now();
      if (channel && status === "online" && isTracking) {
        const signal = sendState.isHidden ? { dx: 0, dy: 0 } : direction;
        const isChanged = signal.dx !== sendState.dx || signal.dy !== sendState.dy;
        const isResyncDue = !!(signal.dx || signal.dy) && now - sendState.sentAt >= RESYNC_MS;
        const isGapOver = now - sendState.sentAt >= MIN_SEND_GAP_MS;
        const isHiddenIdle = sendState.isHidden && !isChanged && !sendState.isPending;
        if ((isChanged || isResyncDue || sendState.isPending) && isGapOver && !isHiddenIdle) {
          const payload: IMovePayload = { sid: sidRef.current, x: Math.round(player.x), y: Math.round(player.y), dx: signal.dx, dy: signal.dy };
          void channel.send({ type: "broadcast", event: "move", payload });
          sendStateRef.current = { ...sendState, dx: signal.dx, dy: signal.dy, sentAt: now, isPending: false };
        } else if (isChanged) {
          sendState.isPending = true;
        }
      }
      // [정책]: 다른 참여자는 받은 방향으로 같은 속도와 같은 충돌 규칙을 써서 이 화면에서 직접 움직여요.
      for (const peer of statesRef.current.values()) stepPeer({ scene, peer, deltaSec });
    },
    [scene, status, isTracking],
  );

  const send = useCallback((event: string, payload: Record<string, unknown>) => {
    if (!isTracking) return;
    void channelRef.current?.send({ type: "broadcast", event, payload: { sid: sidRef.current, ...payload } });
  }, [isTracking]);

  useEffect(
    function joinSceneChannel() {
      if (!isEnabled) return;
      const supabase = createClient();
      const peerStates = statesRef.current;
      let isCancelled = false;
      let joinedChannel: RealtimeChannel | null = null;

      const handleVisibility = () => {
        sendStateRef.current.isHidden = document.hidden;
        // [정책]: 탭을 숨기기 직전에 멈춤 신호를 한 번 보내요.
        if (document.hidden) sendStateRef.current.isPending = true;
      };
      document.addEventListener("visibilitychange", handleVisibility);

      const syncPeers = (channel: RealtimeChannel) => {
        const list = Object.values(channel.presenceState<IPeerMeta>())
          .map((metas) => metas[0])
          .filter((meta): meta is IPeerMeta & { presence_ref: string } => !!meta && meta.sid !== sidRef.current);
        for (const key of peerStates.keys()) if (!list.some((meta) => meta.sid === key)) peerStates.delete(key);
        setPeers(list.map(({ sid, nickname, color, level, seat, with: withSid }) => ({ sid, nickname, color, level, seat: seat ?? null, with: withSid ?? null })));
      };

      const receiveMove = (payload: IMovePayload) => {
        const { sid, x, y, dx, dy } = payload;
        const peer = peerStates.get(sid);
        if (!peer || !peer.isKnown) {
          peerStates.set(sid, { x, y, dx, dy, face: faceOf(dx), fix: null, isKnown: true });
          return;
        }
        peer.dx = dx;
        peer.dy = dy;
        if (dx) peer.face = faceOf(dx);
        peer.fix = { x, y, remainingSec: POSITION_FIX_SEC };
      };

      const enter = async (channel: RealtimeChannel) => {
        // [정책]: 구경 중인 손님은 듣기만 하고 접속 목록에 올라가지 않아서 다른 사람 화면에 보이지 않아요.
        if (!isTracking) return setStatus("online");
        // [정책]: 가득 찼으면 들어가지 않아요 (D-11).
        if (Object.keys(channel.presenceState()).length >= MAX_PEOPLE) {
          setStatus("full");
          await channel.unsubscribe();
          return;
        }
        try {
          // [정책]: 다른 사람이 나에게 약속을 신청할 수 있게 sid를 서버에만 등록해요.
          await callRpc("register_session", { p_sid: sidRef.current });
        } catch {
          // [정책]: 등록에 실패해도 돌아다니는 데는 문제가 없어서 그대로 들어가요.
        }
        if (isCancelled) return;
        await channel.track({ sid: sidRef.current, ...meRef.current });
        setStatus("online");
        sendStateRef.current.sentAt = 0;
        sendStateRef.current.isPending = true;
      };

      const listen = (channel: RealtimeChannel) => {
        channel
          .on("presence", { event: "sync" }, () => syncPeers(channel))
          .on("presence", { event: "join" }, () => {
            sendStateRef.current.isPending = true;
          })
          .on("broadcast", { event: "move" }, ({ payload }) => receiveMove(payload as IMovePayload))
          .on("broadcast", { event: "emote" }, ({ payload }) => handlersRef.current.onEmote((payload as { sid: string }).sid))
          .on("broadcast", { event: "level" }, ({ payload }) => {
            const { sid, level } = payload as { sid: string; level: number };
            handlersRef.current.onLevel(sid, level);
          });
        for (const eventName of SCENE_EVENTS) {
          channel.on("broadcast", { event: eventName }, ({ payload }) => handlersRef.current.onEvent?.(eventName, payload as Record<string, unknown>));
        }
        channel.subscribe((subscribeStatus) => {
          if (subscribeStatus === "SUBSCRIBED") return void enter(channel);
          if (FAILED_STATUSES.includes(subscribeStatus)) setStatus((previousStatus) => (previousStatus === "full" ? previousStatus : "offline"));
        });
      };

      const join = async () => {
        // [라이브러리]: supabase-js는 같은 이름의 채널을 재사용해요. 정리가 끝나기 전에 새로 만들면 구독이 꼬여서 남은 채널을 먼저 지워요.
        const leftover = supabase.getChannels().find((channel) => channel.topic === `realtime:${scene}`);
        if (leftover) await supabase.removeChannel(leftover);
        if (isCancelled) return;
        // [정책]: sid는 페이지를 연 동안 하나만 써요. 장면을 옮겨도 약속 상대를 계속 알아볼 수 있어요.
        if (!sidRef.current) sidRef.current = crypto.randomUUID();
        const channel = supabase.channel(scene, { config: { presence: { key: sidRef.current }, broadcast: { self: false } } });
        joinedChannel = channel;
        channelRef.current = channel;
        listen(channel);
      };
      void join();

      return function leaveSceneChannel() {
        isCancelled = true;
        document.removeEventListener("visibilitychange", handleVisibility);
        if (joinedChannel) void supabase.removeChannel(joinedChannel);
        channelRef.current = null;
        peerStates.clear();
        setPeers([]);
      };
    },
    [scene, isEnabled, isTracking, handlersRef, meRef],
  );

  useEffect(
    function retrackMyPresence() {
      const channel = channelRef.current;
      if (!channel || status !== "online" || !isTracking) return;
      void channel.track({ sid: sidRef.current, ...meRef.current });
    },
    [me.level, me.nickname, me.color, me.seat, me.with, status, isTracking, meRef],
  );

  return {
    data: { peers, status, statesRef },
    actions: {
      tick,
      mySid: () => sidRef.current,
      send,
      resync: () => {
        sendStateRef.current.isPending = true;
        sendStateRef.current.sentAt = 0;
      },
      sendEmote: () => send("emote", {}),
      sendLevel: (level: number) => send("level", { level }),
    },
  };
}
