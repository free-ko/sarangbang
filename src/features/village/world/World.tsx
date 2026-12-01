"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type Ref } from "react";
import { CHAR_SIZE, CHAT_TAG, HOTKEY_TARGETS, SPOTS, WORLD_H, WORLD_W, arriveMsg, arrivePos, peopleText, type IPoint, type TSceneId, type TSpotId, type TZoneId } from "@/entities/scene";
import { pendingInvite, takeInviteFromUrl } from "@/features/bingo";
import { chatError, getChat, postChat, useMutedPeers } from "@/features/chat";
import { useCinemaSync } from "@/features/cinema";
import { festiveMode } from "@/features/festive";
import type { TLuckyPlace } from "@/features/fortune";
import { getLevelInfo, getNextLevel } from "@/features/growth";
import { MeetupModals, useMeetup, type TOutingKind } from "@/features/meetup";
import { useCafeMusic } from "@/features/music";
import { npcMetStore } from "@/features/npc";
import { getMyOwnerLetters } from "@/features/ownerLetters";
import { useMyStatus, type IMe } from "@/features/profile";
import { QUESTS } from "@/features/quests";
import { tourDone } from "@/features/tour";
import { useDayPhase, useWeather } from "@/features/weather";
import { useWishBoard } from "@/features/wishes";
import { useLatestRef } from "@/shared/hooks";
import { useSession } from "@/shared/session";
import { notifyStore } from "@/shared/notify";
import { usePrivateChannel } from "@/shared/realtime";
import { mutedStore, sound } from "@/shared/sound";
import { callRpc, type ILoveResult } from "@/shared/supabase";
import { perfMs, random } from "@/shared/time";
import { heartHtml, toast } from "@/shared/ui";
import { ChatBox, ConnectionNotice, GuestBanner, Hotbar, HudDock, LevelChip, Minimap, MobileQuickBar, MobileStatusBar, PromiseBar, TopBar, type IChatLine, type TDockPanel, type THotbarKey } from "../hud";
import { useLobby, useVillageChannel, type IPeerState } from "../realtime";
import { Character } from "./Character";
import { bigHeart, burstHearts, floaty, say, type IFloaty, type ISpeech } from "./effects";
import type { TModalKind } from "./modalKind";
import { findBlockingPeer, renderPeers, type INearPeer } from "./peerFrame";
import { RoomShade } from "./RoomShade";
import { SceneBackdrop } from "./SceneBackdrop";
import { useGameLoop, type IFrame, type IMoveAttempt } from "./useGameLoop";
import { useKeyboardControls } from "./useKeyboardControls";
import { useStageFit } from "./useStageFit";
import { useSocialActions } from "./useSocialActions";
import { useTouchJoystick } from "./useTouchJoystick";
import type { IChatMessage, IWorldFx } from "./worldContext";
import { WorldModals } from "./WorldModals";

// [정책]: 마을이 아닌 장면에서는 단축키 장소로 걸어가지 않고 창을 바로 열어요 (US-18).
const HOTKEY_ZONE: Record<string, TZoneId> = { "1": "mail", "2": "beach", "3": "board", "5": "song", "6": "fortune" };
const LUCKY_KEY: Record<TLuckyPlace, THotbarKey> = { mail: "1", beach: "2", board: "3", song: "5" };
// [정책]: 서버만 보내는 채널(srv:<장면>)로 받아요. 보낸 사람 이름을 서버가 붙여서 사칭할 수 없어요.
const SERVER_EVENTS = ["chat", "confess", "confess_reply"] as const;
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
const MUSIC_CORNER = { zone: "cafeMusic", x: 164, y: 432 } as const;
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
const LEVEL_SPEECH_MS = 3000;
const ATTENDANCE_LIFT_PX = 70;
const NOTIFY_ON_TEXT = "답장이 오면 다른 탭을 보고 있어도 알려 드릴게요";

