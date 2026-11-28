"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { createClient } from "@/shared/supabase/client";
import { callRpc } from "@/shared/supabase/rpc";
import { SPEED, type SceneId } from "../world/constants";
import { moveWithin } from "../world/collision";
import type { Player } from "../world/useGameLoop";

/**
 * presence에 싣는 내용. 사용자 id는 넣지 않아요 (R-02).
 * seat: 둘만의 자리(window · sofa · corner)나 커플석(couple)에 앉아 있으면 그 자리, with: 같이 있는 사람 sid
 */
export type PeerMeta = {
  sid: string;
  nickname: string;
  color: string;
  level: number;
  seat?: string | null;
  with?: string | null;
};

/** 장면 채널로 주고받는 그 밖의 방송 (PRD 10. 실시간) */
export const SCENE_EVENTS = [
  "confess",
  "confess_reply",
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
export type SceneEvent = (typeof SCENE_EVENTS)[number];

/** 다른 참여자의 그리기 상태. 게임 루프가 매 프레임 바꿔요 */
export type PeerState = {
  x: number;
  y: number;
  dx: number;
  dy: number;
  face: "left" | "right";
  /** 새 move를 받으면 0.2초 동안 받은 위치로 부드럽게 맞춰요 */
  fix: { x: number; y: number; left: number } | null;
  known: boolean;
};

export type ChannelStatus = "connecting" | "online" | "offline" | "full";

/** 한 마을 최대 인원 (D-11) */
const MAX_PEOPLE = 30;
/** 움직이는 동안 위치를 다시 맞추는 간격 (D-13) */
const RESYNC_MS = 2000;
/** move는 초당 2번을 넘지 않게 묶어요 */
const MIN_GAP_MS = 500;
const FIX_SEC = 0.2;

type Handlers = {
  onChat: (meta: PeerMeta, text: string) => void;
  onEmote: (sid: string) => void;
  onLevel: (sid: string, level: number) => void;
  /** SCENE_EVENTS 방송을 받았을 때 */
  onEvent?: (event: SceneEvent, payload: Record<string, unknown>) => void;
  /** 채널에 들어가서 sid를 서버에 등록한 뒤 */
  onJoined?: () => void;
};

type Options = {
  scene: SceneId;
  me: Omit<PeerMeta, "sid">;
  /** 실시간을 쓰지 않는 미리보기(/dev)에서는 false */
  enabled: boolean;
} & Handlers;

/**
 * 장면 실시간 채널 (PRD 10. 실시간, D-13 · D-14).
 * 접속 목록(presence)만 React 상태로 두고, 위치는 ref에 둬서 게임 루프가 직접 그려요.
 */
export function useVillageChannel({ scene, me, enabled, ...handlers }: Options) {
  const [peers, setPeers] = useState<PeerMeta[]>([]);
  const [status, setStatus] = useState<ChannelStatus>(enabled ? "connecting" : "online");
  const sid = useRef<string>("");
  const channelRef = useRef<RealtimeChannel | null>(null);
  const states = useRef(new Map<string, PeerState>());
  const handlersRef = useRef(handlers);
  const meRef = useRef(me);
  useEffect(() => {
    handlersRef.current = handlers;
    meRef.current = me;
  });

  // 보내기 상태
  const sent = useRef({ dx: 0, dy: 0, at: 0, pending: false, hidden: false });

  useEffect(() => {
    if (!enabled) return;
    const supabase = createClient();
    const peerStates = states.current;
    let cancelled = false;
    let channel: RealtimeChannel | null = null;

    const onVisibility = () => {
      sent.current.hidden = document.hidden;
      if (document.hidden) sent.current.pending = true; // 숨기기 직전에 멈춤 신호를 보내요
    };
    document.addEventListener("visibilitychange", onVisibility);

    // 같은 장면 채널이 아직 정리 중이면(개발 모드 StrictMode 재실행, 장면 재입장) 끝날 때까지 기다려요.
    // supabase-js는 같은 이름의 채널을 재사용해서, 정리 전에 새로 만들면 구독이 꼬여요.
    const start = async () => {
      const leftover = supabase.getChannels().find((c) => c.topic === `realtime:${scene}`);
      if (leftover) await supabase.removeChannel(leftover);
      if (cancelled) return;
      // sid는 이번 접속(페이지를 연 동안) 하나만 써요. 장면을 옮겨도 같아서 약속 · 같이 나가기 상대를 계속 알아볼 수 있어요
      if (!sid.current) sid.current = crypto.randomUUID();
      channel = supabase.channel(scene, {
        config: { presence: { key: sid.current }, broadcast: { self: false } },
      });
      channelRef.current = channel;
      connect(channel);
    };

    const connect = (channel: RealtimeChannel) => {

    const syncPeers = () => {
      const list = Object.values(channel.presenceState<PeerMeta>())
        .map((metas) => metas[0])
        .filter((m): m is PeerMeta & { presence_ref: string } => !!m && m.sid !== sid.current);
      for (const key of peerStates.keys()) if (!list.some((m) => m.sid === key)) peerStates.delete(key);
      setPeers(list.map(({ sid, nickname, color, level, seat, with: w }) => ({ sid, nickname, color, level, seat: seat ?? null, with: w ?? null })));
      return list.length + 1;
    };

    channel
      .on("presence", { event: "sync" }, () => {
        syncPeers();
      })
      .on("broadcast", { event: "move" }, ({ payload }) => {
        const { sid: from, x, y, dx, dy } = payload as { sid: string; x: number; y: number; dx: number; dy: number };
        const st = peerStates.get(from);
        if (!st || !st.known) {
          peerStates.set(from, { x, y, dx, dy, face: dx < 0 ? "left" : "right", fix: null, known: true });
          return;
        }
        st.dx = dx;
        st.dy = dy;
        if (dx) st.face = dx < 0 ? "left" : "right";
        st.fix = { x, y, left: FIX_SEC };
      })
      .on("broadcast", { event: "chat" }, ({ payload }) => {
        const { sid: from, text } = payload as { sid: string; text: string };
        const meta = channel.presenceState<PeerMeta>()[from]?.[0];
        if (meta && typeof text === "string") handlersRef.current.onChat(meta, text.slice(0, 40));
      })
      .on("broadcast", { event: "emote" }, ({ payload }) => handlersRef.current.onEmote((payload as { sid: string }).sid))
      .on("presence", { event: "join" }, () => {
        // 새로 들어온 사람이 내 위치를 알 수 있게 한 번 보내요
        sent.current.pending = true;
      })
      .on("broadcast", { event: "level" }, ({ payload }) => {
        const { sid: from, level } = payload as { sid: string; level: number };
        handlersRef.current.onLevel(from, level);
      });
    for (const ev of SCENE_EVENTS) {
      channel.on("broadcast", { event: ev }, ({ payload }) => handlersRef.current.onEvent?.(ev, payload as Record<string, unknown>));
    }
    channel
      .subscribe(async (s) => {
        if (s === "SUBSCRIBED") {
          // 가득 찼으면 들어가지 않아요 (D-11)
          if (Object.keys(channel.presenceState()).length >= MAX_PEOPLE) {
            setStatus("full");
            await channel.unsubscribe();
            return;
          }
          // 다른 사람이 나에게 약속 · 같이 나가기를 신청할 수 있게 sid를 서버에만 등록해요
          try {
            await callRpc("register_session", { p_sid: sid.current });
          } catch {
            // 등록에 실패해도 돌아다니는 데는 문제가 없어요
          }
          if (cancelled) return;
          await channel.track({ sid: sid.current, ...meRef.current });
          setStatus("online");
          handlersRef.current.onJoined?.();
          sent.current.at = 0; // 들어오자마자 내 위치를 알려요
          sent.current.pending = true;
        } else if (s === "CHANNEL_ERROR" || s === "TIMED_OUT" || s === "CLOSED") {
          setStatus((prev) => (prev === "full" ? prev : "offline"));
        }
      });
    };
    start();

    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", onVisibility);
      // 나가면 presence에서도 빠져요 (D-14)
      if (channel) supabase.removeChannel(channel);
      channelRef.current = null;
      peerStates.clear();
      setPeers([]);
    };
  }, [scene, enabled]);

  // 레벨 · 닉네임 · 옷 색이 바뀌면 presence를 다시 알려요
  useEffect(() => {
    const ch = channelRef.current;
    if (!ch || status !== "online") return;
    ch.track({ sid: sid.current, ...meRef.current });
  }, [me.level, me.nickname, me.color, me.seat, me.with, status]);

  /** 매 프레임: 내 이동 신호를 보내고 다른 참여자 위치를 계산해요 */
  const tick = useCallback(
    (dt: number, player: Player, dir: { dx: number; dy: number }) => {
      const ch = channelRef.current;
      const s = sent.current;
      const now = performance.now();

      if (ch && status === "online") {
        const hiddenStop = s.hidden ? { dx: 0, dy: 0 } : dir;
        const changed = hiddenStop.dx !== s.dx || hiddenStop.dy !== s.dy;
        const resync = (hiddenStop.dx || hiddenStop.dy) && now - s.at >= RESYNC_MS;
        if ((changed || resync || s.pending) && now - s.at >= MIN_GAP_MS && !(s.hidden && !changed && !s.pending)) {
          ch.send({
            type: "broadcast",
            event: "move",
            payload: { sid: sid.current, x: Math.round(player.x), y: Math.round(player.y), dx: hiddenStop.dx, dy: hiddenStop.dy },
          });
          s.dx = hiddenStop.dx;
          s.dy = hiddenStop.dy;
          s.at = now;
          s.pending = false;
        } else if (changed) {
          s.pending = true; // 0.5초가 지나면 보내요
        }
      }

      // 다른 참여자: 받은 방향으로 같은 속도 · 같은 충돌 규칙으로 직접 움직여요
      for (const st of states.current.values()) {
        if (st.dx || st.dy) {
          const len = Math.hypot(st.dx, st.dy);
          const step = { x: st.x, y: st.y };
          moveWithin(scene, step, st.x + (st.dx / len) * SPEED * dt, st.y + (st.dy / len) * SPEED * dt);
          st.x = step.x;
          st.y = step.y;
          if (st.fix) {
            const t2 = { x: st.fix.x, y: st.fix.y };
            moveWithin(scene, t2, st.fix.x + (st.dx / len) * SPEED * dt, st.fix.y + (st.dy / len) * SPEED * dt);
            st.fix.x = t2.x;
            st.fix.y = t2.y;
          }
        }
        if (st.fix) {
          const k = Math.min(1, dt / st.fix.left);
          st.x += (st.fix.x - st.x) * k;
          st.y += (st.fix.y - st.y) * k;
          st.fix.left -= dt;
          if (st.fix.left <= 0) {
            st.x = st.fix.x;
            st.y = st.fix.y;
            st.fix = null;
          }
        }
      }
    },
    [scene, status],
  );

  const send = useCallback((event: string, payload: Record<string, unknown>) => {
    channelRef.current?.send({ type: "broadcast", event, payload: { sid: sid.current, ...payload } });
  }, []);

  return {
    peers,
    status,
    states,
    tick,
    /** 지금 접속의 sid */
    mySid: () => sid.current,
    send,
    /** 자리에 앉거나 순간 이동한 뒤 내 위치를 바로 알려요 */
    resync: () => {
      sent.current.pending = true;
      sent.current.at = 0;
    },
    sendChat: (text: string) => send("chat", { text: text.slice(0, 40) }),
    sendEmote: () => send("emote", {}),
    sendLevel: (level: number) => send("level", { level }),
  };
}
