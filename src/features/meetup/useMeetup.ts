"use client";

import { useEffect, useRef, useState } from "react";
import { COUPLE, MEET_DIST, SPOTS, type TSceneId, type TSpotId } from "@/entities/scene";
import { useLatestRef } from "@/shared/hooks";
import { usePrivateChannel } from "@/shared/realtime";
import { sound } from "@/shared/sound";
import type { ILoveResult } from "@/shared/supabase";
import { nowMs, toLocalMs } from "@/shared/time";
import { toast } from "@/shared/ui";
import {
  answerOuting,
  answerPromise,
  arrivePromise,
  consoleLove,
  expirePromise,
  finishOuting,
  finishPromise,
  getOuting,
  getPromise,
  meetPromise,
  meetupErrorText,
  outingToMovie,
  requestOuting,
  requestPromise,
} from "./api";
import { brokenHeartHtml } from "./icons";
import { countStoodUp, OUTINGS, pickRandom, WAITING_LINES, type TOutingKind } from "./lines";
import { meetupBarText } from "./meetupText";
import type {
  ILonelyState,
  IMeetupContext,
  IMeetupOffer,
  IMeetupOuting,
  IMeetupPromise,
  IMeetupRoom,
  IPendingRequest,
  TOutingEndReason,
  TRequestType,
  TRequestVia,
} from "./meetupTypes";
import { useStateRef } from "./useStateRef";

const ROOM_EVENTS = ["msg", "leave", "outing_request", "outing_answer"] as const;
const PAIR_EVENTS = ["lead_scene", "end"] as const;
// [정책]: 서버(meet_promise, expire_promise)는 마감 뒤 5초까지 받아 줘요. 그보다 조금 더 기다린 뒤 결과를 정해요.
const DEADLINE_GRACE_MS = 6000;
const ANSWER_TIMEOUT_MS = 30_000;
const PENDING_CHECK_DELAY_MS = 31_000;
const BAR_TICK_MS = 1000;
const MEET_RETRY_COUNT = 4;
const MEET_RETRY_DELAY_MS = 800;
const ROOM_OPEN_DELAY_MS = 900;
const WAITING_LINE_GAP_MS = 8000;
const WALK_WARNING_MS = 10_000;
const LONELY_MODAL_DELAY_MS = 1800;
const LONELY_SHADE_MS = 12_000;
const SCENE_ARRIVE_DELAY_MS = 800;
const SEAT_MOVIE_DELAY_MS = 350;
const ROOM_MESSAGE_MAX = 60;
const SPEECH_MS = 2500;
const PARTNER_SPEECH_MS = 3000;
const TYPING_SPEECH_MS = 900;
const HEART_ABOVE_HEAD_PX = 60;
const DOUBLE_STOOD_COUNT = 2;

let roomMessageSeq = 0;

const localEndsAt = (endsAt: number | null, serverNow: number) => (endsAt ? toLocalMs(endsAt, serverNow) : null);

interface IAskPromiseParams {
  toSid: string;
  partner: string;
  spot: TSpotId;
}

interface IAskOutingParams {
  toSid: string;
  partner: string;
  kind: TOutingKind;
  via?: TRequestVia;
}

interface IReceiveRequestParams {
  type: TRequestType;
  payload: Record<string, unknown>;
  via: TRequestVia;
}