// [정책]: 구경 중인 손님은 읽기만 해요. 쓰기 위주의 창은 열기 전에 로그인을 안내해요.
const GUEST_LOCKED_MODALS: Partial<Record<NonNullable<TModalKind>["kind"], string>> = {
  letter: "고민 편지를 쓰려면",
  bottle: "유리병을 주우려면",
  inbox: "내 편지함을 보려면",
  feedback: "의견 게시판을 쓰려면",
  profile: "닉네임과 옷 색을 바꾸려면",
  music: "카페 음악을 틀려면",
  cinema: "영화관에 영상을 올리려면",
  confess: "말을 걸려면",
  bingo: "데이트 빙고를 하려면",
  ownerLetter: "주인장에게 편지를 쓰려면",
};
const GUEST_BANNER_FEATURE = "편지 · 채팅 · 고백을 하려면";
const GUEST_WELCOME_TEXT = "사랑방을 구경하러 왔어요. 둘러보고 마음에 들면 로그인해 주세요";

const noopSubscribe = () => () => {};
let chatSeq = 0;

interface IWorldProps {
  me: IMe;
  isRealtime?: boolean;
}

export function World({ me, isRealtime = true }: IWorldProps) {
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

  const { isGuest, requestLogin } = useSession();
  const [modal, setModal] = useState<TModalKind>(null);
  const [scene, setScene] = useState<TSceneId>("village");
  const [isLonely, setIsLonely] = useState<boolean>(false);
  const [dock, setDock] = useState<TDockPanel | null>(null);
  const [hasNewOwnerReply, setHasNewOwnerReply] = useState<boolean>(false);
  const [chat, setChat] = useState<IChatLine[]>(() => [{ id: chatSeq++, kind: "알림", text: isGuest ? GUEST_WELCOME_TEXT : `${me.nickname}님이 사랑방에 들어왔어요` }]);
  const modalRef = useLatestRef(modal);
  const isMember = isRealtime && !isGuest;

  const openModal = (nextModal: TModalKind) => {
    const lockedFeature = nextModal && isGuest ? GUEST_LOCKED_MODALS[nextModal.kind] : undefined;
    if (lockedFeature) return requestLogin(lockedFeature);
    if (nextModal?.kind === "ownerLetter") setHasNewOwnerReply(false);
    setModal(nextModal);
  };

  const weather = useWeather();
  const isMuted = useSyncExternalStore(mutedStore.subscribe, mutedStore.get, () => false);
  const hasMetNpc = useSyncExternalStore(npcMetStore.subscribe, npcMetStore.get, () => true);
  const isNotifyOn = useSyncExternalStore(notifyStore.subscribe, notifyStore.get, () => false);
  const festive = useSyncExternalStore(noopSubscribe, () => festiveMode(), () => "none" as const);
  const { data: dayPhaseData } = useDayPhase();
  const myStatus = useMyStatus({ me, isRealtime: isMember });
  const { love, quests, unread } = myStatus.data;
  const levelInfo = getLevelInfo(love);
  const level = levelInfo.level;
  const nextLevel = getNextLevel(levelInfo);
  const levelPercent = nextLevel ? Math.max(0, Math.min(100, ((love - levelInfo.requiredLove) / (nextLevel.requiredLove - levelInfo.requiredLove)) * 100)) : 100;

  const addChat = useCallback((kind: string, text: string) => {
    setChat((lines) => [...lines, { id: chatSeq++, kind, text }].slice(-CHAT_KEEP));
  }, []);
  const addNotice = (text: string) => addChat("알림", text);
  const addMessage = ({ author, text, isMine = false }: IChatMessage) => {
    setChat((lines) => [...lines, { id: chatSeq++, kind: CHAT_TAG[sceneRef.current], author, text, isMine }].slice(-CHAT_KEEP));
  };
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
  const fx: IWorldFx = {
    sayMe,
    sayPeer,
    floatyAt,
    burstAt,
    bigHeartAt: (point) => drawOnWorld((world) => bigHeart(world, point)),
    aboveMyHead: (lift) => aboveMyHead(lift),
    headSize: () => headOf(level),
  };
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
    bigHeart: fx.bigHeartAt,
    burst: burstAt,
    floatyMe: ({ html, className }) => floatyAt({ ...aboveMyHead(FLOATY_LIFT_PX), html, className }),
    addChat,
    applyLove: (result, reason) => applyLove(result, reason),
    openCinema: () => openModal({ kind: "cinema" }),
    setLonely: setIsLonely,
  });
  const meetupRef = useLatestRef(meetup);

  const channel = useVillageChannel({
    scene,
    isEnabled: isRealtime,
    isTracking: !isGuest,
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

  const mutedPeers = useMutedPeers({ peerSids: channel.data.peers.map((peer) => peer.sid), isRealtime: isMember });
  const isMutedPeer = (sid: string) => mutedPeers.data.mutedPeersRef.current.has(sid);

  const broadcast = (event: string) => sendToScene(event, {});
  const cinema = useCinemaSync({ isWatching: scene === "cinema" && isRealtime, isGuest, onBroadcast: () => broadcast("cinema_sync"), onNotice: addNotice });
  const music = useCafeMusic({ isListening: scene === "cafe" && isRealtime, isGuest, onBroadcast: () => broadcast("music_sync"), onNowPlaying: (title) => addChat("카페", `지금 나오는 곡: ${title}`) });
  const wishes = useWishBoard({ isOnStreet: scene === "street", isRealtime, isGuest });

  usePrivateChannel({
    topic: isRealtime && channel.actions.mySid() ? `srv:${scene}` : null,
    sid: channel.actions.mySid(),
    events: SERVER_EVENTS,
    handlers: { onMessage: (event, payload) => social.actions.handleServerEvent(event, payload) },
  });
  const lobby = useLobby({ isEnabled: isRealtime, isTracking: !isGuest, sid: channel.actions.mySid(), scene });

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
    const head = headOf(getLevelInfo(result.love_total).level);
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
    if (isGuest) return;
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

  const social = useSocialActions({
    me,
    isRealtime,
    fx,
    peers: { mySid, isMine, isMuted: isMutedPeer, positionOf, nameOf },
    chat: { addChat, addMessage, sceneTag, currentScene: () => sceneRef.current, sendToScene },
    modal: { isOpen: () => modalRef.current !== null, open: setModal, close: closeModal },
    mute: mutedPeers.actions.mute,
    unmuteEveryone: mutedPeers.actions.unmuteEveryone,
    goMusicCorner,
  });

  function handleSceneEvent(event: string, payload: Record<string, unknown>) {
    const fromSid = typeof payload.from === "string" ? payload.from : "";
    // [정책]: cinema_sync와 music_sync는 바뀌었다는 신호로만 쓰고, 실제 상태는 서버에서 다시 받아요.
    if (event === "cinema_sync") return void cinema.actions.sync(true);
    if (event === "music_sync") return void music.actions.sync(true);
    if (event === "wish_hung") {
      void wishes.actions.reload();
      const name = fromSid ? nameOf(fromSid) : null;
      if (name) toast(`${name}님이 트리에 소원을 걸었어요`);
      return;
    }
    if (event === "music_invite" || event === "music_answer") return social.actions.handleMusicEvent(event, payload);
    if (event === "cinema_react" && typeof payload.sid === "string" && typeof payload.text === "string") return reactCinema(payload.text.slice(0, REACTION_MAX_LENGTH), payload.sid);
    meetupRef.current.actions.handleSceneEvent(event, payload);
  }

  function goLucky(place: TLuckyPlace) {
    closeModal();
    hopToScene("village", () => hotbar(LUCKY_KEY[place]));
  }

  function sayAndGo(nextScene: TSceneId, { text, durationMs = SHORT_SPEECH_MS }: ISpeech) {
    sayMe({ text, durationMs });
    goScene(nextScene);
  }

  function openZone(zoneId: TZoneId) {
    engine.actions.clearKeys();
    switch (zoneId) {
      case "npc":
        openModal({ kind: "npc" });
        if (!hasMetNpc) npcMetStore.set();
        return;
      case "mail":
        return openModal({ kind: "letter" });
      case "beach":
        return openModal({ kind: "bottle" });
      case "board":
        return openModal({ kind: "board" });
      case "song":
        return openModal({ kind: "jukebox" });
      case "fortune":
        return openModal({ kind: "fortune" });
      case "station":
      case "tStation":
        return sayAndGo("subway", { text: "지하철 타러 가요!" });
      case "exit1":
        return sayAndGo("village", { text: "저 내려요!", durationMs: 1800 });
      case "exit2":
        return sayAndGo("street", { text: "저 내려요!", durationMs: 1800 });
      case "cafe":
        return sayAndGo("cafe", { text: "커피 한 잔 하러 가요" });
      case "cinema":
        return sayAndGo("cinema", { text: "영화 보러 가요" });
      case "boardgame":
        return sayAndGo("boardgame", { text: "보드게임 하러 가요" });
      case "bingoTable":
        return openModal({ kind: "bingo" });
      case "gameShelf":
        sayMe({ text: "어떤 게임이 있나?", durationMs: 2000 });
        return toast("지금은 데이트 빙고를 할 수 있어요. 다른 게임도 곧 들어와요");
      case "spot_window":
      case "spot_sofa":
      case "spot_corner": {
        const spot = zoneId.slice("spot_".length) as TSpotId;
        const { promiseSpot, promiseWith } = meetupRef.current.data;
        if (promiseSpot === spot) return toast(`여기서 ${promiseWith}님을 기다려요`);
        return toast("약속한 사람과 둘이 앉는 자리예요. 사람 옆에서 Space를 눌러 약속을 잡아 보세요");
      }
      case "cafeMusic":
        return openModal({ kind: "music" });
      case "wishTree":
        void wishes.actions.reload();
        return openModal({ kind: "wish" });
      case "cafeExit":
      case "cinemaExit":
      case "boardgameExit":
        return goScene("street");
      case "cineScreen":
        return openModal({ kind: "cinema" });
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
      return openModal({ kind: "confess", sid: nearPeer.sid, name: nearPeer.name });
    }
    const zone = engine.actions.currentZone();
    if (zone) return openZone(zone.id);
    toast("장소 가까이 가면 Space로 열 수 있어요");
  };

  const emote = () => {
    if (isGuest) return requestLogin("하트를 보내려면");
    sayMe({ text: "♥", durationMs: EMOTE_MS });
    channel.actions.sendEmote();
    burstAt(aboveMyHead(0));
  };

  function hotbar(key: THotbarKey) {
    if (key === "4") return emote();
    if (key === "7") return openModal({ kind: "travel" });
    if (sceneRef.current !== "village") return openZone(HOTKEY_ZONE[key]);
    const target = HOTKEY_TARGETS[key];
    if (engine.actions.currentZone()?.id === target.zone) return openZone(target.zone);
    const [targetX, targetY] = target.target(engine.data.playerRef.current.x);
    engine.actions.walkTo({ zone: target.zone, x: targetX, y: targetY });
    toast(`${target.place}까지 걸어가요`);
  }

  const sendChat = (text: string) => {
    if (isGuest) return requestLogin("채팅을 보내려면");
    addMessage({ author: me.nickname, text, isMine: true });
    sayMe({ text, durationMs: SPEECH_MS });
    if (!isRealtime) return;
    postChat({ scene: sceneRef.current, body: text, sid: mySid() }).catch((error) => {
      const message = chatError(error);
      if (message) toast(message);
    });
  };

  const togglePlayback = (toggle: () => Promise<void>) => {
    if (isGuest) return requestLogin("모두가 보는 화면을 멈추려면");
    void toggle();
  };

  const toggleSound = () => {
    mutedStore.set(!isMuted);
    if (isMuted) window.setTimeout(() => sound("chime"), 0);
  };

  const toggleNotify = async () => {
    if (isGuest) return requestLogin("답장 알림을 받으려면");
    const isOn = await notifyStore.set(!isNotifyOn);
    if (isOn) return toast(NOTIFY_ON_TEXT);
    toast(isNotifyOn ? "답장 알림을 껐어요" : "브라우저에서 알림이 허용되지 않았어요");
  };

  const brag = () => {
    closeModal();
    addMessage({ author: me.nickname, text: `Lv.${levelInfo.level} ${levelInfo.name}가 됐어요!`, isMine: true });
    sayMe({ text: `Lv.${levelInfo.level} 됐어요!`, durationMs: LEVEL_SPEECH_MS });
    burstAt({ x: engine.data.playerRef.current.x, y: engine.data.playerRef.current.y - headOf(levelInfo.level) });
  };

  useKeyboardControls({
    stageRef,
    keysRef: engine.data.keysRef,
    isBlocked,
    isTransiting: () => isTransitingRef.current,
    onInteract: interact,
    onHotbar: hotbar,
    onOpenChat: () => {
      if (stageFit.data.isCompact) return openModal({ kind: "mchat" });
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

  useEffect(function syncChannelRef() {
    channelRef.current = channel;
  });

  useEffect(
    function checkOwnerReplies() {
      if (!isMember) return;
      let isCancelled = false;
      getMyOwnerLetters()
        .then(function announceOwnerReply(letters) {
          if (isCancelled || !letters.some((letter) => letter.is_new_reply)) return;
          setHasNewOwnerReply(true);
          toast("사랑방 주인이 편지에 답장했어요. 사랑방 주인에게 가 보세요 ✉️");
        })
        .catch(() => {});
      return function cancelOwnerReplyCheck() {
        isCancelled = true;
      };
    },
    [isMember],
  );

  useEffect(
    function acceptBingoInvite() {
      takeInviteFromUrl();
      if (!pendingInvite.get()) return;
      const timerId = window.setTimeout(function openInvitedBingo() {
        if (isGuest) return requestLogin("초대받은 데이트 빙고에 들어가려면");
        hopToScene("boardgame", () => setModal({ kind: "bingo" }));
      }, WELCOME_DELAY_MS);
      return function cancelBingoInvite() {
        window.clearTimeout(timerId);
      };
    },
    // [주의]: 처음 들어왔을 때 한 번만 확인해야 해요. 의존성을 넣으면 장면을 옮길 때마다 빙고 창이 다시 열려요.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  useEffect(
    function welcomeOnFirstVisit() {
      const timerId = window.setTimeout(function showWelcome() {
        if (!tourDone() && !modalRef.current && !pendingInvite.get()) openModal({ kind: "tour" });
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
      getChat(scene, isGuest)
        .then(function applySceneChat(rows) {
          if (isCancelled) return;
          const history: IChatLine[] = rows.map((row) => ({ id: chatSeq++, kind: CHAT_TAG[scene], author: row.nickname, text: row.body, isMine: row.is_mine }));
          setChat((lines) => [...history, ...lines.filter((line) => line.kind === "알림").slice(-KEEP_NOTICE_LINES)].slice(-CHAT_KEEP));
        })
        .catch(() => {});
      return function cancelSceneChat() {
        isCancelled = true;
      };
    },
    [scene, isRealtime, isGuest],
  );

  useEffect(
    function focusStageOnMount() {
      focusStage();
    },
    [focusStage],
  );

  return (
    <div className="wrap">
      {isGuest && <GuestBanner onLogin={() => requestLogin(GUEST_BANNER_FEATURE)} />}
      <MobileStatusBar
        level={level}
        levelName={levelInfo.name}
        levelPercent={levelPercent}
        color={me.color}
        peopleText={currentPeopleText}
        unread={unread}
        isGuest={isGuest}
        onLogin={() => requestLogin(GUEST_BANNER_FEATURE)}
        onOpenGrowth={() => openModal({ kind: "npc" })}
        onOpenInbox={() => openModal({ kind: "inbox" })}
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
          <SceneBackdrop
            scene={scene}
            npcBubbleRef={npcBubbleRef}
            hasMetNpc={hasMetNpc}
            weather={weather}
            festive={festive}
            wishBoard={wishes.data.board}
            music={{ state: music.data.music, offset: music.data.offset, onDuration: music.actions.setDuration, onTogglePause: () => togglePlayback(music.actions.togglePause) }}
            cinema={{ state: cinema.data.cinema, offset: cinema.data.offset, onDuration: cinema.actions.setDuration, onTogglePause: () => togglePlayback(cinema.actions.togglePause) }}
          />
          {roomSpot && <RoomShade spot={roomSpot} />}

          {channel.data.peers.map((peer) => (
            <Character key={peer.sid} ref={peerCharacterRef(peer.sid)} name={peer.nickname} level={peer.level} color={peer.color} />
          ))}
          <Character ref={meRef} name={me.nickname} level={level} color={me.color} isMe />

          <div ref={promptRef} className="prompt" hidden>
            <span className="key">{joystick.data.isTouchScreen ? "터치" : "Space"}</span>
            <span ref={promptTextRef} />
          </div>

          <LevelChip love={love} color={me.color} onOpen={() => openModal({ kind: "npc" })} />
          <TopBar peopleText={currentPeopleText} unread={unread} onInbox={() => openModal({ kind: "inbox" })} />
          <HudDock
            open={dock === "map" && scene !== "village" ? null : dock}
            onToggle={(panel) => setDock((openPanel) => (openPanel === panel ? null : panel))}
            quests={quests}
            map={scene === "village" ? <Minimap meDotRef={mapMeRef} peers={channel.data.peers.map((peer) => peer.sid)} peerDotRef={peerDotRef} /> : null}
            weatherText={weather ? `서울 ${weather.label} ${weather.temp}°` : null}
            isMuted={isMuted}
            onToggleSound={toggleSound}
            onFeedback={() => openModal({ kind: "feedback" })}
            onTour={() => openModal({ kind: "tour" })}
            isNotifyOn={isNotifyOn}
            onToggleNotify={toggleNotify}
            mutedCount={mutedPeers.data.mutedCount}
            onUnmuteAll={social.actions.unmuteAll}
          />
          <ChatBox lines={chat} inputRef={chatInputRef} onSend={sendChat} onDone={focusStage} />
          <Hotbar onAct={hotbar} />
        </div>
        <div ref={joystickRef} className="joy" hidden>
          <div ref={knobRef} className="joy-knob" />
        </div>
        {stageFit.data.isCompact && <MobileQuickBar lines={chat} onOpenChat={() => openModal({ kind: "mchat" })} onOpenMenu={() => openModal({ kind: "mmenu" })} />}
        <div ref={fadeRef} className="fade" />
        <div className="rain" aria-hidden="true" />
        {meetup.data.barText && <PromiseBar text={meetup.data.barText} />}
      </div>

      <ConnectionNotice status={channel.data.status} />

      <div className="below">
        <p className="note">사랑방에서는 무작위 닉네임으로만 보여요. 편지와 답장에는 쓴 순간의 닉네임이 남아요.</p>
        {!isGuest && (
          <form action="/auth/signout" method="post">
            <button type="submit" className="btn small">
              나가기
            </button>
          </form>
        )}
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
          hasNewOwnerReply,
        }}
        actions={{
          openModal,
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
          confess: social.actions.confess,
          askPromise: (target, spot) => {
            closeModal();
            void meetup.actions.askPromise({ toSid: target.sid, partner: target.name, spot });
          },
          askOuting: (target, kind: TOutingKind) => {
            closeModal();
            void meetup.actions.askOuting({ toSid: target.sid, partner: target.name, kind });
          },
          inviteMusic: social.actions.inviteMusic,
          mutePeer: (target) => social.actions.mutePeer(target),
          reportPeer: social.actions.reportPeer,
          replyConfess: social.actions.replyConfess,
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
          answerMusic: social.actions.answerMusic,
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
