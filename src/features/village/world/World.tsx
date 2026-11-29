"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type Ref } from "react";
import { CHAR_SIZE, CHAT_TAG, HOTKEY_TARGETS, SPOTS, WORLD_H, WORLD_W, arriveMsg, arrivePos, peopleText, type IPoint, type TSceneId, type TSpotId, type TZoneId } from "@/entities/scene";
import { chatError, getChat, postChat, replyConfess as replyConfessRpc, reportSid, sendConfess, useMutedPeers } from "@/features/chat";
import { CinemaScreen, useCinemaSync } from "@/features/cinema";
import { FestiveLayer, festiveMode } from "@/features/festive";
import type { TLuckyPlace } from "@/features/fortune";
import { levelOf, nextOf } from "@/features/growth";
import { GOOD_REPLIES, MeetupModals, useMeetup, type TOutingKind } from "@/features/meetup";
import { CafeMusicArt, useCafeMusic } from "@/features/music";
import { npcMetStore } from "@/features/npc";
import { useMyStatus, type IMe } from "@/features/profile";
import { QUESTS } from "@/features/quests";
import { tourDone } from "@/features/tour";
import { SkyBody, WeatherLayer, isDaytime, useDayPhase, useWeather } from "@/features/weather";
import { WishTree, useWishBoard } from "@/features/wishes";
import { useLatestRef } from "@/shared/hooks";
import { notifyStore } from "@/shared/notify";
import { usePrivateChannel } from "@/shared/realtime";
import { mutedStore, sound } from "@/shared/sound";
import { callRpc, type ILoveResult } from "@/shared/supabase";
import { nowMs, perfMs, random } from "@/shared/time";
import { heartHtml, toast } from "@/shared/ui";
import { ChatBox, ConnectionNotice, Hotbar, HudDock, LevelChip, Minimap, MobileQuickBar, MobileStatusBar, PromiseBar, TopBar, type IChatLine, type TDockPanel, type THotbarKey } from "../hud";
import { useLobby, useVillageChannel, type IPeerState } from "../realtime";
import { CafeArt } from "./CafeArt";
import { Character } from "./Character";
import { CinemaArt } from "./CinemaArt";
import { bigHeart, burstHearts, floaty, say, type IFloaty, type ISpeech } from "./effects";
import type { IPeerTarget, TModalKind } from "./modalKind";
import { findBlockingPeer, renderPeers, type INearPeer } from "./peerFrame";
import { RoomShade } from "./RoomShade";
import { StreetArt } from "./StreetArt";
import { SubwayArt } from "./SubwayArt";
import { useGameLoop, type IFrame, type IMoveAttempt } from "./useGameLoop";
import { useKeyboardControls } from "./useKeyboardControls";
import { useStageFit } from "./useStageFit";
import { useTouchJoystick } from "./useTouchJoystick";
import { NpcBubble, VillageArt } from "./VillageArt";
import { WorldModals } from "./WorldModals";

// [정책]: 마을이 아닌 장면에서는 단축키 장소로 걸어가지 않고 창을 바로 열어요 (US-18).
const HOTKEY_ZONE: Record<string, TZoneId> = { "1": "mail", "2": "beach", "3": "board", "5": "song", "6": "fortune" };
const LUCKY_KEY: Record<TLuckyPlace, THotbarKey> = { mail: "1", beach: "2", board: "3", song: "5" };
// [정책]: 서버만 보내는 채널(srv:<장면>)로 받아요. 보낸 사람 이름을 서버가 붙여서 사칭할 수 없어요.
const SERVER_EVENTS = ["chat", "confess", "confess_reply"] as const;
// [정책]: 같은 사람에게 다시 신청할 수 있는 간격이에요 (D-17).
const INVITE_GAP_MS = 30_000;
// [정책]: 같은 사람과 다시 부딪힘 효과를 낼 수 있는 간격이에요 (R-19).
const BUMP_GAP_MS = 1500;
// [백엔드]: 서버는 장면별 최근 50줄을 24시간 보관해요. 화면에는 그보다 조금 더 들고 있어요.
const CHAT_KEEP = 60;
const KEEP_NOTICE_LINES = 2;
const MOBILE_VIEW_W = 560;
const CAMERA_LIFT_PX = 40;
const NPC_POSITION: IPoint = { x: 494, y: 290 };
const NPC_BUBBLE_RANGE_PX = 170;
const ROOM_DOTS_INTERVAL_MS = 3000;
const SCENE_FADE_MS = 450;
const SCENE_HOP_DELAY_MS = 700;
const WELCOME_DELAY_MS = 900;
const QUEST_TOAST_DELAY_MS = 1100;
const POPCORN_DELAY_MS = 700;
const MUSIC_OFFER_MS = 30_000;
const MUSIC_CORNER = { zone: "cafeMusic", x: 164, y: 432 } as const;
const CONFESS_MAX_LENGTH = 30;
const REPLY_MAX_LENGTH = 20;
const CHAT_MAX_LENGTH = 40;
const REACTION_MAX_LENGTH = 12;
const REACTION_AREA = { x: 560, width: 100, y: 300 } as const;
const DEFAULT_HEAD_PX = 52;
const PEER_HEART_LIFT_PX = 52;
const FLOATY_LIFT_PX = 20;
const PROMPT_HEAD_RATE = 1.13;
const PROMPT_GAP_PX = 52;
const SPEECH_MS = 3500;
const SHORT_SPEECH_MS = 1500;
const EMOTE_MS = 2000;
const INVITE_SPEECH_MS = 2500;
const LEVEL_SPEECH_MS = 3000;
const ATTENDANCE_LIFT_PX = 70;
const MUSIC_INVITE_TEXT = "카페에서 음악 같이 들을래요?";
const RETRY_LATER = "잠시 뒤에 다시 해 주세요";
const NOTIFY_ON_TEXT = "답장이 오면 다른 탭을 보고 있어도 알려 드릴게요";

