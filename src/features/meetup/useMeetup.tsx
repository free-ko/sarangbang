"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import type { LoveResult } from "@/shared/supabase/rpc";
import { sound } from "@/shared/sound/sound";
import { toast } from "@/shared/ui/toast";
import { nowMs, toLocalMs } from "@/shared/time";
import { COUPLE, MEET_DIST, SCENE_NAME, SPOTS, type SceneId, type SpotId } from "@/features/village/world/constants";
import { usePrivateChannel } from "@/features/village/realtime/usePrivateChannel";
import { brokenHeartHtml } from "./icons";
import { bumpStood, OUTINGS, pick, WAITING_LINES, type OutingKind } from "./lines";
import {
  answerOuting,
  answerPromise,
  consoleLove,
  expirePromise,
  finishOuting,
  finishPromise,
  getOuting,
  getPromise,
  meetPromise,
  meetupError,
  outingToMovie,
  requestOuting,
  requestPromise,
} from "./api";
import { OfferModal } from "./OfferModal";
import { RoomChatModal, type RoomMsg } from "./RoomChatModal";
import { LonelyModal } from "./LonelyModal";

/** World가 넘겨주는 마을 조작. 매 렌더 새로 받아서 ref에 둬요 */
export type MeetupCtx = {
  mySid: () => string;
  scene: () => SceneId;
  me: () => { x: number; y: number };
  peerName: (sid: string) => string | null;
  peerPos: (sid: string) => { x: number; y: number; face: "left" | "right" } | null;
  sendScene: (event: string, payload: Record<string, unknown>) => void;
  goScene: (scene: SceneId) => void;
  teleport: (x: number, y: number, face: "left" | "right") => void;
  sayMe: (text: string, ms?: number) => void;
  sayPeer: (sid: string, text: string, ms?: number) => void;
  bigHeart: (x: number, y: number) => void;
  burst: (x: number, y: number) => void;
  floatyMe: (html: string, cls?: string) => void;
  addChat: (kind: string, text: string) => void;
  applyLove: (r: LoveResult, why: string) => void;
  openCinema: () => void;
  setLonely: (on: boolean) => void;
};

type Promise_ = {
  id: string;
  partnerSid: string;
  partner: string;
  spot: SpotId;
  /** 신청한 사람이면 from: 나의 의자(a), 받은 사람이면 to: 상대 의자(b) */
  role: "from" | "to";
  /** 마감 시각 (내 시계 기준 ms) */
  deadline: number;
};

type Outing = {
  id: string;
  partnerSid: string;
  partner: string;
  kind: OutingKind;
  role: "leader" | "follower";
  /** 산책 끝나는 시각 (내 시계 기준 ms). 영화면 null */
  endsAt: number | null;
};

type Offer = {
  type: "promise" | "outing";
  id: string;
  fromSid: string;
  from: string;
  spot?: SpotId;
  kind?: OutingKind;
  via: "scene" | "room";
  until: number;
};

type Pending = { type: "promise" | "outing"; id: string; partnerSid: string; partner: string; spot?: SpotId; kind?: OutingKind; via: "scene" | "room" };

type Room = { log: RoomMsg[]; asked: OutingKind | null; askedId: string | null; outingLocked: boolean };

let msgSeq = 0;
const ROOM_EVENTS = ["msg", "leave", "outing_request", "outing_answer"] as const;
const PAIR_EVENTS = ["lead_scene", "end"] as const;

/** 값과 ref를 같이 바꿔서, 같은 프레임 안의 콜백도 최신 값을 읽게 해요 */
function useStateRef<T>(init: T) {
  const [v, setV] = useState(init);
  const ref = useRef(v);
  const set = useCallback((next: T) => {
    ref.current = next;
    setV(next);
  }, []);
  return [v, ref, set] as const;
}

const mmss = (ms: number) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

/**
 * 카페 약속(US-23~25)과 같이 나가기(US-28 · 29).
 * 약속을 수락하면 두 사람은 장면이 달라도 비공개 채널 room:<id>로 도착 여부를 주고받고,
 * 같이 나가면 pair:<id>로 앞장선 사람의 장면 이동을 따라가요.
 */
