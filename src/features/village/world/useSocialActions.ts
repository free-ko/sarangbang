"use client";

import { useRef } from "react";
import { chatError, replyConfess as replyConfessRpc, reportSid, sendConfess } from "@/features/chat";
import { GOOD_REPLIES } from "@/features/meetup";
import type { IMe } from "@/features/profile";
import { sound } from "@/shared/sound";
import { nowMs } from "@/shared/time";
import { toast } from "@/shared/ui";
import type { IPeerTarget } from "./modalKind";
import type { IPeerLookup, IWorldChat, IWorldFx, IWorldModalControl } from "./worldContext";

// [정책]: 같은 사람에게 다시 신청할 수 있는 간격이에요 (D-17).
const INVITE_GAP_MS = 30_000;
const MUSIC_OFFER_MS = 30_000;
const CONFESS_MAX_LENGTH = 30;
const REPLY_MAX_LENGTH = 20;
const CHAT_MAX_LENGTH = 40;
const SPEECH_MS = 3500;
const INVITE_SPEECH_MS = 2500;
const PEER_HEART_LIFT_PX = 52;
const CONFESS_HEART_LIFT_PX = 30;
const CONFESS_TEXT_LIFT_PX = 60;
const MUSIC_INVITE_TEXT = "카페에서 음악 같이 들을래요?";
const MUSIC_YES_TEXT = "좋아요! 같이 들어요 ♪";
const MUSIC_NO_TEXT = "다음에 같이 들어요!";
const RETRY_LATER = "잠시 뒤에 다시 해 주세요";
const SOMEONE = "누군가";

const textOf = (value: unknown) => (typeof value === "string" ? value : "");

interface IShowConfessParams {
  fromSid: string;
  toSid: string;
  text: string;
  fromNick?: string;
  toNick?: string;
}

interface IUseSocialActionsParams {
  me: IMe;
  isRealtime: boolean;
  fx: IWorldFx;
  peers: IPeerLookup;
  chat: IWorldChat;
  modal: IWorldModalControl;
  mute: (sid: string) => Promise<void>;
  unmuteEveryone: () => Promise<void>;
  goMusicCorner: () => void;
}