const noopSubscribe = () => () => {};
const textOf = (value: unknown) => (typeof value === "string" ? value : "");
let chatSeq = 0;

interface IShowConfessParams {
  fromSid: string;
  toSid: string;
  text: string;
  fromNick?: string;
  toNick?: string;
}

interface IWorldProps {
  me: IMe;
  realtime?: boolean;
}

export function World({ me, realtime: isRealtime = true }: IWorldProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const meRef = useRef<HTMLDivElement>(null);
  const promptRef = useRef<HTMLDivElement>(null);
  const promptTextRef = useRef<HTMLSpanElement>(null);
  const mapMeRef = useRef<HTMLSpanElement>(null);
  const fadeRef = useRef<HTMLDivElement>(null);
  const npcBubbleRef = useRef<HTMLDivElement>(null);
  const chatInputRef = useRef<HTMLInputElement>(null);
  const mobileChatInputRef = useRef<HTMLInputElement>(null);
  const joystickRef = useRef<HTMLDivElement>(null);
  const knobRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<TSceneId>("village");
  const isTransitingRef = useRef<boolean>(false);
  const pendingLevelRef = useRef<number | null>(null);
  const peerElementsRef = useRef<Map<string, HTMLDivElement>>(new Map());
  const peerDotsRef = useRef<Map<string, HTMLSpanElement>>(new Map());
  const nearPeerRef = useRef<INearPeer | null>(null);
  const lastBumpRef = useRef<Map<string, number>>(new Map());
  const lastRoomDotsRef = useRef<number>(0);
  const lastMusicInviteRef = useRef<Map<string, number>>(new Map());

  const [modal, setModal] = useState<TModalKind>(null);
  const [scene, setScene] = useState<TSceneId>("village");
  const [isLonely, setIsLonely] = useState<boolean>(false);
  const [dock, setDock] = useState<TDockPanel | null>(null);
  const [chat, setChat] = useState<IChatLine[]>(() => [{ id: chatSeq++, kind: "알림", text: `${me.nickname}님이 사랑방에 들어왔어요` }]);
  const modalRef = useLatestRef(modal);

  const weather = useWeather();
  const isMuted = useSyncExternalStore(mutedStore.subscribe, mutedStore.get, () => false);
  const hasMetNpc = useSyncExternalStore(npcMetStore.subscribe, npcMetStore.get, () => true);
  const isNotifyOn = useSyncExternalStore(notifyStore.subscribe, notifyStore.get, () => false);
  const festive = useSyncExternalStore(noopSubscribe, () => festiveMode(), () => "none" as const);
  const { data: dayPhaseData } = useDayPhase();
  const myStatus = useMyStatus({ me, isRealtime });
  const { love, quests, unread } = myStatus.data;
  const levelInfo = levelOf(love);
  const level = levelInfo.lv;
  const nextLevel = nextOf(levelInfo);
  const levelPercent = nextLevel ? Math.max(0, Math.min(100, ((love - levelInfo.need) / (nextLevel.need - levelInfo.need)) * 100)) : 100;

  const addChat = useCallback((kind: string, text: string) => {
    setChat((lines) => [...lines, { id: chatSeq++, kind, text }].slice(-CHAT_KEEP));
  }, []);
  const addNotice = (text: string) => addChat("알림", text);
  const sceneTag = () => CHAT_TAG[sceneRef.current];
  const headOf = (characterLevel: number) => CHAR_SIZE[characterLevel] ?? DEFAULT_HEAD_PX;
  const drawOnWorld = (draw: (world: HTMLElement) => void) => {
    if (worldRef.current) draw(worldRef.current);
  };
  const peerElement = (sid: string) => peerElementsRef.current.get(sid) ?? null;
  const sayMe = (speech: ISpeech) => say(meRef.current, speech);
  const sayPeer = (sid: string, speech: ISpeech) => say(peerElement(sid), speech);
  const floatyAt = (floatyItem: IFloaty) => drawOnWorld((world) => floaty(world, floatyItem));
  const burstAt = (point: IPoint) => drawOnWorld((world) => burstHearts(world, point));
  const aboveMyHead = (lift: number): IPoint => {
    const player = engine.data.playerRef.current;
    return { x: player.x, y: player.y - headOf(level) - lift };
  };

  const channelRef = useRef<ReturnType<typeof useVillageChannel> | null>(null);
  const mySid = () => channelRef.current?.actions.mySid() ?? "";
  const sendToScene = (event: string, payload: Record<string, unknown>) => channelRef.current?.actions.send(event, payload);
  const isMine = (sid: string) => sid === mySid();
  const peerStateOf = (sid: string) => channelRef.current?.data.statesRef.current.get(sid);
  const positionOf = (sid: string): IPoint | null => {
    if (isMine(sid)) return engine.data.playerRef.current;
    const peerState = peerStateOf(sid);
    return peerState?.isKnown ? peerState : null;
  };
  const nameOf = (sid: string) => (isMine(sid) ? me.nickname : (channelRef.current?.data.peers.find((peer) => peer.sid === sid)?.nickname ?? null));

  const meetup = useMeetup({
    mySid,
    scene: () => sceneRef.current,
    me: () => engine.data.playerRef.current,
    peerName: nameOf,
    peerPos: (sid) => {
      const peerState = peerStateOf(sid);
      return peerState?.isKnown ? { x: peerState.x, y: peerState.y, face: peerState.face } : null;
    },
    sendScene: sendToScene,
    goScene: (nextScene) => goScene(nextScene),
    teleport: (position) => {
      engine.actions.teleport(position);
      channelRef.current?.actions.resync();
    },
    sayMe,
    sayPeer,
    bigHeart: (point) => drawOnWorld((world) => bigHeart(world, point)),
    burst: burstAt,
    floatyMe: ({ html, className }) => floatyAt({ ...aboveMyHead(FLOATY_LIFT_PX), html, className }),
    addChat,
    applyLove: (result, reason) => applyLove(result, reason),
    openCinema: () => setModal({ kind: "cinema" }),
    setLonely: setIsLonely,
  });
  const meetupRef = useLatestRef(meetup);

  const channel = useVillageChannel({
    scene,
    isEnabled: isRealtime,
    me: { nickname: me.nickname, color: me.color, level, seat: meetup.data.seat, with: meetup.data.partnerSid },
    handlers: {
      onEmote: (sid) => {
        if (mutedPeers.data.mutedPeersRef.current.has(sid)) return;
        const peerState = peerStateOf(sid);
        sayPeer(sid, { text: "♥", durationMs: EMOTE_MS });
        if (peerState) burstAt({ x: peerState.x, y: peerState.y - PEER_HEART_LIFT_PX });
      },
      onLevel: (sid, peerLevel) => sayPeer(sid, { text: `Lv.${peerLevel} 됐어요!`, durationMs: LEVEL_SPEECH_MS }),
      onEvent: (event, payload) => handleSceneEvent(event, payload),
    },
  });

  const mutedPeers = useMutedPeers({ peerSids: channel.data.peers.map((peer) => peer.sid), isRealtime });
  const isMutedPeer = (sid: string) => mutedPeers.data.mutedPeersRef.current.has(sid);

  const broadcast = (event: string) => sendToScene(event, {});
  const cinema = useCinemaSync({ isWatching: scene === "cinema" && isRealtime, onBroadcast: () => broadcast("cinema_sync"), onNotice: addNotice });
  const music = useCafeMusic({ isListening: scene === "cafe" && isRealtime, onBroadcast: () => broadcast("music_sync"), onNowPlaying: (title) => addChat("카페", `지금 나오는 곡: ${title}`) });
  const wishes = useWishBoard({ isOnStreet: scene === "street", isRealtime });

  usePrivateChannel({
    topic: isRealtime && channel.actions.mySid() ? `srv:${scene}` : null,
    sid: channel.actions.mySid(),
    events: SERVER_EVENTS,
    handlers: { onMessage: (event, payload) => handleServerEvent(event, payload) },
  });
  const lobby = useLobby({ isEnabled: isRealtime, sid: channel.actions.mySid(), scene });

  const isBlocked = () => modalRef.current !== null || meetupRef.current.state.isBlocking();
  const isFree = () => !isBlocked() && !isTransitingRef.current;

  const drawCamera = (player: IPoint) => {
    const camera = stageFit.data.cameraRef.current;
    const world = worldRef.current;
    if (!camera.isCompact || !world || !camera.width) return;
    // [정책]: 가로로 MOBILE_VIEW_W만큼 보이고, 화면이 세로로 더 길면 마을이 아래까지 꽉 차도록 더 확대해요.
    const scale = Math.max(camera.width / MOBILE_VIEW_W, camera.height / WORLD_H);
    const clamp = (value: number, min: number) => Math.min(0, Math.max(min, value));
    const translateX = clamp(camera.width / 2 - player.x * scale, camera.width - WORLD_W * scale);
    const translateY = clamp(camera.height / 2 - (player.y - CAMERA_LIFT_PX) * scale, camera.height - WORLD_H * scale);
    world.style.transform = `translate(${translateX}px,${translateY}px) scale(${scale})`;
  };

  const handleFrame = ({ deltaSec, player, direction }: IFrame) => {
    const npcBubble = npcBubbleRef.current;
    const isNearNpc = Math.hypot(player.x - NPC_POSITION.x, player.y - NPC_POSITION.y) < NPC_BUBBLE_RANGE_PX;
    if (npcBubble) npcBubble.classList.toggle("near", modalRef.current === null && isNearNpc);
    drawCamera(player);
    const currentChannel = channelRef.current;
    if (!currentChannel) return;
    const { data: channelData, actions: channelActions } = currentChannel;
    channelActions.tick({ deltaSec, player, direction });
    meetupRef.current.actions.tick();
    const frameAt = perfMs();
    const isRoomDotsDue = frameAt - lastRoomDotsRef.current > ROOM_DOTS_INTERVAL_MS;
    if (isRoomDotsDue) lastRoomDotsRef.current = frameAt;
    nearPeerRef.current = renderPeers({
      peers: channelData.peers,
      states: channelData.statesRef.current,
      elements: peerElementsRef.current,
      mapDots: peerDotsRef.current,
      mutedPeers: mutedPeers.data.mutedPeersRef.current,
      mySid: channelActions.mySid(),
      partnerSid: meetupRef.current.data.partnerSid,
      player,
      isMapVisible: sceneRef.current === "village",
      isRoomDotsDue,
    });
  };

  const blockAt = (move: IMoveAttempt) => {
    const currentChannel = channelRef.current;
    if (!currentChannel) return false;
    const { data: channelData, actions: channelActions } = currentChannel;
    const result = findBlockingPeer({
      peers: channelData.peers,
      states: channelData.statesRef.current,
      mySid: channelActions.mySid(),
      partnerSid: meetupRef.current.data.partnerSid,
      move,
    });
    if (result.kind === "bump") bump(result.sid, result.state);
    return result.kind !== "free";
  };

  const engine = useGameLoop({
    sceneRef,
    level,
    meRef,
    promptRef,
    promptTextRef,
    mapMeRef,
    isFree,
    onArrive: (zone) => openZone(zone.id),
    onTick: handleFrame,
    blockAt,
    follow: () => meetupRef.current.actions.followTarget(),
    onFollowBreak: () => meetupRef.current.actions.breakFollow(),
    promptOverride: () => {
      const nearPeer = nearPeerRef.current;
      if (!nearPeer) return null;
      return { text: `${nearPeer.name}에게 고백하기`, x: nearPeer.x, y: nearPeer.y - headOf(nearPeer.level) * PROMPT_HEAD_RATE - PROMPT_GAP_PX };
    },
  });

  const stageFit = useStageFit({ stageRef, worldRef });
  const focusStage = useCallback(() => stageRef.current?.focus({ preventScroll: true }), []);

  const closeModal = () => {
    const pendingLevel = pendingLevelRef.current;
    pendingLevelRef.current = null;
    if (pendingLevel) return setModal({ kind: "levelUp", level: pendingLevel });
    setModal(null);
    focusStage();
  };

  function applyLove(result: ILoveResult, reason: string) {
    const quest = result.quest_done ? QUESTS.find((candidate) => candidate.id === result.quest_done) : undefined;
    const baseGain = result.love_gained - (quest?.bonus ?? 0);
    const player = engine.data.playerRef.current;
    const head = headOf(levelOf(result.love_total).lv);
    if (baseGain > 0) {
      addNotice(`${reason} 사랑 ${baseGain}개를 먹었어요`);
      floatyAt({ x: player.x + 30, y: player.y - head - FLOATY_LIFT_PX, html: `+${baseGain} 사랑` });
      burstAt({ x: player.x, y: player.y - head });
    }
    if (quest) {
      window.setTimeout(() => {
        toast(`퀘스트를 깼어요: ${quest.label}`);
        addNotice(`퀘스트 보너스로 사랑 ${quest.bonus}개를 먹었어요`);
        floatyAt({ x: player.x - 30, y: player.y - head - FLOATY_LIFT_PX, html: `+${quest.bonus} ${heartHtml(16)}` });
      }, QUEST_TOAST_DELAY_MS);
    }
    myStatus.actions.setLove(result.love_total);
    if (result.leveled_up) {
      channelRef.current?.actions.sendLevel(result.level);
      // [정책]: 창이 열려 있는 동안 레벨이 오르면 창을 닫은 뒤 레벨업 창을 띄워요 (US-07).
      if (modalRef.current) pendingLevelRef.current = result.level;
      else setModal({ kind: "levelUp", level: result.level });
    }
    void myStatus.actions.refresh();
  }

  const recordQuest = (questId: "song" | "fortune") => {
    if ((quests[questId] ?? 0) >= 1) return;
    callRpc<ILoveResult>("record_quest", { p_quest_id: questId })
      .then((result) => applyLove(result, ""))
      .catch(() => {});
  };

  function goScene(nextScene: TSceneId) {
    const previousScene = sceneRef.current;
    if (isTransitingRef.current || previousScene === nextScene) return;
    meetupRef.current.actions.beforeScene(nextScene, previousScene);
    isTransitingRef.current = true;
    engine.actions.cancelAutoWalk();
    engine.actions.clearKeys();
    sound("door");
    fadeRef.current?.classList.add("on");
    window.setTimeout(() => {
      sceneRef.current = nextScene;
      const [arriveX, arriveY] = arrivePos(nextScene, previousScene);
      engine.actions.teleport({ x: arriveX, y: arriveY, face: "right" });
      setScene(nextScene);
      fadeRef.current?.classList.remove("on");
      isTransitingRef.current = false;
      const currentMeetup = meetupRef.current;
      const isMovieDate = currentMeetup.state.isMovieDate() && nextScene === "cinema";
      const message = isMovieDate ? `${currentMeetup.data.outingWith}님과 영화관에 왔어요` : arriveMsg(nextScene, previousScene);
      toast(message);
      addNotice(message);
      currentMeetup.actions.afterScene(nextScene);
      focusStage();
    }, SCENE_FADE_MS);
  }

  const hopToScene = (nextScene: TSceneId, action: () => void) => {
    if (sceneRef.current === nextScene) return action();
    goScene(nextScene);
    window.setTimeout(action, SCENE_HOP_DELAY_MS);
  };

  function showConfess({ fromSid, toSid, text, fromNick, toNick }: IShowConfessParams) {
    const fromPosition = positionOf(fromSid);
    const toPosition = positionOf(toSid);
    say(isMine(fromSid) ? meRef.current : peerElement(fromSid), { text, durationMs: SPEECH_MS });
    sound("chime");
    if (fromPosition) {
      const middleX = toPosition ? (fromPosition.x + toPosition.x) / 2 : fromPosition.x;
      const middleY = Math.min(fromPosition.y, toPosition?.y ?? fromPosition.y) - headOf(level);
      drawOnWorld((world) => bigHeart(world, { x: middleX, y: middleY - 30 }));
      floatyAt({ x: middleX, y: middleY - 60, html: "띠롱♪" });
      burstAt({ x: fromPosition.x, y: fromPosition.y - headOf(level) });
    }
    addChat(sceneTag(), `${fromNick ?? nameOf(fromSid) ?? "누군가"} → ${toNick ?? nameOf(toSid) ?? "누군가"}: ${text}`);
  }

  function confess(target: IPeerTarget, line: string) {
    const text = line.slice(0, CONFESS_MAX_LENGTH);
    const fromSid = mySid();
    closeModal();
    if (!isRealtime) return showConfess({ fromSid, toSid: target.sid, text });
    sendConfess({ scene: sceneRef.current, fromSid, toSid: target.sid, text })
      .then(() => showConfess({ fromSid, toSid: target.sid, text, fromNick: me.nickname }))
      .catch((error) => toast(chatError(error) ?? RETRY_LATER));
  }

  function replyConfess(toSid: string, reply: string) {
    closeModal();
    if (isRealtime) replyConfessRpc({ scene: sceneRef.current, fromSid: mySid(), toSid, text: reply }).catch(() => {});
    sayMe({ text: reply, durationMs: SPEECH_MS });
    if (GOOD_REPLIES.has(reply)) burstAt(aboveMyHead(0));
    addChat(sceneTag(), `${me.nickname}: ${reply}`);
  }

  function bump(sid: string, peerState: IPeerState) {
    const bumpAt = perfMs();
    if (bumpAt - (lastBumpRef.current.get(sid) ?? 0) < BUMP_GAP_MS) return;
    lastBumpRef.current.set(sid, bumpAt);
    const player = engine.data.playerRef.current;
    floatyAt({ x: (player.x + peerState.x) / 2, y: Math.min(player.y, peerState.y) - headOf(level) - 10, html: "쿵!", className: "bump" });
    sound("bump");
  }

  function reactCinema(text: string, fromSid?: string) {
    if (fromSid) sayPeer(fromSid, { text, durationMs: EMOTE_MS });
    else {
      sayMe({ text, durationMs: EMOTE_MS });
      sendToScene("cinema_react", { sid: mySid(), text });
    }
    const isHeart = text.startsWith("♥");
    floatyAt({ x: REACTION_AREA.x + random() * REACTION_AREA.width, y: REACTION_AREA.y, html: isHeart ? heartHtml(30) : text.replace(/[<>&]/g, ""), className: isHeart ? "h" : "" });
  }

  const goMusicCorner = () => hopToScene("cafe", () => engine.actions.walkTo(MUSIC_CORNER));

  function inviteMusic(target: IPeerTarget) {
    closeModal();
    const lastInvitedAt = lastMusicInviteRef.current.get(target.sid) ?? 0;
    if (nowMs() - lastInvitedAt < INVITE_GAP_MS) return toast("조금 있다가 다시 해 주세요");
    lastMusicInviteRef.current.set(target.sid, nowMs());
    sendToScene("music_invite", { from: mySid(), to: target.sid });
    sayMe({ text: MUSIC_INVITE_TEXT, durationMs: INVITE_SPEECH_MS });
    addChat(sceneTag(), `${me.nickname} → ${target.name}: ${MUSIC_INVITE_TEXT}`);
  }

  function answerMusic(target: IPeerTarget, isAccepted: boolean) {
    closeModal();
    sendToScene("music_answer", { from: mySid(), to: target.sid, accept: isAccepted });
    if (!isAccepted) return sayMe({ text: "다음에 같이 들어요!", durationMs: INVITE_SPEECH_MS });
    sayMe({ text: "좋아요! 같이 들어요 ♪", durationMs: INVITE_SPEECH_MS });
    toast(`${target.name}님과 카페 음악 코너로 가요`);
    goMusicCorner();
  }

  function receiveChat(payload: Record<string, unknown>) {
    const sid = textOf(payload.sid);
    if (!sid || isMine(sid) || isMutedPeer(sid)) return;
    const text = textOf(payload.text).slice(0, CHAT_MAX_LENGTH);
    addChat(sceneTag(), `${textOf(payload.nickname)}: ${text}`);
    sayPeer(sid, { text, durationMs: SPEECH_MS });
  }

  function receiveConfess(payload: Record<string, unknown>) {
    const fromSid = textOf(payload.from);
    const toSid = textOf(payload.to);
    if (!fromSid || isMine(fromSid) || isMutedPeer(fromSid)) return;
    const line = textOf(payload.line).slice(0, CONFESS_MAX_LENGTH);
    showConfess({ fromSid, toSid, text: line, fromNick: textOf(payload.from_nick), toNick: textOf(payload.to_nick) });
    if (!isMine(toSid)) return;
    const name = textOf(payload.from_nick) || "누군가";
    if (modalRef.current) return toast(`${name}님이 고백했어요: ${line}`);
    setModal({ kind: "reply", sid: fromSid, name, line });
  }

  function receiveConfessReply(payload: Record<string, unknown>) {
    const fromSid = textOf(payload.from);
    if (!fromSid || isMine(fromSid) || isMutedPeer(fromSid)) return;
    const reply = textOf(payload.reply).slice(0, REPLY_MAX_LENGTH);
    sayPeer(fromSid, { text: reply, durationMs: SPEECH_MS });
    const fromPosition = positionOf(fromSid);
    if (GOOD_REPLIES.has(reply) && fromPosition) burstAt({ x: fromPosition.x, y: fromPosition.y - PEER_HEART_LIFT_PX });
    addChat(sceneTag(), `${textOf(payload.from_nick) || "누군가"}: ${reply}`);
  }

  function handleServerEvent(event: string, payload: Record<string, unknown>) {
    if (event === "chat") return receiveChat(payload);
    if (event === "confess") return receiveConfess(payload);
    if (event === "confess_reply") receiveConfessReply(payload);
  }

  function receiveMusicInvite(fromSid: string) {
    const name = nameOf(fromSid) ?? "누군가";
    sound("chime");
    if (modalRef.current) return toast(`${name}님이 카페에서 음악 같이 듣자고 해요`);
    setModal({ kind: "musicOffer", sid: fromSid, name, until: nowMs() + MUSIC_OFFER_MS });
  }

  function receiveMusicAnswer(fromSid: string, isAccepted: boolean) {
    const name = nameOf(fromSid) ?? "상대";
    if (!isAccepted) {
      sayPeer(fromSid, { text: "다음에 같이 들어요!", durationMs: INVITE_SPEECH_MS });
      return toast(`${name}님이 다음에 같이 듣자고 했어요`);
    }
    sayPeer(fromSid, { text: "좋아요! 같이 들어요 ♪", durationMs: INVITE_SPEECH_MS });
    sound("chime");
    toast(`${name}님과 카페 음악 코너로 가요`);
    goMusicCorner();
  }

  function handleSceneEvent(event: string, payload: Record<string, unknown>) {
    const fromSid = textOf(payload.from);
    const isToMe = !!fromSid && payload.to === mySid();
    // [정책]: cinema_sync와 music_sync는 바뀌었다는 신호로만 쓰고, 실제 상태는 서버에서 다시 받아요.
    if (event === "cinema_sync") return void cinema.actions.sync(true);
    if (event === "music_sync") return void music.actions.sync(true);
    if (event === "wish_hung") {
      void wishes.actions.reload();
      const name = fromSid ? nameOf(fromSid) : null;
      if (name) toast(`${name}님이 트리에 소원을 걸었어요`);
      return;
    }
    if (event === "music_invite") return isToMe ? receiveMusicInvite(fromSid) : undefined;
    if (event === "music_answer") return isToMe ? receiveMusicAnswer(fromSid, !!payload.accept) : undefined;
    if (event === "cinema_react" && typeof payload.sid === "string" && typeof payload.text === "string") return reactCinema(payload.text.slice(0, REACTION_MAX_LENGTH), payload.sid);
    meetupRef.current.actions.handleSceneEvent(event, payload);
  }

  function mutePeer(target: IPeerTarget, isReported = false) {
    closeModal();
    mutedPeers.actions
      .mute(target.sid)
      .then(() => toast(isReported ? `신고했어요. 운영자가 확인해요. ${target.name}님은 안 보기도 했어요` : `${target.name}님을 안 보기 했어요. 도움말에서 다시 볼 수 있어요`))
      .catch((error) => toast(chatError(error) ?? RETRY_LATER));
  }

  function reportPeer(target: IPeerTarget, reason: string) {
    if (!isRealtime) return mutePeer(target, true);
    reportSid(target.sid, reason)
      .then(() => mutePeer(target, true))
      .catch((error) => toast(chatError(error) ?? RETRY_LATER));
  }

  const unmuteEveryone = () =>
    mutedPeers.actions
      .unmuteEveryone()
      .then(() => toast("안 보기 한 사람을 모두 다시 보여 줘요"))
      .catch(() => {});

  function goLucky(place: TLuckyPlace) {
    closeModal();
    hopToScene("village", () => hotbar(LUCKY_KEY[place]));
  }

  function sayAndGo(text: string, nextScene: TSceneId, durationMs = SHORT_SPEECH_MS) {
    sayMe({ text, durationMs });
    goScene(nextScene);
  }

  function openZone(zoneId: TZoneId) {
    engine.actions.clearKeys();
    switch (zoneId) {
      case "npc":
        setModal({ kind: "npc" });
        if (!hasMetNpc) npcMetStore.set();
        return;
      case "mail":
        return setModal({ kind: "letter" });
      case "beach":
        return setModal({ kind: "bottle" });
      case "board":
        return setModal({ kind: "board" });
      case "song":
        return setModal({ kind: "jukebox" });
      case "fortune":
        return setModal({ kind: "fortune" });
      case "station":
      case "tStation":
        return sayAndGo("지하철 타러 가요!", "subway");
      case "exit1":
        return sayAndGo("저 내려요!", "village", 1800);
      case "exit2":
        return sayAndGo("저 내려요!", "street", 1800);
      case "cafe":
        return sayAndGo("커피 한 잔 하러 가요", "cafe");
      case "cinema":
        return sayAndGo("영화 보러 가요", "cinema");
      case "lot":
        sayMe({ text: "여긴 뭐가 생길까?", durationMs: 2000 });
        return toast("아직 빈 가게예요. 생겼으면 하는 곳이 있으면 의견 게시판에 남겨 주세요");
      case "spot_window":
      case "spot_sofa":
      case "spot_corner": {
        const spot = zoneId.slice("spot_".length) as TSpotId;
        const { promiseSpot, promiseWith } = meetupRef.current.data;
        if (promiseSpot === spot) return toast(`여기서 ${promiseWith}님을 기다려요`);
        return toast("약속한 사람과 둘이 앉는 자리예요. 사람 옆에서 Space를 눌러 약속을 잡아 보세요");
      }
      case "cafeMusic":
        return setModal({ kind: "music" });
      case "wishTree":
        void wishes.actions.reload();
        return setModal({ kind: "wish" });
      case "cafeExit":
      case "cinemaExit":
        return goScene("street");
      case "cineScreen":
        return setModal({ kind: "cinema" });
      case "popcorn":
        sayMe({ text: "팝콘 하나 주세요!", durationMs: 1800 });
        sound("pop");
        window.setTimeout(() => floatyAt({ ...aboveMyHead(FLOATY_LIFT_PX), html: "팝콘 냠냠" }), POPCORN_DELAY_MS);
        return;
    }
  }

  const interact = () => {
    const nearPeer = nearPeerRef.current;
    if (nearPeer) {
      engine.actions.clearKeys();
      return setModal({ kind: "confess", sid: nearPeer.sid, name: nearPeer.name });
    }
    const zone = engine.actions.currentZone();
    if (zone) return openZone(zone.id);
    toast("장소 가까이 가면 Space로 열 수 있어요");
  };

  const emote = () => {
    sayMe({ text: "♥", durationMs: EMOTE_MS });
    channel.actions.sendEmote();
    burstAt(aboveMyHead(0));
  };

  function hotbar(key: THotbarKey) {
    if (key === "4") return emote();
    if (key === "7") return setModal({ kind: "travel" });
    if (sceneRef.current !== "village") return openZone(HOTKEY_ZONE[key]);
    const target = HOTKEY_TARGETS[key];
    if (engine.actions.currentZone()?.id === target.zone) return openZone(target.zone);
    const [targetX, targetY] = target.target(engine.data.playerRef.current.x);
    engine.actions.walkTo({ zone: target.zone, x: targetX, y: targetY });
    toast(`${target.place}까지 걸어가요`);
  }

  const sendChat = (text: string) => {
    addChat(sceneTag(), `${me.nickname}: ${text}`);
    sayMe({ text, durationMs: SPEECH_MS });
    if (!isRealtime) return;
    postChat({ scene: sceneRef.current, body: text, sid: mySid() }).catch((error) => {
      const message = chatError(error);
      if (message) toast(message);
    });
  };

  const toggleSound = () => {
    mutedStore.set(!isMuted);
    if (isMuted) window.setTimeout(() => sound("chime"), 0);
  };

  const toggleNotify = async () => {
    const isOn = await notifyStore.set(!isNotifyOn);
    if (isOn) return toast(NOTIFY_ON_TEXT);
    toast(isNotifyOn ? "답장 알림을 껐어요" : "브라우저에서 알림이 허용되지 않았어요");
  };

  const brag = () => {
    closeModal();
    addChat(sceneTag(), `${me.nickname}: Lv.${levelInfo.lv} ${levelInfo.name}가 됐어요!`);
    sayMe({ text: `Lv.${levelInfo.lv} 됐어요!`, durationMs: LEVEL_SPEECH_MS });
    burstAt({ x: engine.data.playerRef.current.x, y: engine.data.playerRef.current.y - headOf(levelInfo.lv) });
  };

  useKeyboardControls({
    stageRef,
    keysRef: engine.data.keysRef,
    isBlocked,
    isTransiting: () => isTransitingRef.current,
    onInteract: interact,
    onHotbar: hotbar,
    onOpenChat: () => {
      if (stageFit.data.isCompact) return setModal({ kind: "mchat" });
      chatInputRef.current?.focus();
    },
    onBlur: engine.actions.clearKeys,
  });

  const joystick = useTouchJoystick({
    stageRef,
    joystickRef,
    knobRef,
    canStart: () => !isBlocked(),
    onAxis: engine.actions.setAxis,
    onTap: () => {
      if (!isTransitingRef.current) interact();
    },
    onFocus: focusStage,
  });

  const peerDotRef =
    (sid: string): Ref<HTMLSpanElement> =>
    (element) => {
      if (element) peerDotsRef.current.set(sid, element);
      else peerDotsRef.current.delete(sid);
    };
  const peerCharacterRef =
    (sid: string): Ref<HTMLDivElement> =>
    (element) => {
      if (!element) return void peerElementsRef.current.delete(sid);
      element.hidden = !channel.data.statesRef.current.get(sid)?.isKnown;
      peerElementsRef.current.set(sid, element);
    };

  const roomSpot = meetup.data.seat && meetup.data.seat in SPOTS ? SPOTS[meetup.data.seat as TSpotId] : null;
  const people = channel.data.peers.length + 1;
  const currentPeopleText = peopleText(scene, people);
  const hasSky = scene === "village" || scene === "street";

  useEffect(function syncChannelRef() {
    channelRef.current = channel;
  });

  useEffect(
    function welcomeOnFirstVisit() {
      const timerId = window.setTimeout(function showWelcome() {
        if (!tourDone() && !modalRef.current) setModal({ kind: "tour" });
        const attendance = me.attendance;
        if (!attendance) return;
        const message =
          attendance.streak > 1 ? `출석 +${attendance.gained} 사랑 · ${attendance.streak}일 연속 방문이에요!` : `출석 +${attendance.gained} 사랑 · 오늘도 와 줘서 고마워요`;
        toast(message);
        addChat("알림", message);
        const player = engine.data.playerRef.current;
        floatyAt({ x: player.x, y: player.y - ATTENDANCE_LIFT_PX, html: `+${attendance.gained} 출석` });
      }, WELCOME_DELAY_MS);
      return function cancelWelcome() {
        window.clearTimeout(timerId);
      };
    },
    // [주의]: 처음 접속했을 때 한 번만 띄워야 해요. 의존성을 넣으면 출석 보상 안내가 여러 번 떠요.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  useEffect(
    function loadSceneChat() {
      if (!isRealtime) return;
      let isCancelled = false;
      getChat(scene)
        .then(function applySceneChat(rows) {
          if (isCancelled) return;
          const history = rows.map((row) => ({ id: chatSeq++, kind: CHAT_TAG[scene], text: `${row.nickname}: ${row.body}` }));
          setChat((lines) => [...history, ...lines.filter((line) => line.kind === "알림").slice(-KEEP_NOTICE_LINES)].slice(-CHAT_KEEP));
        })
        .catch(() => {});
      return function cancelSceneChat() {
        isCancelled = true;
      };
    },
    [scene, isRealtime],
  );

  useEffect(
    function focusStageOnMount() {
      focusStage();
    },
    [focusStage],
  );

  return (
    <div className="wrap">
      <MobileStatusBar
        level={level}
        levelName={levelInfo.name}
        levelPercent={levelPercent}
        color={me.color}
        peopleText={currentPeopleText}
        unread={unread}
        onOpenGrowth={() => setModal({ kind: "npc" })}
        onOpenInbox={() => setModal({ kind: "inbox" })}
      />
      <div
        ref={stageRef}
        className={isLonely ? "stage lonely" : "stage"}
        data-time={dayPhaseData.dayPhase}
        tabIndex={0}
        aria-label="사랑방 마을. 방향키로 움직이고 Space로 장소를 열어요."
        {...joystick.actions.pointerHandlers}
      >
        <div ref={worldRef} className="world">
          {scene === "village" && (
            <div className="scene">
              <VillageArt />
              <NpcBubble ref={npcBubbleRef} met={hasMetNpc} />
            </div>
          )}
          {scene === "subway" && <SubwayArt />}
          {scene === "street" && <StreetArt />}
          {scene === "cafe" && (
            <>
              <CafeArt />
              <CafeMusicArt
                playing={!!music.data.music.video_id && music.data.music.paused_at === null}
                screen={(screenProps) => (
                  <CinemaScreen
                    state={music.data.music}
                    offset={music.data.offset}
                    onDuration={music.actions.setDuration}
                    liveText={music.data.music.title ?? "카페 음악"}
                    onTogglePause={() => void music.actions.togglePause()}
                    {...screenProps}
                  />
                )}
              />
            </>
          )}
          {scene === "street" && <WishTree wishes={wishes.data.board.wishes} total={wishes.data.board.total} festive={festive === "christmas"} />}
          {hasSky && <SkyBody sky={weather?.sky ?? null} />}
          {weather && hasSky && <WeatherLayer weather={{ ...weather, isDay: isDaytime() }} />}
          {festive !== "none" && <FestiveLayer scene={scene} mode={festive} snowing={weather?.sky === "snow"} />}
          {scene === "cinema" && (
            <CinemaArt
              screen={<CinemaScreen state={cinema.data.cinema} offset={cinema.data.offset} onDuration={cinema.actions.setDuration} onTogglePause={() => void cinema.actions.togglePause()} />}
              beamOn={!!cinema.data.cinema.video_id && cinema.data.cinema.paused_at === null}
            />
          )}
          {roomSpot && <RoomShade spot={roomSpot} />}

          {channel.data.peers.map((peer) => (
            <Character key={peer.sid} ref={peerCharacterRef(peer.sid)} name={peer.nickname} level={peer.level} color={peer.color} />
          ))}
          <Character ref={meRef} name={me.nickname} level={level} color={me.color} me />

          <div ref={promptRef} className="prompt" hidden>
            <span className="key">{joystick.data.isTouchScreen ? "터치" : "Space"}</span>
            <span ref={promptTextRef} />
          </div>

          <LevelChip love={love} color={me.color} onOpen={() => setModal({ kind: "npc" })} />
          <TopBar peopleText={currentPeopleText} unread={unread} onInbox={() => setModal({ kind: "inbox" })} />
          <HudDock
            open={dock === "map" && scene !== "village" ? null : dock}
            onToggle={(panel) => setDock((openPanel) => (openPanel === panel ? null : panel))}
            quests={quests}
            map={scene === "village" ? <Minimap meDotRef={mapMeRef} peers={channel.data.peers.map((peer) => peer.sid)} peerDotRef={peerDotRef} /> : null}
            weatherText={weather ? `서울 ${weather.label} ${weather.temp}°` : null}
            muted={isMuted}
            onToggleSound={toggleSound}
            onFeedback={() => setModal({ kind: "feedback" })}
            onTour={() => setModal({ kind: "tour" })}
            notifyOn={isNotifyOn}
            onToggleNotify={toggleNotify}
            mutedCount={mutedPeers.data.mutedCount}
            onUnmuteAll={unmuteEveryone}
          />
          <ChatBox lines={chat} inputRef={chatInputRef} onSend={sendChat} onDone={focusStage} />
          <Hotbar onAct={hotbar} />
        </div>
        <div ref={joystickRef} className="joy" hidden>
          <div ref={knobRef} className="joy-knob" />
        </div>
        {stageFit.data.isCompact && <MobileQuickBar lines={chat} onOpenChat={() => setModal({ kind: "mchat" })} onOpenMenu={() => setModal({ kind: "mmenu" })} />}
        <div ref={fadeRef} className="fade" />
        <div className="rain" aria-hidden="true" />
        {meetup.data.barText && <PromiseBar text={meetup.data.barText} />}
      </div>

      <ConnectionNotice status={channel.data.status} />

      <div className="below">
        <p className="note">사랑방에서는 무작위 닉네임으로만 보여요. 편지와 답장에는 쓴 순간의 닉네임이 남아요.</p>
        <form action="/auth/signout" method="post">
          <button type="submit" className="btn small">
            나가기
          </button>
        </form>
      </div>

      <WorldModals
        modal={modal}
        data={{
          me,
          love,
          level,
          quests,
          unread,
          scene,
          people,
          lobbyCounts: isRealtime ? lobby.data.counts : undefined,
          fortuneSuggestion: weather?.fortune ?? null,
          cinema: { state: cinema.data.cinema, offset: cinema.data.offset, duration: cinema.data.duration },
          music: { state: music.data.music, offset: music.data.offset, duration: music.data.duration },
          movieDateWith: meetup.state.isMovieDate() ? meetup.data.outingWith : null,
          wishBoard: wishes.data.board,
          hasPromise: meetup.state.hasPromise,
          promiseWith: meetup.data.promiseWith,
          outingWith: meetup.data.outingWith,
          chatLines: chat,
          mobileChatInputRef,
          isMuted,
          isNotifyOn,
        }}
        actions={{
          openModal: setModal,
          closeModal,
          sendLetter: (result) => {
            // [주의]: 사랑을 먼저 반영해야 closeModal이 레벨업 창을 이어서 띄울 수 있어요.
            applyLove(result, "편지를 보내서");
            closeModal();
            toast("우체통에 편지를 넣었어요");
          },
          applyLove,
          markRead: myStatus.actions.markRead,
          listenSong: (title, artist) => {
            addNotice(`지금 듣는 노래: ${title} - ${artist}`);
            sayMe({ text: `♪ ${title}`, durationMs: SPEECH_MS });
            recordQuest("song");
          },
          seeFortune: (summary) => {
            if ((quests.fortune ?? 0) >= 1) return;
            addNotice(summary);
            recordQuest("fortune");
          },
          goLucky,
          travel: (nextScene) => {
            closeModal();
            goScene(nextScene);
          },
          confess,
          askPromise: (target, spot) => {
            closeModal();
            void meetup.actions.askPromise({ toSid: target.sid, partner: target.name, spot });
          },
          askOuting: (target, kind: TOutingKind) => {
            closeModal();
            void meetup.actions.askOuting({ toSid: target.sid, partner: target.name, kind });
          },
          inviteMusic,
          mutePeer: (target) => mutePeer(target),
          reportPeer,
          replyConfess,
          changeCinema: cinema.actions.applyChange,
          reactCinema: (text) => reactCinema(text),
          endMovieDate: () => {
            closeModal();
            meetup.actions.endMovie();
          },
          brag,
          changeMusic: music.actions.applyChange,
          reloadWishes: () => void wishes.actions.reload(),
          hangWish: (result) => {
            applyLove(result, "소원을 걸어서");
            toast("트리에 소원을 걸었어요. 모두가 볼 수 있어요");
            sendToScene("wish_hung", { from: mySid() });
            void wishes.actions.reload();
          },
          answerMusic,
          hotbar,
          toggleSound,
          toggleNotify: () => void toggleNotify(),
          sendChat,
        }}
      />
      <MeetupModals {...meetup.data.modalProps} />
    </div>
  );
}