export function useMeetup(context: IMeetupContext) {
  const contextRef = useLatestRef(context);

  const [promise, promiseRef, setPromise] = useStateRef<IMeetupPromise | null>(null);
  const [room, roomRef, setRoom] = useStateRef<IMeetupRoom | null>(null);
  const [outing, outingRef, setOuting] = useStateRef<IMeetupOuting | null>(null);
  const [offer, offerRef, setOffer] = useStateRef<IMeetupOffer | null>(null);
  const [lonely, setLonelyState] = useState<ILonelyState | null>(null);
  const [isRoomOpen, setIsRoomOpen] = useState<boolean>(false);
  const [seat, setSeat] = useState<string | null>(null);
  const [now, setNow] = useState<number>(0);
  const [isPartnerWaiting, setIsPartnerWaiting] = useState<boolean>(false);
  // [정책]: 약속과 같이 나가기 신청은 따로 둬서 서로 덮어쓰지 않아요.
  const pendingsRef = useRef<Record<TRequestType, IPendingRequest | null>>({ promise: null, outing: null });
  const isPartnerAtSpotRef = useRef<boolean>(false);
  const isMeAtSpotRef = useRef<boolean>(false);
  const waitingSinceRef = useRef<number>(0);
  const isResolvingRef = useRef<boolean>(false);
  const isWalkWarnedRef = useRef<boolean>(false);
  const isEndingRef = useRef<boolean>(false);

  const mySid = context.mySid();
  const isActive = !!promise || !!outing;

  const roomChannel = usePrivateChannel({
    topic: promise ? `room:${promise.id}` : null,
    sid: mySid,
    events: ROOM_EVENTS,
    handlers: {
      onPresence: (others) => {
        isPartnerAtSpotRef.current = others.some((other) => other.at_spot === true);
        setIsPartnerWaiting(isPartnerAtSpotRef.current);
      },
      onMessage: (event, payload) => handleRoomEvent(event, payload),
    },
  });
  const pairChannel = usePrivateChannel({
    topic: outing ? `pair:${outing.id}` : null,
    sid: mySid,
    events: PAIR_EVENTS,
    handlers: { onMessage: (event, payload) => handlePairEvent(event, payload) },
  });
  const trackRoomRef = useLatestRef(roomChannel.actions.track);

  const clearPromise = () => {
    if (offerRef.current?.via === "room") setOffer(null);
    setPromise(null);
    setRoom(null);
    setIsRoomOpen(false);
    isPartnerAtSpotRef.current = false;
    setIsPartnerWaiting(false);
    isMeAtSpotRef.current = false;
    isResolvingRef.current = false;
    if (!outingRef.current) setSeat(null);
    contextRef.current.setLonely(false);
  };

  const receiveLove = (request: Promise<ILoveResult>, reason: string) =>
    request
      .then((result) => contextRef.current.applyLove(result, reason))
      .catch(() => {
        // [정책]: 사랑을 받지 못해도 만남 흐름은 이어가요.
      });

  const showRejected = () => {
    const stoodCount = countStoodUp();
    sound("sad");
    contextRef.current.floatyMe({ html: brokenHeartHtml(36), className: "h" });
    toast(stoodCount >= DOUBLE_STOOD_COUNT ? `약속이 거절됐어요… 오늘 벌써 ${stoodCount}번째예요` : "약속이 거절됐어요…");
  };

  const pushRoomMessage = (isMine: boolean, text: string) => {
    const currentRoom = roomRef.current;
    if (currentRoom) setRoom({ ...currentRoom, log: [...currentRoom.log, { id: roomMessageSeq++, isMine, text }] });
  };

  async function askPromise({ toSid, partner, spot }: IAskPromiseParams) {
    if (promiseRef.current) return toast(`이미 ${promiseRef.current.partner}님과 약속이 있어요`);
    try {
      const { promise_id: promiseId } = await requestPromise(toSid, spot);
      pendingsRef.current.promise = { type: "promise", id: promiseId, partnerSid: toSid, partner, spot, via: "scene" };
      contextRef.current.sendScene("promise_request", { promise_id: promiseId, from: contextRef.current.mySid(), to: toSid, spot });
      contextRef.current.sayMe({ text: `${SPOTS[spot].name}로 와 줄래요?`, durationMs: SPEECH_MS });
      // [정책]: 대답 방송을 놓쳤을 수 있어서 대답 시간이 지나면 서버에 한 번 더 확인해요.
      window.setTimeout(() => void checkPending("promise", promiseId), PENDING_CHECK_DELAY_MS);
    } catch (error) {
      toast(meetupErrorText(error));
    }
  }

  async function checkPending(type: TRequestType, requestId: string) {
    const pending = pendingsRef.current[type];
    if (!pending || pending.id !== requestId) return;
    try {
      if (type === "promise") {
        const response = await getPromise(requestId);
        if (pendingsRef.current.promise?.id !== requestId) return;
        if (response.status === "accepted" && response.deadline) return handlePromiseAccepted(pending, toLocalMs(response.deadline, response.server_now));
      } else {
        const response = await getOuting(requestId);
        if (pendingsRef.current.outing?.id !== requestId) return;
        if (response.status === "accepted") {
          return startOuting({ id: requestId, partnerSid: pending.partnerSid, partner: pending.partner, kind: response.kind, role: "leader", endsAt: localEndsAt(response.ends_at, response.server_now) });
        }
      }
    } catch {
      // [정책]: 확인하지 못하면 대답이 없었던 것으로 봐요.
    }
    pendingsRef.current[type] = null;
    toast(`${pending.partner}님이 대답하지 않았어요`);
    const currentRoom = roomRef.current;
    if (currentRoom) setRoom({ ...currentRoom, isOutingLocked: false });
  }

  function handlePromiseAccepted(pending: IPendingRequest, deadline: number) {
    const spotName = SPOTS[pending.spot!].name;
    pendingsRef.current.promise = null;
    setPromise({ id: pending.id, partnerSid: pending.partnerSid, partner: pending.partner, spot: pending.spot!, role: "from", deadline });
    contextRef.current.sayPeer(pending.partnerSid, { text: "좋아요! 거기서 봐요", durationMs: PARTNER_SPEECH_MS });
    sound("chime");
    const partnerPosition = contextRef.current.peerPos(pending.partnerSid);
    if (partnerPosition) contextRef.current.burst({ x: partnerPosition.x, y: partnerPosition.y - HEART_ABOVE_HEAD_PX });
    toast(`${pending.partner}님과 ${spotName}에서 만나기로 했어요. 2분 안에 카페로 가요 (7번 이동)`);
    contextRef.current.addChat("알림", `${pending.partner}님과 카페 약속 (${spotName})`);
  }

  async function askOuting({ toSid, partner, kind, via = "scene" }: IAskOutingParams) {
    if (outingRef.current) return toast(`지금은 ${outingRef.current.partner}님과 함께 있어요`);
    try {
      const { outing_id: outingId } = await requestOuting(toSid, kind);
      pendingsRef.current.outing = { type: "outing", id: outingId, partnerSid: toSid, partner, kind, via };
      const payload = { outing_id: outingId, from: contextRef.current.mySid(), to: toSid, kind };
      const askText = OUTINGS[kind].ask;
      if (via === "room") {
        void roomChannel.actions.send("outing_request", payload);
        const currentRoom = roomRef.current;
        if (currentRoom) setRoom({ ...currentRoom, isOutingLocked: true, log: [...currentRoom.log, { id: roomMessageSeq++, isMine: true, text: askText }] });
      } else {
        contextRef.current.sendScene("outing_request", payload);
        contextRef.current.addChat("알림", `${partner}님에게 "${askText}"`);
      }
      contextRef.current.sayMe({ text: askText, durationMs: SPEECH_MS });
      window.setTimeout(() => void checkPending("outing", outingId), PENDING_CHECK_DELAY_MS);
    } catch (error) {
      toast(meetupErrorText(error));
    }
  }

  function receiveRequest({ type, payload, via }: IReceiveRequestParams) {
    if (payload.to !== contextRef.current.mySid() || typeof payload.from !== "string") return;
    const requestId = String(type === "promise" ? payload.promise_id : payload.outing_id);
    const from = contextRef.current.peerName(payload.from) ?? promiseRef.current?.partner ?? "누군가";
    const nextOffer: IMeetupOffer = { type, id: requestId, fromSid: payload.from, from, via, until: nowMs() + ANSWER_TIMEOUT_MS };
    if (type === "promise") nextOffer.spot = payload.spot as TSpotId;
    else nextOffer.kind = payload.kind as TOutingKind;
    sound("chime");
    const currentRoom = roomRef.current;
    if (via === "room" && currentRoom && nextOffer.kind) {
      setOffer(nextOffer);
      setRoom({ ...currentRoom, asked: nextOffer.kind, askedId: requestId, log: [...currentRoom.log, { id: roomMessageSeq++, isMine: false, text: OUTINGS[nextOffer.kind].ask }] });
      return;
    }
    // [정책]: 이미 다른 신청 창이 떠 있으면 이번 신청은 띄우지 않고, 30초 뒤 거절로 처리돼요.
    if (offerRef.current) return;
    setOffer(nextOffer);
  }

  async function answerPromiseOffer(currentOffer: IMeetupOffer, isAccepted: boolean) {
    const response = await answerPromise(currentOffer.id, isAccepted);
    if (response.status === "expired") return toast("시간이 지나서 대답할 수 없어요");
    sendAnswer(currentOffer, { event: "promise_answer", payload: { promise_id: currentOffer.id, from: contextRef.current.mySid(), to: currentOffer.fromSid, accept: isAccepted } });
    if (!isAccepted || !response.deadline) {
      contextRef.current.sayMe({ text: "미안해요, 오늘은 어려워요 ㅠ", durationMs: SPEECH_MS });
      return toast(`${currentOffer.from}님의 약속을 거절했어요`);
    }
    const spotName = SPOTS[currentOffer.spot!].name;
    setPromise({ id: currentOffer.id, partnerSid: currentOffer.fromSid, partner: currentOffer.from, spot: currentOffer.spot!, role: "to", deadline: toLocalMs(response.deadline, response.server_now) });
    contextRef.current.sayMe({ text: "꼭 갈게요!", durationMs: SPEECH_MS });
    sound("chime");
    toast(`${currentOffer.from}님과 ${spotName}에서 만나기로 했어요. 2분 안에 카페로 가요 (7번 이동)`);
    contextRef.current.addChat("알림", `${currentOffer.from}님과 카페 약속 (${spotName})`);
  }

  async function answerOutingOffer(currentOffer: IMeetupOffer, isAccepted: boolean) {
    const response = await answerOuting(currentOffer.id, isAccepted);
    if (response.status === "expired") return toast("시간이 지나서 대답할 수 없어요");
    sendAnswer(currentOffer, { event: "outing_answer", payload: { outing_id: currentOffer.id, from: contextRef.current.mySid(), to: currentOffer.fromSid, accept: isAccepted } });
    const outingLines = OUTINGS[currentOffer.kind!];
    const isFromRoom = !!roomRef.current && currentOffer.via === "room";
    if (isAccepted) {
      contextRef.current.sayMe({ text: outingLines.yes, durationMs: SPEECH_MS });
      sound("chime");
      if (isFromRoom) pushRoomMessage(true, "좋아요, 가요!");
      return startOuting({ id: currentOffer.id, partnerSid: currentOffer.fromSid, partner: currentOffer.from, kind: currentOffer.kind!, role: "follower", endsAt: localEndsAt(response.ends_at, response.server_now) });
    }
    contextRef.current.sayMe({ text: outingLines.no, durationMs: SPEECH_MS });
    if (isFromRoom) return pushRoomMessage(true, "다음에 같이 가요!");
    toast(`${currentOffer.from}님에게 다음에 가자고 했어요`);
  }

  function sendAnswer(currentOffer: IMeetupOffer, { event, payload }: { event: string; payload: Record<string, unknown> }) {
    if (currentOffer.via === "room") return void roomChannel.actions.send(event, payload);
    contextRef.current.sendScene(event, payload);
  }

  async function answer(isAccepted: boolean) {
    const currentOffer = offerRef.current;
    if (!currentOffer) return;
    setOffer(null);
    const currentRoom = roomRef.current;
    if (currentRoom && currentOffer.via === "room") setRoom({ ...currentRoom, asked: null, askedId: null });
    try {
      if (currentOffer.type === "promise") await answerPromiseOffer(currentOffer, isAccepted);
      else await answerOutingOffer(currentOffer, isAccepted);
    } catch (error) {
      toast(meetupErrorText(error));
    }
  }

  function receivePromiseAnswer(pending: IPendingRequest, payload: Record<string, unknown>) {
    if (!payload.accept) {
      pendingsRef.current.promise = null;
      contextRef.current.sayPeer(pending.partnerSid, { text: "미안해요, 오늘은 어려워요 ㅠ", durationMs: PARTNER_SPEECH_MS });
      return showRejected();
    }
    void getPromise(pending.id)
      .then((response) => {
        if (response.status === "accepted" && response.deadline) handlePromiseAccepted(pending, toLocalMs(response.deadline, response.server_now));
      })
      .catch(() => {
        // [정책]: 서버에서 확인하지 못하면 시작하지 않아요. checkPending이 대답 시간 뒤에 다시 확인해요.
      });
  }

  function receiveOutingAnswer(pending: IPendingRequest, payload: Record<string, unknown>) {
    const outingLines = OUTINGS[pending.kind!];
    if (!payload.accept) {
      pendingsRef.current.outing = null;
      contextRef.current.sayPeer(pending.partnerSid, { text: outingLines.no, durationMs: PARTNER_SPEECH_MS });
      if (pending.via !== "room") return toast(`${pending.partner}님이 다음에 가자고 했어요`);
      pushRoomMessage(false, outingLines.no);
      const currentRoom = roomRef.current;
      if (currentRoom) setRoom({ ...currentRoom, isOutingLocked: false });
      return;
    }
    // [정책]: 방송은 누구나 보낼 수 있어서 서버에서 정말 수락됐는지 확인한 뒤에 시작해요.
    void getOuting(pending.id)
      .then((response) => {
        if (response.status !== "accepted" || pendingsRef.current.outing?.id !== pending.id) return;
        pendingsRef.current.outing = null;
        contextRef.current.sayPeer(pending.partnerSid, { text: outingLines.yes, durationMs: SPEECH_MS });
        sound("chime");
        if (pending.via === "room") pushRoomMessage(false, outingLines.yes);
        startOuting({ id: pending.id, partnerSid: pending.partnerSid, partner: pending.partner, kind: response.kind, role: "leader", endsAt: localEndsAt(response.ends_at, response.server_now) });
      })
      .catch(() => {
        // [정책]: 확인하지 못하면 checkPending이 대답 시간 뒤에 다시 확인해요.
      });
  }

  function receiveAnswer(type: TRequestType, payload: Record<string, unknown>) {
    const pending = pendingsRef.current[type];
    const requestId = String(type === "promise" ? payload.promise_id : payload.outing_id);
    if (payload.to !== contextRef.current.mySid() || !pending || pending.id !== requestId) return;
    if (type === "promise") return receivePromiseAnswer(pending, payload);
    receiveOutingAnswer(pending, payload);
  }

  function startRoom() {
    const currentPromise = promiseRef.current;
    if (!currentPromise || roomRef.current) return;
    const spot = SPOTS[currentPromise.spot];
    void confirmMeet(currentPromise.id);
    const isRequester = currentPromise.role === "from";
    const [seatX, seatY] = isRequester ? spot.requesterSeat : spot.inviteeSeat;
    contextRef.current.teleport({ x: seatX, y: seatY, face: isRequester ? "right" : "left" });
    setSeat(currentPromise.spot);
    setRoom({ log: [], asked: null, askedId: null, isOutingLocked: false });
    sound("chime");
    contextRef.current.bigHeart({ x: spot.x, y: spot.y - 120 });
    contextRef.current.burst({ x: spot.x, y: spot.y - 70 });
    contextRef.current.addChat("알림", `${currentPromise.partner}님과 ${spot.name}에서 만났어요`);
    toast(`${currentPromise.partner}님과 ${spot.name}에서 만났어요`);
    window.setTimeout(() => {
      if (roomRef.current) setIsRoomOpen(true);
    }, ROOM_OPEN_DELAY_MS);
  }

  async function confirmMeet(promiseId: string) {
    // [백엔드]: 상대의 도착 기록이 조금 늦게 저장될 수 있어서 몇 번 다시 시도해요. 끝내 실패하면 자리를 닫아요.
    for (let i = 0; i < MEET_RETRY_COUNT; i++) {
      try {
        await meetPromise(promiseId);
        return;
      } catch {
        await new Promise((resolve) => window.setTimeout(resolve, MEET_RETRY_DELAY_MS));
      }
      if (promiseRef.current?.id !== promiseId) return;
    }
    if (promiseRef.current?.id !== promiseId) return;
    toast("약속 시간이 지나서 자리가 닫혔어요");
    clearPromise();
  }

  async function leaveRoom(isBlocking: boolean) {
    const currentPromise = promiseRef.current;
    if (!currentPromise || !roomRef.current) return;
    await roomChannel.actions.send("leave", { sid: contextRef.current.mySid() });
    contextRef.current.sayMe({ text: "오늘 즐거웠어요!", durationMs: SPEECH_MS });
    toast(`${currentPromise.partner}님과 둘만의 대화를 마쳤어요`);
    void receiveLove(finishPromise(currentPromise.id, isBlocking), "약속을 지켜서");
    clearPromise();
  }

  function handleRoomEvent(event: string, payload: Record<string, unknown>) {
    const currentPromise = promiseRef.current;
    if (!currentPromise) return;
    if (event === "msg" && typeof payload.text === "string") {
      pushRoomMessage(false, payload.text.slice(0, ROOM_MESSAGE_MAX));
      return contextRef.current.sayPeer(currentPromise.partnerSid, { text: "…", durationMs: TYPING_SPEECH_MS });
    }
    if (event === "leave" && roomRef.current) {
      contextRef.current.sayPeer(currentPromise.partnerSid, { text: "오늘 즐거웠어요!", durationMs: SPEECH_MS });
      toast(`${currentPromise.partner}님이 자리에서 일어났어요`);
      void receiveLove(finishPromise(currentPromise.id, false), "약속을 지켜서");
      return clearPromise();
    }
    if (event === "outing_request") return receiveRequest({ type: "outing", payload, via: "room" });
    if (event === "outing_answer") receiveAnswer("outing", payload);
  }

  function sendRoomMessage(text: string) {
    pushRoomMessage(true, text);
    contextRef.current.sayMe({ text: "…", durationMs: TYPING_SPEECH_MS });
    void roomChannel.actions.send("msg", { text });
  }

  function showStoodUp(currentPromise: IMeetupPromise) {
    const stoodCount = countStoodUp();
    const spotName = SPOTS[currentPromise.spot].name;
    contextRef.current.setLonely(true);
    sound("sad");
    contextRef.current.sayMe({ text: "…", durationMs: 2000 });
    window.setTimeout(() => contextRef.current.sayMe({ text: "ㅠㅠ", durationMs: SPEECH_MS }), 2000);
    contextRef.current.floatyMe({ html: brokenHeartHtml(40), className: "h" });
    contextRef.current.addChat("알림", `${currentPromise.partner}님이 ${spotName}에 오지 않았어요…`);
    window.setTimeout(() => setLonelyState({ partner: currentPromise.partner, count: stoodCount, promiseId: currentPromise.id }), LONELY_MODAL_DELAY_MS);
    window.setTimeout(() => contextRef.current.setLonely(false), LONELY_SHADE_MS);
  }

  function resolveDeadline() {
    const currentPromise = promiseRef.current;
    if (!currentPromise || isResolvingRef.current) return;
    isResolvingRef.current = true;
    void expirePromise(currentPromise.id).catch(() => {});
    const isMeAtSpot = isMeAtSpotRef.current;
    const isPartnerAtSpot = isPartnerAtSpotRef.current;
    clearPromise();
    if (isMeAtSpot && !isPartnerAtSpot) return showStoodUp(currentPromise);
    if (!isMeAtSpot && isPartnerAtSpot) {
      sound("sad");
      toast(`약속에 가지 않아서 ${currentPromise.partner}님이 쓸쓸하게 돌아갔어요`);
      return contextRef.current.addChat("알림", `${currentPromise.partner}님이 ${SPOTS[currentPromise.spot].name}에서 기다리다 돌아갔어요`);
    }
    toast("약속이 흐지부지됐어요");
  }

  function startOuting(nextOuting: IMeetupOuting) {
    if (outingRef.current) return;
    pendingsRef.current.outing = null;
    // [정책]: 같은 사람과 잡아 둔 카페 약속과 둘만의 자리는 같이 나가기를 시작할 때 정리해요.
    const currentPromise = promiseRef.current;
    if (currentPromise) {
      if (roomRef.current) void receiveLove(finishPromise(currentPromise.id, false), "약속을 지켜서");
      clearPromise();
    }
    isWalkWarnedRef.current = false;
    isEndingRef.current = false;
    setOuting(nextOuting);
    const isMovie = nextOuting.kind === "movie";
    const destination: TSceneId = isMovie ? "cinema" : "street";
    contextRef.current.sayMe({ text: isMovie ? "영화 보러 가요!" : "번화가로 가요!", durationMs: 1500 });
    const begin = () => {
      const currentOuting = outingRef.current;
      if (!currentOuting || currentOuting.id !== nextOuting.id) return;
      if (currentOuting.kind === "movie") return seatMovie();
      toast(`${nextOuting.partner}님과 같이 걸어요. 1분 동안 어디든 같이 다녀요`);
      contextRef.current.addChat("알림", `${nextOuting.partner}님과 번화가 산책을 시작했어요`);
      const myPosition = contextRef.current.me();
      contextRef.current.burst({ x: myPosition.x, y: myPosition.y - HEART_ABOVE_HEAD_PX });
    };
    if (contextRef.current.scene() === destination) return begin();
    contextRef.current.goScene(destination);
    window.setTimeout(begin, SCENE_ARRIVE_DELAY_MS);
  }

  function seatMovie() {
    const currentOuting = outingRef.current;
    if (!currentOuting || contextRef.current.scene() !== "cinema") return;
    const isLeader = currentOuting.role === "leader";
    const [seatX, seatY] = isLeader ? COUPLE.leaderSeat : COUPLE.followerSeat;
    contextRef.current.teleport({ x: seatX, y: seatY, face: isLeader ? "right" : "left" });
    setSeat("couple");
    contextRef.current.bigHeart({ x: COUPLE.x, y: COUPLE.y - 110 });
    contextRef.current.burst({ x: COUPLE.x, y: COUPLE.y - 70 });
    contextRef.current.addChat("알림", `${currentOuting.partner}님과 영화관 커플석에 앉았어요`);
    contextRef.current.openCinema();
  }

  async function endOuting(reason: TOutingEndReason) {
    const currentOuting = outingRef.current;
    if (!currentOuting || isEndingRef.current) return;
    isEndingRef.current = true;
    if (reason !== "remote") await pairChannel.actions.send("end", { sid: contextRef.current.mySid() });
    setOuting(null);
    setSeat(null);
    if (currentOuting.kind === "movie") {
      const speech = { text: "오늘 영화 재밌었어요!", durationMs: SPEECH_MS };
      if (reason === "remote") contextRef.current.sayPeer(currentOuting.partnerSid, speech);
      else contextRef.current.sayMe(speech);
      toast(`${currentOuting.partner}님과 영화를 다 봤어요`);
      return void receiveLove(finishOuting(currentOuting.id), "같이 영화를 봐서");
    }
    if (reason === "break") {
      toast(`${currentOuting.partner}님과의 산책을 그만뒀어요`);
      return void finishOuting(currentOuting.id).catch(() => {});
    }
    contextRef.current.sayMe({ text: reason === "time" ? "같이 걸어서 좋았어요 ♥" : "저도요! 또 걸어요", durationMs: SPEECH_MS });
    toast(`${currentOuting.partner}님과 산책을 마쳤어요`);
    void receiveLove(finishOuting(currentOuting.id), "같이 산책해서");
  }

  function handlePairEvent(event: string, payload: Record<string, unknown>) {
    const currentOuting = outingRef.current;
    if (!currentOuting) return;
    if (event === "end") return void endOuting("remote");
    const isFollowerMove = event === "lead_scene" && currentOuting.role === "follower" && typeof payload.scene === "string";
    if (isFollowerMove && payload.scene !== contextRef.current.scene()) contextRef.current.goScene(payload.scene as TSceneId);
  }

  function beforeScene(next: TSceneId, previous: TSceneId) {
    const currentOuting = outingRef.current;
    if (!currentOuting) return;
    if (previous === "cinema" && currentOuting.kind === "movie" && next !== "cinema") return void endOuting("movie");
    if (currentOuting.role === "leader") void pairChannel.actions.send("lead_scene", { scene: next });
  }

  function afterScene(next: TSceneId) {
    const currentOuting = outingRef.current;
    if (!currentOuting || next !== "cinema") return;
    if (currentOuting.kind === "walk") {
      // [정책]: 산책하다 영화관에 들어가면 영화 보기로 바뀌어요 (R-40).
      setOuting({ ...currentOuting, kind: "movie", endsAt: null });
      if (currentOuting.role === "leader") void outingToMovie(currentOuting.id).catch(() => {});
    }
    window.setTimeout(seatMovie, SEAT_MOVIE_DELAY_MS);
  }

  function tickPromise(currentPromise: IMeetupPromise, tickAt: number) {
    const spot = SPOTS[currentPromise.spot];
    const myPosition = contextRef.current.me();
    const isAtSpot = contextRef.current.scene() === "cafe" && Math.hypot(myPosition.x - spot.x, myPosition.y - spot.y) < MEET_DIST;
    if (isAtSpot !== isMeAtSpotRef.current) {
      isMeAtSpotRef.current = isAtSpot;
      void roomChannel.actions.track({ sid: contextRef.current.mySid(), at_spot: isAtSpot });
      // [백엔드]: 둘 다 도착을 기록해야 서버가 만남(meet_promise)이나 식은 커피(console_love)를 인정해요.
      void arrivePromise(currentPromise.id, isAtSpot).catch(() => {});
      waitingSinceRef.current = tickAt;
    }
    if (isAtSpot && isPartnerAtSpotRef.current) return startRoom();
    if (tickAt >= currentPromise.deadline + DEADLINE_GRACE_MS) return resolveDeadline();
    if (isAtSpot && tickAt - waitingSinceRef.current > WAITING_LINE_GAP_MS) {
      waitingSinceRef.current = tickAt;
      contextRef.current.sayMe({ text: pickRandom(WAITING_LINES), durationMs: 2000 });
    }
  }

  function tick() {
    const tickAt = nowMs();
    const currentPromise = promiseRef.current;
    if (currentPromise && !roomRef.current) tickPromise(currentPromise, tickAt);
    // [정책]: 둘만의 자리 안에서 받은 같이 나가기 신청도 30초가 지나면 거절로 봐요.
    const currentOffer = offerRef.current;
    if (currentOffer && currentOffer.via === "room" && tickAt > currentOffer.until) {
      setOffer(null);
      const currentRoom = roomRef.current;
      if (currentRoom) setRoom({ ...currentRoom, asked: null, askedId: null });
    }
    const currentOuting = outingRef.current;
    if (!currentOuting || currentOuting.kind !== "walk" || !currentOuting.endsAt) return;
    if (!isWalkWarnedRef.current && currentOuting.endsAt - tickAt < WALK_WARNING_MS) {
      isWalkWarnedRef.current = true;
      toast("산책이 10초 남았어요. 영화관에 들어가면 같이 영화를 봐요");
    }
    if (tickAt >= currentOuting.endsAt) void endOuting("time");
  }

  function followTarget() {
    const currentOuting = outingRef.current;
    if (!currentOuting || currentOuting.kind !== "walk" || currentOuting.role !== "follower") return null;
    return contextRef.current.peerPos(currentOuting.partnerSid);
  }

  function handleSceneEvent(event: string, payload: Record<string, unknown>) {
    if (event === "promise_request") return receiveRequest({ type: "promise", payload, via: "scene" });
    if (event === "outing_request") return receiveRequest({ type: "outing", payload, via: "scene" });
    if (event === "promise_answer") return receiveAnswer("promise", payload);
    if (event === "outing_answer") receiveAnswer("outing", payload);
  }

  const handleConsole = () => {
    if (!lonely) return;
    const promiseId = lonely.promiseId;
    setLonelyState(null);
    contextRef.current.setLonely(false);
    contextRef.current.sayMe({ text: "다음엔 오겠지!", durationMs: SPEECH_MS });
    void receiveLove(consoleLove(promiseId), "씩씩하게 기다려서");
  };

  useEffect(
    function announceRoomPresence() {
      if (roomChannel.state.isReady) void trackRoomRef.current({ sid: mySid, at_spot: isMeAtSpotRef.current });
    },
    [roomChannel.state.isReady, mySid, trackRoomRef],
  );

  useEffect(
    function tickMeetupBar() {
      if (!isActive) return;
      const update = () => setNow(nowMs());
      update();
      const timerId = window.setInterval(update, BAR_TICK_MS);
      return function stopTickingMeetupBar() {
        window.clearInterval(timerId);
      };
    },
    [isActive],
  );

  return {
    data: {
      seat,
      barText: meetupBarText({ promise, room, outing, isPartnerWaiting, now }),
      partnerSid: outing?.partnerSid ?? (room ? promise?.partnerSid : null) ?? null,
      promiseWith: promise?.partner ?? null,
      promiseSpot: promise?.spot ?? null,
      outingWith: outing?.partner ?? null,
      modalProps: {
        lonely,
        room,
        isRoomOpen,
        promise,
        offer,
        onConsole: handleConsole,
        onSendRoom: sendRoomMessage,
        onAskOuting: (kind: TOutingKind) => {
          if (promise) void askOuting({ toSid: promise.partnerSid, partner: promise.partner, kind, via: "room" });
        },
        onAnswer: (isAccepted: boolean) => void answer(isAccepted),
        onLeaveRoom: (isBlocking: boolean) => void leaveRoom(isBlocking),
      },
    },
    state: {
      hasPromise: !!promise,
      isBlocking: () => !!roomRef.current || !!lonely || offerRef.current?.via === "scene",
      isMovieDate: () => outingRef.current?.kind === "movie" && contextRef.current.scene() === "cinema",
    },
    actions: {
      askPromise,
      askOuting,
      endMovie: () => void endOuting("movie"),
      breakFollow: () => void endOuting("break"),
      followTarget,
      tick,
      beforeScene,
      afterScene,
      handleSceneEvent,
    },
  };
}