export function useSocialActions({ me, isRealtime, fx, peers, chat, modal, mute, unmuteEveryone, goMusicCorner }: IUseSocialActionsParams) {
  const lastMusicInviteRef = useRef<Map<string, number>>(new Map());

  function showConfess({ fromSid, toSid, text, fromNick, toNick }: IShowConfessParams) {
    const fromPosition = peers.positionOf(fromSid);
    const toPosition = peers.positionOf(toSid);
    if (peers.isMine(fromSid)) fx.sayMe({ text, durationMs: SPEECH_MS });
    else fx.sayPeer(fromSid, { text, durationMs: SPEECH_MS });
    sound("chime");
    if (fromPosition) {
      const middleX = toPosition ? (fromPosition.x + toPosition.x) / 2 : fromPosition.x;
      const middleY = Math.min(fromPosition.y, toPosition?.y ?? fromPosition.y) - fx.headSize();
      fx.bigHeartAt({ x: middleX, y: middleY - CONFESS_HEART_LIFT_PX });
      fx.floatyAt({ x: middleX, y: middleY - CONFESS_TEXT_LIFT_PX, html: "띠롱♪" });
      fx.burstAt({ x: fromPosition.x, y: fromPosition.y - fx.headSize() });
    }
    const fromName = fromNick ?? peers.nameOf(fromSid) ?? SOMEONE;
    const toName = toNick ?? peers.nameOf(toSid) ?? SOMEONE;
    chat.addMessage({ author: `${fromName} → ${toName}`, text, isMine: peers.isMine(fromSid) });
  }

  function confess(target: IPeerTarget, line: string) {
    const text = line.slice(0, CONFESS_MAX_LENGTH);
    const fromSid = peers.mySid();
    modal.close();
    if (!isRealtime) return showConfess({ fromSid, toSid: target.sid, text });
    sendConfess({ scene: chat.currentScene(), fromSid, toSid: target.sid, text })
      .then(() => showConfess({ fromSid, toSid: target.sid, text, fromNick: me.nickname }))
      .catch((error) => toast(chatError(error) ?? RETRY_LATER));
  }

  function replyConfess(toSid: string, reply: string) {
    modal.close();
    if (isRealtime) replyConfessRpc({ scene: chat.currentScene(), fromSid: peers.mySid(), toSid, text: reply }).catch(() => {});
    fx.sayMe({ text: reply, durationMs: SPEECH_MS });
    if (GOOD_REPLIES.has(reply)) fx.burstAt(fx.aboveMyHead(0));
    chat.addMessage({ author: me.nickname, text: reply, isMine: true });
  }

  function inviteMusic(target: IPeerTarget) {
    modal.close();
    const lastInvitedAt = lastMusicInviteRef.current.get(target.sid) ?? 0;
    if (nowMs() - lastInvitedAt < INVITE_GAP_MS) return toast("조금 있다가 다시 해 주세요");
    lastMusicInviteRef.current.set(target.sid, nowMs());
    chat.sendToScene("music_invite", { from: peers.mySid(), to: target.sid });
    fx.sayMe({ text: MUSIC_INVITE_TEXT, durationMs: INVITE_SPEECH_MS });
    chat.addMessage({ author: `${me.nickname} → ${target.name}`, text: MUSIC_INVITE_TEXT, isMine: true });
  }

  function answerMusic(target: IPeerTarget, isAccepted: boolean) {
    modal.close();
    chat.sendToScene("music_answer", { from: peers.mySid(), to: target.sid, accept: isAccepted });
    if (!isAccepted) return fx.sayMe({ text: MUSIC_NO_TEXT, durationMs: INVITE_SPEECH_MS });
    fx.sayMe({ text: MUSIC_YES_TEXT, durationMs: INVITE_SPEECH_MS });
    toast(`${target.name}님과 카페 음악 코너로 가요`);
    goMusicCorner();
  }

  function receiveMusicInvite(fromSid: string) {
    const name = peers.nameOf(fromSid) ?? SOMEONE;
    sound("chime");
    if (modal.isOpen()) return toast(`${name}님이 카페에서 음악 같이 듣자고 해요`);
    modal.open({ kind: "musicOffer", sid: fromSid, name, until: nowMs() + MUSIC_OFFER_MS });
  }

  function receiveMusicAnswer(fromSid: string, isAccepted: boolean) {
    const name = peers.nameOf(fromSid) ?? "상대";
    if (!isAccepted) {
      fx.sayPeer(fromSid, { text: MUSIC_NO_TEXT, durationMs: INVITE_SPEECH_MS });
      return toast(`${name}님이 다음에 같이 듣자고 했어요`);
    }
    fx.sayPeer(fromSid, { text: MUSIC_YES_TEXT, durationMs: INVITE_SPEECH_MS });
    sound("chime");
    toast(`${name}님과 카페 음악 코너로 가요`);
    goMusicCorner();
  }

  const isFromOther = (sid: string) => !!sid && !peers.isMine(sid) && !peers.isMuted(sid);

  function receiveChat(payload: Record<string, unknown>) {
    const sid = textOf(payload.sid);
    if (!isFromOther(sid)) return;
    const text = textOf(payload.text).slice(0, CHAT_MAX_LENGTH);
    chat.addMessage({ author: textOf(payload.nickname), text });
    fx.sayPeer(sid, { text, durationMs: SPEECH_MS });
  }

  function receiveConfess(payload: Record<string, unknown>) {
    const fromSid = textOf(payload.from);
    const toSid = textOf(payload.to);
    if (!isFromOther(fromSid)) return;
    const line = textOf(payload.line).slice(0, CONFESS_MAX_LENGTH);
    showConfess({ fromSid, toSid, text: line, fromNick: textOf(payload.from_nick), toNick: textOf(payload.to_nick) });
    if (!peers.isMine(toSid)) return;
    const name = textOf(payload.from_nick) || SOMEONE;
    if (modal.isOpen()) return toast(`${name}님이 고백했어요: ${line}`);
    modal.open({ kind: "reply", sid: fromSid, name, line });
  }

  function receiveConfessReply(payload: Record<string, unknown>) {
    const fromSid = textOf(payload.from);
    if (!isFromOther(fromSid)) return;
    const reply = textOf(payload.reply).slice(0, REPLY_MAX_LENGTH);
    fx.sayPeer(fromSid, { text: reply, durationMs: SPEECH_MS });
    const fromPosition = peers.positionOf(fromSid);
    if (GOOD_REPLIES.has(reply) && fromPosition) fx.burstAt({ x: fromPosition.x, y: fromPosition.y - PEER_HEART_LIFT_PX });
    chat.addMessage({ author: textOf(payload.from_nick) || SOMEONE, text: reply });
  }

  function handleServerEvent(event: string, payload: Record<string, unknown>) {
    if (event === "chat") return receiveChat(payload);
    if (event === "confess") return receiveConfess(payload);
    if (event === "confess_reply") receiveConfessReply(payload);
  }

  function handleMusicEvent(event: string, payload: Record<string, unknown>) {
    const fromSid = textOf(payload.from);
    if (!fromSid || payload.to !== peers.mySid()) return;
    if (event === "music_invite") return receiveMusicInvite(fromSid);
    if (event === "music_answer") receiveMusicAnswer(fromSid, !!payload.accept);
  }

  function mutePeer(target: IPeerTarget, isReported = false) {
    modal.close();
    mute(target.sid)
      .then(() => toast(isReported ? `신고했어요. 운영자가 확인해요. ${target.name}님은 안 보기도 했어요` : `${target.name}님을 안 보기 했어요. 도움말에서 다시 볼 수 있어요`))
      .catch((error) => toast(chatError(error) ?? RETRY_LATER));
  }

  function reportPeer(target: IPeerTarget, reason: string) {
    if (!isRealtime) return mutePeer(target, true);
    reportSid(target.sid, reason)
      .then(() => mutePeer(target, true))
      .catch((error) => toast(chatError(error) ?? RETRY_LATER));
  }

  const unmuteAll = () =>
    unmuteEveryone()
      .then(() => toast("안 보기 한 사람을 모두 다시 보여 줘요"))
      .catch(() => {});

  return {
    actions: { confess, replyConfess, inviteMusic, answerMusic, handleServerEvent, handleMusicEvent, mutePeer, reportPeer, unmuteAll },
  };
}