export function useMeetup(ctxIn: MeetupCtx) {
  const ctx = useRef(ctxIn);
  useEffect(() => {
    ctx.current = ctxIn;
  });

  const [promise, promiseRef, setPromise] = useStateRef<Promise_ | null>(null);
  const [room, roomRef, setRoom] = useStateRef<Room | null>(null);
  const [roomOpen, setRoomOpen] = useState(false);
  const [outing, outingRef, setOuting] = useStateRef<Outing | null>(null);
  const [offer, offerRef, setOffer] = useStateRef<Offer | null>(null);
  const pendingRef = useRef<Pending | null>(null);
  const [lonely, setLonelyModal] = useState<{ partner: string; count: number; id: string } | null>(null);
  const [seat, setSeat] = useState<string | null>(null);
  const [now, setNow] = useState(0);

  // 상대가 약속 자리에 와 있는지 (room 채널 presence)
  const partnerAtSpot = useRef(false);
  const [partnerWaiting, setPartnerWaiting] = useState(false);
  const meAtSpot = useRef(false);
  const waitT = useRef(0);
  const resolving = useRef(false);
  const walkWarned = useRef(false);
  const ending = useRef(false);

  const mySid = ctxIn.mySid();

  // ── 비공개 채널 ──
  const roomCh = usePrivateChannel(promise ? `room:${promise.id}` : null, mySid, ROOM_EVENTS, {
    onPresence: (others) => {
      partnerAtSpot.current = others.some((o) => o.at_spot === true);
      setPartnerWaiting(partnerAtSpot.current);
    },
    onMessage: (ev, p) => onRoomEvent(ev, p),
  });
  const pairCh = usePrivateChannel(outing ? `pair:${outing.id}` : null, mySid, PAIR_EVENTS, {
    onMessage: (ev, p) => onPairEvent(ev, p),
  });
  const roomTrack = roomCh.track;
  useEffect(() => {
    if (roomCh.ready) void roomTrack({ sid: mySid, at_spot: meAtSpot.current });
    // track은 매 렌더 새로 만들어져서 ready가 바뀔 때만 다시 알려요
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomCh.ready, mySid]);

  // 1초마다 막대 문구를 다시 그려요
  const active = !!promise || !!outing;
  useEffect(() => {
    if (!active) return;
    const tick = () => setNow(nowMs());
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [active]);

  // ── 공통 ──
  const clearPromise = () => {
    setPromise(null);
    setRoom(null);
    setRoomOpen(false);
    partnerAtSpot.current = false;
    setPartnerWaiting(false);
    meAtSpot.current = false;
    resolving.current = false;
    if (!outingRef.current) setSeat(null);
    ctx.current.setLonely(false);
  };

  const love = (p: Promise<LoveResult>, why: string) =>
    p.then((r) => ctx.current.applyLove(r, why)).catch(() => {
      // 사랑을 못 받아도 흐름은 이어가요
    });

  const rejected = () => {
    const n = bumpStood();
    sound("sad");
    ctx.current.floatyMe(brokenHeartHtml(36), "h");
    toast(n >= 2 ? `약속이 거절됐어요… 오늘 벌써 ${n}번째예요` : "약속이 거절됐어요…");
  };

  // ── 카페 약속: 신청 ──
  async function askPromise(toSid: string, partner: string, spot: SpotId) {
    if (promiseRef.current) return toast(`이미 ${promiseRef.current.partner}님과 약속이 있어요`);
    try {
      const { promise_id } = await requestPromise(toSid, spot);
      pendingRef.current = { type: "promise", id: promise_id, partnerSid: toSid, partner, spot, via: "scene" };
      ctx.current.sendScene("promise_request", { promise_id, from: ctx.current.mySid(), to: toSid, spot });
      ctx.current.sayMe(`${SPOTS[spot].name}로 와 줄래요?`, 2500);
      // 대답 방송을 놓쳤을 때를 위해 31초 뒤 서버에 확인해요
      window.setTimeout(() => void checkPending(promise_id), 31_000);
    } catch (e) {
      toast(meetupError(e));
    }
  }

  async function checkPending(id: string) {
    const p = pendingRef.current;
    if (!p || p.id !== id) return;
    try {
      if (p.type === "promise") {
        const r = await getPromise(id);
        if (pendingRef.current?.id !== id) return;
        if (r.status === "accepted" && r.deadline) return onPromiseAccepted(p, toLocalMs(r.deadline, r.server_now));
      } else {
        const r = await getOuting(id);
        if (pendingRef.current?.id !== id) return;
        if (r.status === "accepted") return startOuting({ id, partnerSid: p.partnerSid, partner: p.partner, kind: r.kind, role: "leader", endsAt: r.ends_at ? toLocalMs(r.ends_at, r.server_now) : null });
      }
    } catch {
      // 확인을 못 하면 대답이 없었던 것으로 봐요
    }
    pendingRef.current = null;
    toast(`${p.partner}님이 대답하지 않았어요`);
    const room = roomRef.current;
    if (room) setRoom({ ...room, outingLocked: false });
  }

  function onPromiseAccepted(p: Pending, deadline: number) {
    pendingRef.current = null;
    setPromise({ id: p.id, partnerSid: p.partnerSid, partner: p.partner, spot: p.spot!, role: "from", deadline });
    ctx.current.sayPeer(p.partnerSid, "좋아요! 거기서 봐요", 3000);
    sound("chime");
    const pos = ctx.current.peerPos(p.partnerSid);
    if (pos) ctx.current.burst(pos.x, pos.y - 60);
    const msg = `${p.partner}님과 ${SPOTS[p.spot!].name}에서 만나기로 했어요. 2분 안에 카페로 가요 (7번 이동)`;
    toast(msg);
    ctx.current.addChat("알림", `${p.partner}님과 카페 약속 (${SPOTS[p.spot!].name})`);
  }

  // ── 같이 나가기: 신청 ──
  async function askOuting(toSid: string, partner: string, kind: OutingKind, via: "scene" | "room" = "scene") {
    if (outingRef.current) return toast(`지금은 ${outingRef.current.partner}님과 함께 있어요`);
    try {
      const { outing_id } = await requestOuting(toSid, kind);
      pendingRef.current = { type: "outing", id: outing_id, partnerSid: toSid, partner, kind, via };
      const payload = { outing_id, from: ctx.current.mySid(), to: toSid, kind };
      if (via === "room") {
        void roomCh.send("outing_request", payload);
        const r = roomRef.current;
        if (r) setRoom({ ...r, outingLocked: true, log: [...r.log, { id: msgSeq++, me: true, text: OUTINGS[kind].ask }] });
      } else {
        ctx.current.sendScene("outing_request", payload);
        ctx.current.addChat("알림", `${partner}님에게 "${OUTINGS[kind].ask}"`);
      }
      ctx.current.sayMe(OUTINGS[kind].ask, 2500);
      window.setTimeout(() => void checkPending(outing_id), 31_000);
    } catch (e) {
      toast(meetupError(e));
    }
  }

  // ── 신청 받기 · 대답 ──
  function receiveRequest(type: "promise" | "outing", p: Record<string, unknown>, via: "scene" | "room") {
    const me = ctx.current.mySid();
    if (p.to !== me || typeof p.from !== "string") return;
    const id = String(type === "promise" ? p.promise_id : p.outing_id);
    const from = ctx.current.peerName(p.from) ?? promiseRef.current?.partner ?? "누군가";
    const o: Offer = { type, id, fromSid: p.from, from, via, until: nowMs() + 30_000 };
    if (type === "promise") o.spot = p.spot as SpotId;
    else o.kind = p.kind as OutingKind;
    sound("chime");
    if (via === "room" && roomRef.current && o.kind) {
      setOffer(o);
      setRoom({ ...roomRef.current, asked: o.kind, askedId: id, log: [...roomRef.current.log, { id: msgSeq++, me: false, text: OUTINGS[o.kind].ask }] });
      return;
    }
    if (offerRef.current) return; // 이미 다른 신청 창이 떠 있으면 이번 신청은 30초 뒤 거절로 처리돼요
    setOffer(o);
  }

  async function answer(accept: boolean) {
    const o = offerRef.current;
    if (!o) return;
    setOffer(null);
    const room = roomRef.current;
    if (room && o.via === "room") setRoom({ ...room, asked: null, askedId: null });
    const send = (event: string, payload: Record<string, unknown>) => (o.via === "room" ? void roomCh.send(event, payload) : ctx.current.sendScene(event, payload));
    try {
      if (o.type === "promise") {
        const r = await answerPromise(o.id, accept);
        send("promise_answer", { promise_id: o.id, from: ctx.current.mySid(), to: o.fromSid, accept });
        if (accept && r.deadline) {
          setPromise({ id: o.id, partnerSid: o.fromSid, partner: o.from, spot: o.spot!, role: "to", deadline: toLocalMs(r.deadline, r.server_now) });
          ctx.current.sayMe("꼭 갈게요!", 2500);
          sound("chime");
          toast(`${o.from}님과 ${SPOTS[o.spot!].name}에서 만나기로 했어요. 2분 안에 카페로 가요 (7번 이동)`);
          ctx.current.addChat("알림", `${o.from}님과 카페 약속 (${SPOTS[o.spot!].name})`);
        } else {
          ctx.current.sayMe("미안해요, 오늘은 어려워요 ㅠ", 2500);
          toast(`${o.from}님의 약속을 거절했어요`);
        }
      } else {
        const r = await answerOuting(o.id, accept);
        send("outing_answer", { outing_id: o.id, from: ctx.current.mySid(), to: o.fromSid, accept });
        const k = o.kind!;
        if (accept) {
          ctx.current.sayMe(OUTINGS[k].yes, 2500);
          sound("chime");
          if (room && o.via === "room") pushRoom(true, "좋아요, 가요!");
          startOuting({ id: o.id, partnerSid: o.fromSid, partner: o.from, kind: k, role: "follower", endsAt: r.ends_at ? toLocalMs(r.ends_at, r.server_now) : null });
        } else {
          ctx.current.sayMe(OUTINGS[k].no, 2500);
          if (room && o.via === "room") pushRoom(true, "다음에 같이 가요!");
          else toast(`${o.from}님에게 다음에 가자고 했어요`);
        }
      }
    } catch (e) {
      toast(meetupError(e));
    }
  }

  function receiveAnswer(type: "promise" | "outing", p: Record<string, unknown>) {
    const pend = pendingRef.current;
    const id = String(type === "promise" ? p.promise_id : p.outing_id);
    if (p.to !== ctx.current.mySid() || !pend || pend.id !== id) return;
    if (type === "promise") {
      if (p.accept) {
        void getPromise(id)
          .then((r) => r.deadline && onPromiseAccepted(pend, toLocalMs(r.deadline, r.server_now)))
          .catch(() => onPromiseAccepted(pend, nowMs() + 120_000));
      } else {
        pendingRef.current = null;
        ctx.current.sayPeer(pend.partnerSid, "미안해요, 오늘은 어려워요 ㅠ", 3000);
        rejected();
      }
      return;
    }
    pendingRef.current = null;
    const k = pend.kind!;
    if (p.accept) {
      ctx.current.sayPeer(pend.partnerSid, OUTINGS[k].yes, 2500);
      sound("chime");
      if (pend.via === "room") pushRoom(false, OUTINGS[k].yes);
      void getOuting(id)
        .then((r) => startOuting({ id, partnerSid: pend.partnerSid, partner: pend.partner, kind: r.kind, role: "leader", endsAt: r.ends_at ? toLocalMs(r.ends_at, r.server_now) : null }))
        .catch(() => startOuting({ id, partnerSid: pend.partnerSid, partner: pend.partner, kind: k, role: "leader", endsAt: k === "walk" ? nowMs() + 60_000 : null }));
    } else {
      ctx.current.sayPeer(pend.partnerSid, OUTINGS[k].no, 3000);
      if (pend.via === "room") {
        pushRoom(false, OUTINGS[k].no);
        const r = roomRef.current;
        if (r) setRoom({ ...roomRef.current!, outingLocked: false });
      } else toast(`${pend.partner}님이 다음에 가자고 했어요`);
    }
  }

  // ── 둘만의 자리 ──
  function pushRoom(me: boolean, text: string) {
    const r = roomRef.current;
    if (r) setRoom({ ...r, log: [...r.log, { id: msgSeq++, me, text }] });
  }

  function startRoom() {
    const p = promiseRef.current;
    if (!p || roomRef.current) return;
    const sp = SPOTS[p.spot];
    if (p.role === "from") void meetPromise(p.id).catch(() => {});
    const [x, y] = p.role === "from" ? sp.a : sp.b;
    ctx.current.teleport(x, y, p.role === "from" ? "right" : "left");
    setSeat(p.spot);
    setRoom({ log: [], asked: null, askedId: null, outingLocked: false });
    sound("chime");
    ctx.current.bigHeart(sp.x, sp.y - 120);
    ctx.current.burst(sp.x, sp.y - 70);
    ctx.current.addChat("알림", `${p.partner}님과 ${sp.name}에서 만났어요`);
    toast(`${p.partner}님과 ${sp.name}에서 만났어요`);
    window.setTimeout(() => {
      if (roomRef.current) setRoomOpen(true);
    }, 900);
  }

  async function leaveRoom(block: boolean) {
    const p = promiseRef.current;
    if (!p || !roomRef.current) return;
    await roomCh.send("leave", { sid: ctx.current.mySid() });
    ctx.current.sayMe("오늘 즐거웠어요!", 2500);
    toast(`${p.partner}님과 둘만의 대화를 마쳤어요`);
    void love(finishPromise(p.id, block), "약속을 지켜서");
    clearPromise();
  }

  function onRoomEvent(ev: string, p: Record<string, unknown>) {
    const pr = promiseRef.current;
    if (!pr) return;
    if (ev === "msg" && typeof p.text === "string") {
      pushRoom(false, p.text.slice(0, 60));
      ctx.current.sayPeer(pr.partnerSid, "…", 900);
    } else if (ev === "leave" && roomRef.current) {
      ctx.current.sayPeer(pr.partnerSid, "오늘 즐거웠어요!", 2500);
      toast(`${pr.partner}님이 자리에서 일어났어요`);
      void love(finishPromise(pr.id, false), "약속을 지켜서");
      clearPromise();
    } else if (ev === "outing_request") receiveRequest("outing", p, "room");
    else if (ev === "outing_answer") receiveAnswer("outing", p);
  }

  function sendRoomMsg(text: string) {
    pushRoom(true, text);
    ctx.current.sayMe("…", 900);
    void roomCh.send("msg", { text });
  }

  // ── 약속 시간 끝 (R-32) ──
  function resolveDeadline() {
    const p = promiseRef.current;
    if (!p || resolving.current) return;
    resolving.current = true;
    const sp = SPOTS[p.spot];
    void expirePromise(p.id).catch(() => {});
    const meAt = meAtSpot.current;
    const partnerAt = partnerAtSpot.current;
    clearPromise();
    if (meAt && !partnerAt) {
      const n = bumpStood();
      ctx.current.setLonely(true);
      sound("sad");
      ctx.current.sayMe("…", 2000);
      window.setTimeout(() => ctx.current.sayMe("ㅠㅠ", 2500), 2000);
      ctx.current.floatyMe(brokenHeartHtml(40), "h");
      ctx.current.addChat("알림", `${p.partner}님이 ${sp.name}에 오지 않았어요…`);
      window.setTimeout(() => setLonelyModal({ partner: p.partner, count: n, id: p.id }), 1800);
      window.setTimeout(() => ctx.current.setLonely(false), 12_000);
    } else if (!meAt && partnerAt) {
      sound("sad");
      toast(`약속에 가지 않아서 ${p.partner}님이 쓸쓸하게 돌아갔어요`);
      ctx.current.addChat("알림", `${p.partner}님이 ${sp.name}에서 기다리다 돌아갔어요`);
    } else {
      toast("약속이 흐지부지됐어요");
    }
  }

  // ── 같이 나가기 ──
  function startOuting(o: Outing) {
    if (outingRef.current) return;
    pendingRef.current = null;
    // 같은 사람과 잡아 둔 카페 약속 · 둘만의 자리는 여기서 정리해요 (같이 나가기 흐름 3, 7)
    const p = promiseRef.current;
    if (p) {
      if (roomRef.current) void love(finishPromise(p.id, false), "약속을 지켜서");
      clearPromise();
    }
    walkWarned.current = false;
    ending.current = false;
    setOuting(o);
    const dest: SceneId = o.kind === "movie" ? "cinema" : "street";
    ctx.current.sayMe(o.kind === "movie" ? "영화 보러 가요!" : "번화가로 가요!", 1500);
    const begin = () => {
      const cur = outingRef.current;
      if (!cur || cur.id !== o.id) return;
      if (cur.kind === "movie") return seatMovie();
      toast(`${o.partner}님과 같이 걸어요. 1분 동안 어디든 같이 다녀요`);
      ctx.current.addChat("알림", `${o.partner}님과 번화가 산책을 시작했어요`);
      const m = ctx.current.me();
      ctx.current.burst(m.x, m.y - 60);
    };
    if (ctx.current.scene() === dest) begin();
    else {
      ctx.current.goScene(dest);
      window.setTimeout(begin, 800);
    }
  }

  function seatMovie() {
    const o = outingRef.current;
    if (!o || ctx.current.scene() !== "cinema") return;
    const [x, y] = o.role === "leader" ? COUPLE.a : COUPLE.b;
    ctx.current.teleport(x, y, o.role === "leader" ? "right" : "left");
    setSeat("couple");
    ctx.current.bigHeart(COUPLE.x, COUPLE.y - 110);
    ctx.current.burst(COUPLE.x, COUPLE.y - 70);
    ctx.current.addChat("알림", `${o.partner}님과 영화관 커플석에 앉았어요`);
    ctx.current.openCinema();
  }

  /** reason: time(산책 1분) · movie(영화 다 봤어요 · 영화관 나가기) · break(따라가다 방향키) · remote(상대가 끝냄) */
  async function endOuting(reason: "time" | "movie" | "break" | "remote") {
    const o = outingRef.current;
    if (!o || ending.current) return;
    ending.current = true;
    if (reason !== "remote") await pairCh.send("end", { sid: ctx.current.mySid() });
    setOuting(null);
    setSeat(null);
    if (o.kind === "movie") {
      if (reason !== "remote") ctx.current.sayMe("오늘 영화 재밌었어요!", 2500);
      else ctx.current.sayPeer(o.partnerSid, "오늘 영화 재밌었어요!", 2500);
      toast(`${o.partner}님과 영화를 다 봤어요`);
      void love(finishOuting(o.id), "같이 영화를 봐서");
    } else if (reason === "break") {
      toast(`${o.partner}님과의 산책을 그만뒀어요`);
      void finishOuting(o.id).catch(() => {});
    } else {
      ctx.current.sayMe(reason === "time" ? "같이 걸어서 좋았어요 ♥" : "저도요! 또 걸어요", 2500);
      toast(`${o.partner}님과 산책을 마쳤어요`);
      void love(finishOuting(o.id), "같이 산책해서");
    }
  }

  function onPairEvent(ev: string, p: Record<string, unknown>) {
    const o = outingRef.current;
    if (!o) return;
    if (ev === "lead_scene" && o.role === "follower" && typeof p.scene === "string") {
      if (p.scene !== ctx.current.scene()) ctx.current.goScene(p.scene as SceneId);
    } else if (ev === "end") void endOuting("remote");
  }

  // ── World가 부르는 것 ──

  /** 장면을 옮기기 직전 */
  function beforeScene(next: SceneId, prev: SceneId) {
    const o = outingRef.current;
    if (!o) return;
    if (prev === "cinema" && o.kind === "movie" && next !== "cinema") void endOuting("movie");
    else if (o.role === "leader") void pairCh.send("lead_scene", { scene: next });
  }

  /** 장면에 도착한 뒤 */
  function afterScene(next: SceneId) {
    const o = outingRef.current;
    if (!o || next !== "cinema") return;
    if (o.kind === "walk") {
      // 산책하다 영화관에 들어가면 영화 보기로 바뀌어요 (R-40)
      setOuting({ ...o, kind: "movie", endsAt: null });
      if (o.role === "leader") void outingToMovie(o.id).catch(() => {});
    }
    window.setTimeout(seatMovie, 350);
  }

  /** 매 프레임 (게임 루프) */
  function tick() {
    const p = promiseRef.current;
    const t = nowMs();
    if (p && !roomRef.current) {
      const sp = SPOTS[p.spot];
      const m = ctx.current.me();
      const at = ctx.current.scene() === "cafe" && Math.hypot(m.x - sp.x, m.y - sp.y) < MEET_DIST;
      if (at !== meAtSpot.current) {
        meAtSpot.current = at;
        void roomCh.track({ sid: ctx.current.mySid(), at_spot: at });
        waitT.current = t;
      }
      if (at && partnerAtSpot.current) startRoom();
      else if (t >= p.deadline) resolveDeadline();
      else if (at && t - waitT.current > 8000) {
        waitT.current = t;
        ctx.current.sayMe(pick(WAITING_LINES), 2000);
      }
    }
    const o = outingRef.current;
    if (o && o.kind === "walk" && o.endsAt) {
      if (!walkWarned.current && o.endsAt - t < 10_000) {
        walkWarned.current = true;
        toast("산책이 10초 남았어요. 영화관에 들어가면 같이 영화를 봐요");
      }
      if (t >= o.endsAt) void endOuting("time");
    }
  }

  /** 따라가는 사람이면 앞장선 사람 위치 */
  function followTarget() {
    const o = outingRef.current;
    if (!o || o.kind !== "walk" || o.role !== "follower") return null;
    return ctx.current.peerPos(o.partnerSid);
  }

  // ── 그리기 ──
  let bar: string | null = null;
  if (promise && !room) {
    const sp = SPOTS[promise.spot];
    const left = mmss(promise.deadline - now);
    bar = partnerWaiting ? `${promise.partner}님이 ${sp.name}에서 기다리고 있어요 · ${left}` : `${promise.partner}님과 ${sp.name} 약속 · ${left} 남음`;
  } else if (outing) {
    bar =
      outing.kind === "movie"
        ? `${outing.partner}님과 영화 보는 중 · 스크린 앞에서 Space로 창을 열어요`
        : `${outing.partner}님과 같이 걷는 중 · ${mmss((outing.endsAt ?? now) - now)} 남음 · 영화관에 들어가면 같이 영화를 봐요`;
  }

  let ui: ReactNode = null;
  if (lonely) {
    ui = (
      <LonelyModal
        partner={lonely.partner}
        count={lonely.count}
        onCoffee={() => {
          const id = lonely.id;
          setLonelyModal(null);
          ctx.current.setLonely(false);
          ctx.current.sayMe("다음엔 오겠지!", 2500);
          void love(consoleLove(id), "씩씩하게 기다려서");
        }}
      />
    );
  } else if (room && roomOpen && promise) {
    ui = (
      <RoomChatModal
        partner={promise.partner}
        spotName={SPOTS[promise.spot].name}
        log={room.log}
        asked={room.asked}
        outingLocked={room.outingLocked}
        onSend={sendRoomMsg}
        onAskOuting={(k) => void askOuting(promise.partnerSid, promise.partner, k, "room")}
        onAnswerOuting={(a) => void answer(a)}
        onLeave={(b) => void leaveRoom(b)}
      />
    );
  } else if (offer && offer.via === "scene") {
    const isPromise = offer.type === "promise";
    ui = (
      <OfferModal
        key={offer.id}
        title={isPromise ? "카페 약속 신청" : offer.kind === "movie" ? "같이 영화 보기 신청" : "같이 산책하기 신청"}
        sub={isPromise ? `${offer.from}님이 둘이서 이야기하고 싶대요` : `${offer.from}님이 ${OUTINGS[offer.kind!].asked}`}
        quote={isPromise ? `카페 ${SPOTS[offer.spot!].name}로 와 주세요. 기다릴게요!` : OUTINGS[offer.kind!].ask}
        note={
          isPromise
            ? `수락하면 2분 안에 카페 ${SPOTS[offer.spot!].name}로 가야 해요. 둘이 만나면 다른 사람은 들을 수 없는 조용한 자리가 열려요.`
            : offer.kind === "movie"
              ? "수락하면 같이 영화관 커플석에 앉아요. 둘 중 한 사람이 영화 다 봤어요를 누르거나 영화관을 나가면 끝나요."
              : `수락하면 1분 동안 ${offer.from}님 옆을 따라 걸어요. 방향키를 누르면 산책이 끝나요.`
        }
        until={offer.until}
        onAnswer={(a) => void answer(a)}
      />
    );
  }

  return {
    ui,
    bar,
    /** 이 훅의 창이 떠 있거나 둘만의 자리에 앉아 있으면 true (캐릭터를 못 움직여요) */
    blocking: () => !!roomRef.current || !!lonely || (!!offerRef.current && offerRef.current.via === "scene"),
    inRoom: () => !!roomRef.current,
    seat,
    partnerSid: outing?.partnerSid ?? (room ? promise?.partnerSid : null) ?? null,
    promiseWith: promise?.partner ?? null,
    outingWith: outing?.partner ?? null,
    isMovieDate: () => outingRef.current?.kind === "movie" && ctx.current.scene() === "cinema",
    hasPromise: !!promise,
    promiseSpot: promise?.spot ?? null,
    askPromise,
    askOuting,
    endMovie: () => void endOuting("movie"),
    followBreak: () => void endOuting("break"),
    followTarget,
    tick,
    beforeScene,
    afterScene,
    onSceneEvent(ev: string, p: Record<string, unknown>) {
      if (ev === "promise_request") receiveRequest("promise", p, "scene");
      else if (ev === "outing_request") receiveRequest("outing", p, "scene");
      else if (ev === "promise_answer") receiveAnswer("promise", p);
      else if (ev === "outing_answer") receiveAnswer("outing", p);
    },
    sceneName: (s: SceneId) => SCENE_NAME[s],
  };
}
