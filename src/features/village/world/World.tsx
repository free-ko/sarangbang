"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type PointerEvent as ReactPointerEvent, type Ref } from "react";
import type { Me } from "@/features/profile/types";
import { ProfileModal } from "@/features/profile/ProfileModal";
import { NpcModal } from "@/features/npc/NpcModal";
import { LetterModal } from "@/features/letters/LetterModal";
import { BottleModal } from "@/features/letters/BottleModal";
import { BoardModal } from "@/features/letters/BoardModal";
import { InboxModal } from "@/features/letters/InboxModal";
import { FeedbackModal } from "@/features/feedback/FeedbackModal";
import { LevelUpModal } from "@/features/growth/LevelUpModal";
import { levelOf, nextOf } from "@/features/growth/levels";
import { JukeboxModal } from "@/features/jukebox/JukeboxModal";
import { FortuneModal } from "@/features/fortune/FortuneModal";
import type { LuckyPlace } from "@/features/fortune/fortune";
import { TravelModal } from "@/features/travel/TravelModal";
import { ConfessModal } from "@/features/meetup/ConfessModal";
import { ReplyModal } from "@/features/meetup/ReplyModal";
import { GOOD_REPLIES } from "@/features/meetup/lines";
import { useMeetup } from "@/features/meetup/useMeetup";
import { CinemaModal } from "@/features/cinema/CinemaModal";
import { CinemaScreen } from "@/features/cinema/CinemaScreen";
import { cinemaError, cinemaSec, getCinema, mmss, setCinema, type CinemaAction, type CinemaResponse, type CinemaState } from "@/features/cinema/cinema";
import { QUESTS, type QuestProgress } from "@/features/quests/quests";
import { useWeather } from "@/features/weather/weather";
import { EMPTY_MUSIC, getMusic, setMusic, type MusicAction, type MusicResponse, type MusicState } from "@/features/music/music";
import { MusicModal } from "@/features/music/MusicModal";
import { CafeMusicArt } from "@/features/music/CafeMusicArt";
import { OfferModal } from "@/features/meetup/OfferModal";
import { chatError, getChat, muteSid, mutedSids, postChat, replyConfess as replyConfessRpc, reportSid, sendConfess, unmuteAll } from "@/features/chat/chat";
import { usePrivateChannel } from "../realtime/usePrivateChannel";
import { useLobby } from "../realtime/useLobby";
import { notifyIfHidden, notifyStore } from "@/shared/notify";
import { TourModal, tourDone } from "@/features/tour/TourModal";
import { FestiveLayer, festiveMode } from "@/features/festive/FestiveLayer";
import { WishTree } from "@/features/wishes/WishTree";
import { WishModal } from "@/features/wishes/WishModal";
import { getWishes, type WishBoard } from "@/features/wishes/wishes";
import { WeatherLayer } from "@/features/weather/WeatherLayer";
import { isDaytime, SkyBody, timeOfDay } from "@/features/weather/SkyBody";
import { callRpc, type LoveResult } from "@/shared/supabase/rpc";
import { mutedStore, sound } from "@/shared/sound/sound";
import { heartHtml } from "@/shared/ui/icons";
import { toast } from "@/shared/ui/toast";
import { nowMs, perfMs, random } from "@/shared/time";
import {
  arriveMsg,
  arrivePos,
  BUMP_DIST,
  CHAR_SIZE,
  CHAT_TAG,
  COMPACT_WIDTH,
  CONFESS_DIST,
  COUPLE,
  COUPLE_KEEP_OUT,
  HOTKEY_TARGETS,
  peopleText,
  ROOM_KEEP_OUT,
  SPOTS,
  WORLD_H,
  WORLD_W,
  type SceneId,
  type SpotId,
  type ZoneId,
} from "./constants";
import { charDistance } from "./collision";
import { VillageArt, NpcBubble } from "./VillageArt";
import { CafeArt, CinemaArt, StreetArt, SubwayArt } from "./SceneArt";
import { Character } from "./Character";
import { bigHeart, burstHearts, floaty, say } from "./effects";
import { useGameLoop, type Dir, type PromptOverride } from "./useGameLoop";
import { useVillageChannel, type PeerMeta } from "../realtime/useVillageChannel";
import { TopBar } from "../hud/TopBar";
import { LevelChip } from "../hud/LevelCard";
import { Minimap } from "../hud/Minimap";
import { HudDock, type DockPanel } from "../hud/HudDock";
import { MobileChat, MobileMenu } from "../hud/MobileSheets";
import { CharacterSvg } from "@/shared/character/CharacterSvg";
import { ChatBox, type ChatLine } from "../hud/Chat";
import { Hotbar, type HotbarKey } from "../hud/Hotbar";

type ModalKind =
  | { kind: "npc" }
  | { kind: "profile" }
  | { kind: "letter" }
  | { kind: "bottle" }
  | { kind: "board" }
  | { kind: "boardLetter"; letterId: string }
  | { kind: "inbox" }
  | { kind: "feedback" }
  | { kind: "levelUp"; level: number }
  | { kind: "jukebox" }
  | { kind: "fortune" }
  | { kind: "travel" }
  | { kind: "confess"; sid: string; name: string }
  | { kind: "reply"; sid: string; name: string; line: string }
  | { kind: "cinema" }
  | { kind: "music" }
  | { kind: "wish" }
  | { kind: "tour" }
  | { kind: "mmenu" }
  | { kind: "mchat" }
  | { kind: "musicOffer"; sid: string; name: string; until: number }
  | null;

const KEYMAP: Record<string, Dir> = {
  ArrowLeft: "left",
  ArrowRight: "right",
  ArrowUp: "up",
  ArrowDown: "down",
  a: "left",
  d: "right",
  w: "up",
  s: "down",
  A: "left",
  D: "right",
  W: "up",
  S: "down",
};

/** 단축키로 바로 여는 창 (마을이 아닌 장면에서는 걸어가지 않고 바로 열어요) */
const HOTKEY_ZONE: Record<string, ZoneId> = { "1": "mail", "2": "beach", "3": "board", "5": "song", "6": "fortune" };
const LUCKY_KEY: Record<LuckyPlace, HotbarKey> = { mail: "1", beach: "2", board: "3", song: "5" };

/** 같은 사람에게 다시 신청할 수 있는 간격 (D-17) */
const CONFESS_GAP_MS = 30_000;
/** 서버만 보내는 채널(srv:<장면>)로 받는 방송. 보낸 사람 이름을 서버가 붙여서 사칭할 수 없어요 */
const SRV_EVENTS = ["chat", "confess", "confess_reply"] as const;
const noopSubscribe = () => () => {};
/** 같은 사람과 다시 부딪힘 효과를 낼 수 있는 간격 (R-19) */
const BUMP_GAP_MS = 1500;

/** 휴대폰에서 한 화면에 보이는 마을 너비(px). 작을수록 크게 확대돼요 */
const MOBILE_VIEW_W = 560;

const NPC_MET_KEY = "sarangbang:npcMet";

// 사랑방 주인을 만났는지는 이 브라우저에만 기억해요. 저장소를 못 쓰면 말풍선이 다시 보일 뿐이에요.
const npcMetListeners = new Set<() => void>();
const npcMetStore = {
  subscribe(l: () => void) {
    npcMetListeners.add(l);
    return () => npcMetListeners.delete(l);
  },
  get() {
    try {
      return window.localStorage.getItem(NPC_MET_KEY) === "1";
    } catch {
      return false;
    }
  },
  set() {
    try {
      window.localStorage.setItem(NPC_MET_KEY, "1");
    } catch {
      // 무시해요
    }
    npcMetListeners.forEach((l) => l());
  },
};

let chatSeq = 0;
/** 화면에 들고 있는 채팅 줄 수 (서버는 장면별 최근 50줄을 24시간 보관해요) */
const CHAT_KEEP = 60;
const EMPTY_CINEMA: CinemaState = { video_id: null, started_at: null, paused_at: null };

type Props = {
  me: Me;
  /** 개발 미리보기(/dev)에서는 실시간 채널에 들어가지 않아요 */
  realtime?: boolean;
};

export function World({ me, realtime = true }: Props) {
  const stageRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const meRef = useRef<HTMLDivElement>(null);
  const promptRef = useRef<HTMLDivElement>(null);
  const promptTextRef = useRef<HTMLSpanElement>(null);
  const mapMeRef = useRef<HTMLSpanElement>(null);
  const fadeRef = useRef<HTMLDivElement>(null);
  const npcBubbleRef = useRef<HTMLDivElement>(null);
  const chatInputRef = useRef<HTMLInputElement>(null);
  const mChatInputRef = useRef<HTMLInputElement>(null);

  const [modal, setModal] = useState<ModalKind>(null);
  const modalRef = useRef<ModalKind>(null);
  useEffect(() => {
    modalRef.current = modal;
  }, [modal]);

  const [scene, setScene] = useState<SceneId>("village");
  const sceneRef = useRef<SceneId>("village");
  const transitRef = useRef(false);
  const [lonely, setLonely] = useState(false);

  const [compact, setCompact] = useState(false);
  /** 오른쪽 메뉴에서 펼친 칸 */
  const [dock, setDock] = useState<DockPanel | null>(null);
  /** 휴대폰 카메라: 좁은 화면이면 게임 루프가 내 캐릭터를 따라 마을을 옮겨 그려요 */
  const cam = useRef({ compact: false, w: 0, h: 0 });
  const weather = useWeather();
  const [chat, setChat] = useState<ChatLine[]>(() => [{ id: chatSeq++, kind: "알림", text: `${me.nickname}님이 사랑방에 들어왔어요` }]);
  const muted = useSyncExternalStore(mutedStore.subscribe, mutedStore.get, () => false);
  const [love, setLove] = useState(me.love);
  const [quests, setQuests] = useState<QuestProgress>(me.quests ?? {});
  const [unread, setUnread] = useState(me.unread_count ?? 0);
  const [cine, setCine] = useState<CinemaState>(EMPTY_CINEMA);
  const [cineOffset, setCineOffset] = useState(0);
  const [cineDuration, setCineDuration] = useState(0);
  const [music, setMusicState] = useState<MusicState>(EMPTY_MUSIC);
  const [musicOffset, setMusicOffset] = useState(0);
  const [musicDuration, setMusicDuration] = useState(0);
  const musicRef = useRef(music);
  useEffect(() => {
    musicRef.current = music;
  }, [music]);
  const [wishBoard, setWishBoard] = useState<WishBoard>({ wishes: [], total: 0, today_mine: 0 });
  /** 음악 같이 듣기 신청을 보낸 상대 · 시각 (30초에 한 번) */
  const lastMusicInvite = useRef(new Map<string, number>());
  const level = levelOf(love).lv;
  const levelPct = (() => {
    const l = levelOf(love);
    const n = nextOf(l);
    return n ? Math.max(0, Math.min(100, ((love - l.need) / (n.need - l.need)) * 100)) : 100;
  })();
  /** 창이 열려 있는 동안 레벨이 오르면, 창을 닫은 뒤 레벨업 창을 띄워요 (US-07) */
  const pendingLevel = useRef<number | null>(null);
  const peerEls = useRef(new Map<string, HTMLDivElement>());
  const peerDots = useRef(new Map<string, HTMLSpanElement>());
  const nearPeer = useRef<{ sid: string; name: string; x: number; y: number; level: number } | null>(null);
  const lastBump = useRef(new Map<string, number>());
  const lastDots = useRef(0);

  // 채널 · 카페 약속은 서로를 불러요. 렌더 순서 때문에 채널은 ref로 꺼내 써요
  const channelRef = useRef<ReturnType<typeof useVillageChannel> | null>(null);
  const peersRef = useRef<PeerMeta[]>([]);

  const addChat = useCallback((kind: string, text: string) => {
    setChat((lines) => [...lines, { id: chatSeq++, kind, text }].slice(-CHAT_KEEP));
  }, []);

  const headOf = (lv: number) => CHAR_SIZE[lv] ?? 52;
  const elOf = (sid: string) => (sid === channelRef.current?.mySid() ? meRef.current : (peerEls.current.get(sid) ?? null));
  const posOf = (sid: string) => {
    if (sid === channelRef.current?.mySid()) return engine.player.current;
    const st = channelRef.current?.states.current.get(sid);
    return st?.known ? st : null;
  };
  const nameOf = (sid: string) => (sid === channelRef.current?.mySid() ? me.nickname : (peersRef.current.find((p) => p.sid === sid)?.nickname ?? null));

  const meetup = useMeetup({
    mySid: () => channelRef.current?.mySid() ?? "",
    scene: () => sceneRef.current,
    me: () => engine.player.current,
    peerName: (sid) => nameOf(sid),
    peerPos: (sid) => {
      const st = channelRef.current?.states.current.get(sid);
      return st?.known ? { x: st.x, y: st.y, face: st.face } : null;
    },
    sendScene: (event, payload) => channelRef.current?.send(event, payload),
    goScene: (s) => goScene(s),
    teleport: (x, y, face) => {
      engine.teleport(x, y, face);
      channelRef.current?.resync();
    },
    sayMe: (text, ms) => say(meRef.current, text, ms),
    sayPeer: (sid, text, ms) => say(peerEls.current.get(sid) ?? null, text, ms),
    bigHeart: (x, y) => worldRef.current && bigHeart(worldRef.current, x, y),
    burst: (x, y) => worldRef.current && burstHearts(worldRef.current, x, y),
    floatyMe: (html, cls) => {
      const p = engine.player.current;
      if (worldRef.current) floaty(worldRef.current, p.x, p.y - headOf(level) - 20, html, cls);
    },
    addChat,
    applyLove: (r, why) => applyLove(r, why),
    openCinema: () => setModal({ kind: "cinema" }),
    setLonely,
  });
  const meetupRef = useRef(meetup);

  const channel = useVillageChannel({
    scene,
    enabled: realtime,
    me: { nickname: me.nickname, color: me.color, level, seat: meetup.seat, with: meetup.partnerSid },
    onEmote: (sid) => {
      if (mutedRef.current.has(sid)) return;
      const st = channelRef.current?.states.current.get(sid);
      say(peerEls.current.get(sid) ?? null, "♥", 2000);
      if (st && worldRef.current) burstHearts(worldRef.current, st.x, st.y - 52);
    },
    onLevel: (sid, lv) => say(peerEls.current.get(sid) ?? null, `Lv.${lv} 됐어요!`, 3000),
    onEvent: (ev, p) => onSceneEvent(ev, p),
  });
  useEffect(() => {
    channelRef.current = channel;
    peersRef.current = channel.peers;
    meetupRef.current = meetup;
  });

  // 서버에서는 말풍선을 그리지 않고, 브라우저에서 저장값을 읽어요
  const npcMet = useSyncExternalStore(npcMetStore.subscribe, npcMetStore.get, () => true);
  const notifyOn = useSyncExternalStore(notifyStore.subscribe, notifyStore.get, () => false);
  const festive = useSyncExternalStore(noopSubscribe, () => festiveMode(), () => "none" as const);
  /** 하늘 색 시간대 (번화가 하늘). 1분마다 다시 확인해요 */
  const [dayPhase, setDayPhase] = useState<"day" | "dusk" | "night">("dusk");
  useEffect(() => {
    const tick = () => setDayPhase(timeOfDay());
    const first = window.setTimeout(tick, 0);
    const id = window.setInterval(tick, 60_000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(id);
    };
  }, []);

  // ── 안 보기: 지금 장면에 있는 사람 중 내가 안 보기 한 sid ──
  const [mutedPeers, setMutedPeers] = useState<Set<string>>(() => new Set());
  const [mutedCount, setMutedCount] = useState(0);
  const mutedRef = useRef(mutedPeers);
  useEffect(() => {
    mutedRef.current = mutedPeers;
  }, [mutedPeers]);
  const peerKey = channel.peers
    .map((p) => p.sid)
    .sort()
    .join(",");
  useEffect(() => {
    if (!realtime) return;
    mutedSids(peerKey ? peerKey.split(",") : [])
      .then((r) => {
        setMutedPeers(new Set(r.sids));
        setMutedCount(r.count);
      })
      .catch(() => {});
  }, [peerKey, realtime]);

  // ── 서버가 보내는 채팅 · 고백 · 대답 ──
  const mySid = channel.mySid();
  usePrivateChannel(realtime && mySid ? `srv:${scene}` : null, mySid, SRV_EVENTS, { onMessage: (ev, p) => onServerEvent(ev, p) });
  /** 장면별 접속 인원 (이동 메뉴) */
  const lobby = useLobby(realtime, mySid, scene);

  // 처음 온 사람에게는 둘러보기 안내, 오늘 첫 접속이면 출석 보상을 알려요
  useEffect(() => {
    const id = window.setTimeout(() => {
      if (!tourDone() && !modalRef.current) setModal({ kind: "tour" });
      const a = me.attendance;
      if (a) {
        const msg = a.streak > 1 ? `출석 +${a.gained} 사랑 · ${a.streak}일 연속 방문이에요!` : `출석 +${a.gained} 사랑 · 오늘도 와 줘서 고마워요`;
        toast(msg);
        addChat("알림", msg);
        const p = engine.player.current;
        if (worldRef.current) floaty(worldRef.current, p.x, p.y - 70, `+${a.gained} 출석`);
      }
    }, 900);
    return () => window.clearTimeout(id);
    // 처음 한 번만
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const engine = useGameLoop({
    sceneRef,
    level,
    meRef,
    promptRef,
    promptTextRef,
    mapMeRef,
    isFree: () => modalRef.current === null && !transitRef.current && !meetupRef.current.blocking(),
    onZoneChange: () => {},
    onArrive: (z) => openZone(z.id),
    onTick: (dt, player, dir) => {
      // 사랑방 주인 근처(170px 안)에 오면 말풍선을 보여 줘요. 창이 열려 있으면 숨겨요
      const bubble = npcBubbleRef.current;
      if (bubble) bubble.classList.toggle("near", modalRef.current === null && Math.hypot(player.x - 494, player.y - 290) < 170);
      const c = cam.current;
      if (c.compact && worldRef.current && c.w) {
        // 가로로는 MOBILE_VIEW_W만큼 보이고, 세로가 더 길면 마을이 화면 아래까지 꽉 차도록 더 확대해요
        const s = Math.max(c.w / MOBILE_VIEW_W, c.h / WORLD_H);
        const clamp = (v: number, min: number) => Math.min(0, Math.max(min, v));
        const tx = clamp(c.w / 2 - player.x * s, c.w - WORLD_W * s);
        const ty = clamp(c.h / 2 - (player.y - 40) * s, c.h - WORLD_H * s);
        worldRef.current.style.transform = `translate(${tx}px,${ty}px) scale(${s})`;
      }
      const ch = channelRef.current;
      if (!ch) return;
      ch.tick(dt, player, dir);
      meetupRef.current.tick();
      const mySid = ch.mySid();
      const partner = meetupRef.current.partnerSid;
      const t = perfMs();
      const showDots = sceneRef.current === "village";
      const dotsDue = t - lastDots.current > 3000;
      if (dotsDue) lastDots.current = t;
      let near: typeof nearPeer.current = null;
      let nearD = CONFESS_DIST;
      for (const p of peersRef.current) {
        const st = ch.states.current.get(p.sid);
        const el = peerEls.current.get(p.sid);
        if (!st || !el) continue;
        el.hidden = !st.known;
        el.style.transform = `translate(${st.x}px,${st.y}px)`;
        el.style.zIndex = String(Math.round(st.y));
        el.classList.toggle("walking", !!(st.dx || st.dy));
        el.querySelector(".flip")?.classList.toggle("left", st.face === "left");
        el.classList.toggle("muted", mutedRef.current.has(p.sid));
        const dot = peerDots.current.get(p.sid);
        if (dot) {
          dot.hidden = !showDots || !st.known;
          dot.style.left = `${(st.x / WORLD_W) * 100}%`;
          dot.style.top = `${(st.y / WORLD_H) * 100}%`;
        }
        // 둘만의 자리에 앉은 두 사람 위로는 "…" 말풍선만 보여요 (R-29)
        const inRoomTogether = p.seat && p.seat in SPOTS && p.with !== mySid;
        if (inRoomTogether && dotsDue) say(el, "…", 2600);
        if (!st.known || p.sid === partner || p.with === mySid || p.seat) continue;
        const d = charDistance(st, player.x, player.y);
        if (d < nearD) {
          nearD = d;
          near = { sid: p.sid, name: p.nickname, x: st.x, y: st.y, level: p.level };
        }
      }
      nearPeer.current = near;
    },
    blockAt: (nx, ny, x, y) => {
      const ch = channelRef.current;
      if (!ch) return false;
      const mySid = ch.mySid();
      const partner = meetupRef.current.partnerSid;
      for (const p of peersRef.current) {
        const st = ch.states.current.get(p.sid);
        // 다른 사람의 둘만의 자리 · 커플석 근처에는 들어갈 수 없어요 (R-29, US-29)
        if (p.seat && p.with !== mySid) {
          const c = p.seat === "couple" ? { x: COUPLE.x, y: COUPLE.y, r: COUPLE_KEEP_OUT } : p.seat in SPOTS ? { ...SPOTS[p.seat as SpotId], r: ROOM_KEEP_OUT } : null;
          if (c && Math.hypot(nx - c.x, ny - c.y) < c.r && Math.hypot(nx - c.x, ny - c.y) < Math.hypot(x - c.x, y - c.y)) return true;
        }
        if (!st?.known || p.sid === partner || p.with === mySid) continue;
        const d = charDistance(st, nx, ny);
        if (d < BUMP_DIST && d < charDistance(st, x, y)) {
          bump(p.sid, st);
          return true;
        }
      }
      return false;
    },
    follow: () => meetupRef.current.followTarget(),
    onFollowBreak: () => meetupRef.current.followBreak(),
    promptOverride: (): PromptOverride | null => {
      const n = nearPeer.current;
      return n ? { text: `${n.name}에게 고백하기`, x: n.x, y: n.y - headOf(n.level) * 1.13 - 52 } : null;
    },
  });

  const focusStage = useCallback(() => stageRef.current?.focus({ preventScroll: true }), []);

  // 마을 크기 맞춤: 화면 너비 ÷ 1280 비율로 줄여 그려요. 좁으면 HUD를 마을 아래로 옮겨요.
  useEffect(() => {
    const stage = stageRef.current;
    const world = worldRef.current;
    if (!stage || !world) return;
    const fit = () => {
      const w = stage.clientWidth;
      const isCompact = w < COMPACT_WIDTH;
      cam.current = { compact: isCompact, w, h: stage.clientHeight };
      // 넓은 화면은 마을 전체를 한 번에 보여 주고, 좁은 화면은 게임 루프가 카메라로 옮겨 그려요
      if (!isCompact) world.style.transform = `scale(${w / WORLD_W})`;
      setCompact(isCompact);
    };
    const ro = new ResizeObserver(fit);
    ro.observe(stage);
    fit();
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    document.body.classList.toggle("compact", compact);
    return () => document.body.classList.remove("compact");
  }, [compact]);

  useEffect(() => {
    focusStage();
  }, [focusStage]);

  /** 서버의 영화관 상태로 맞춰요. announce면 바뀐 내용을 알림으로 알려요 */
  const cineRef = useRef(cine);
  useEffect(() => {
    cineRef.current = cine;
  }, [cine]);
  const syncCinemaRef = useRef<(announce: boolean) => Promise<void>>(async () => {});

  // 장면에 들어오면 그 장면의 최근 채팅(24시간)을 불러와요. 지금 보던 알림 줄은 뒤에 이어 붙여요
  useEffect(() => {
    if (!realtime) return;
    let cancelled = false;
    getChat(scene)
      .then((rows) => {
        if (cancelled) return;
        const tag = CHAT_TAG[scene];
        const history = rows.map((r) => ({ id: chatSeq++, kind: tag, text: `${r.nickname}: ${r.body}` }));
        setChat((prev) => [...history, ...prev.filter((l) => l.kind === "알림").slice(-2)].slice(-CHAT_KEEP));
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [scene, realtime]);

  // 번화가에 들어오면 소원 트리에 걸린 소원을 불러오고, 30초마다 다시 확인해요
  const loadWishesRef = useRef<() => Promise<void>>(async () => {});
  useEffect(() => {
    loadWishesRef.current = async () => {
      try {
        const b = await getWishes();
        if (sceneRef.current === "street") setWishBoard(b);
      } catch {
        // 다음 확인 때 다시 불러와요
      }
    };
  });
  useEffect(() => {
    if (scene !== "street") return;
    if (!realtime) {
      // 개발 미리보기: ?wishes=60 처럼 가짜 소원으로 트리 모양을 확인해요
      const n = process.env.NODE_ENV === "development" ? Number(new URLSearchParams(window.location.search).get("wishes") ?? 0) : 0;
      const colors = ["#E8607A", "#6C8FD9", "#7DBB6A", "#F2B640", "#A77BD9"];
      const wishes = Array.from({ length: n }, (_, i) => ({ id: `dev-${i}`, body: `연습 소원 ${i + 1}번이에요`, author_nickname: "설레는 펭귄", color: colors[i % 5], is_mine: i % 7 === 0, reported: false }));
      void Promise.resolve().then(() => setWishBoard({ wishes, total: n, today_mine: 0 }));
      return;
    }
    void loadWishesRef.current();
    const id = window.setInterval(() => void loadWishesRef.current(), 30_000);
    return () => window.clearInterval(id);
  }, [scene, realtime]);

  // 카페에 들어오면 지금 나오는 곡부터 맞추고, 20초마다 다시 확인해요
  const syncMusicRef = useRef<(announce: boolean) => Promise<void>>(async () => {});
  useEffect(() => {
    if (scene !== "cafe" || !realtime) return;
    void syncMusicRef.current(false);
    const id = window.setInterval(() => void syncMusicRef.current(true), 20_000);
    return () => window.clearInterval(id);
  }, [scene, realtime]);

  // 영화관에 들어오면 지금 상영 상태부터 맞추고(나중에 들어온 사람도 지금 위치부터 봐요),
  // 운영자가 상영을 멈춘 것도 알 수 있게 20초마다 다시 확인해요
  useEffect(() => {
    if (scene !== "cinema" || !realtime) return;
    void syncCinemaRef.current(false);
    const id = window.setInterval(() => void syncCinemaRef.current(true), 20_000);
    return () => window.clearInterval(id);
  }, [scene, realtime]);

  const closeModal = () => {
    const lv = pendingLevel.current;
    pendingLevel.current = null;
    setModal(lv ? { kind: "levelUp", level: lv } : null);
    if (!lv) focusStage();
  };

  const channelSendLevel = useRef(channel.sendLevel);
  useEffect(() => {
    channelSendLevel.current = channel.sendLevel;
  });

  /** 사랑 · 퀘스트 · 새 답장 수를 서버 값으로 맞춰요 */
  const refreshMe = async () => {
    try {
      const fresh = await callRpc<Me | null>("get_me");
      if (!fresh) return;
      setLove(fresh.love);
      setQuests(fresh.quests ?? {});
      setUnread(fresh.unread_count ?? 0);
    } catch {
      // 다음 행동 때 다시 맞춰요
    }
  };

  // 접속해 있는 동안 내 편지에 답장이 오면 알려 줘요 (US-05).
  // replies 테이블은 RLS로 막혀 있어서 DB 변경을 직접 구독하지 않고, 20초마다 get_me로 확인해요.
  const unreadRef = useRef(unread);
  useEffect(() => {
    unreadRef.current = unread;
  }, [unread]);
  useEffect(() => {
    if (!realtime) return;
    const id = window.setInterval(async () => {
      try {
        const fresh = await callRpc<Me | null>("get_me");
        const n = fresh?.unread_count ?? 0;
        if (n > unreadRef.current) {
          const msg = fresh?.latest_reply_from ? `${fresh.latest_reply_from}님이 내 편지에 답장했어요` : "내 편지에 새 답장이 왔어요";
          toast(msg);
          // 다른 탭을 보고 있으면 브라우저 알림으로도 알려요 (도움말에서 켜요)
          notifyIfHidden("사랑방", msg);
        }
        if (fresh) {
          setUnread(n);
          setLove(fresh.love);
          setQuests(fresh.quests ?? {});
        }
      } catch {
        // 다음 확인 때 다시 시도해요
      }
    }, 20000);
    return () => window.clearInterval(id);
  }, [realtime]);

  /** 편지 · 답장 · 공감 · 약속으로 사랑을 먹었을 때 효과를 보여 줘요 */
  function applyLove(r: LoveResult, why: string) {
    const quest = r.quest_done ? QUESTS.find((q) => q.id === r.quest_done) : undefined;
    const base = r.love_gained - (quest?.bonus ?? 0);
    const p = engine.player.current;
    const head = headOf(levelOf(r.love_total).lv);
    const world = worldRef.current;
    if (base > 0) {
      addChat("알림", `${why} 사랑 ${base}개를 먹었어요`);
      if (world) {
        floaty(world, p.x + 30, p.y - head - 20, `+${base} 사랑`);
        burstHearts(world, p.x, p.y - head);
      }
    }
    if (quest) {
      window.setTimeout(() => {
        toast(`퀘스트를 깼어요: ${quest.label}`);
        addChat("알림", `퀘스트 보너스로 사랑 ${quest.bonus}개를 먹었어요`);
        if (world) floaty(world, p.x - 30, p.y - head - 20, `+${quest.bonus} ${heartHtml(16)}`);
      }, 1100);
    }
    setLove(r.love_total);
    if (r.leveled_up) {
      pendingLevel.current = r.level;
      channelSendLevel.current(r.level);
      if (!modalRef.current) {
        pendingLevel.current = null;
        setModal({ kind: "levelUp", level: r.level });
      }
    }
    void refreshMe();
  }

  const recordQuest = (id: "song" | "fortune") => {
    if ((quests[id] ?? 0) >= 1) return;
    callRpc<LoveResult>("record_quest", { p_quest_id: id })
      .then((r) => applyLove(r, ""))
      .catch(() => {});
  };

  // ── 장면 이동 (T16 · T22) ──
  function goScene(next: SceneId) {
    const prev = sceneRef.current;
    if (transitRef.current || prev === next) return;
    meetupRef.current.beforeScene(next, prev);
    transitRef.current = true;
    engine.cancelAuto();
    engine.clearKeys();
    sound("door");
    fadeRef.current?.classList.add("on");
    window.setTimeout(() => {
      sceneRef.current = next;
      const [x, y] = arrivePos(next, prev);
      engine.teleport(x, y, "right");
      setScene(next);
      fadeRef.current?.classList.remove("on");
      transitRef.current = false;
      const msg = meetupRef.current.isMovieDate() && next === "cinema" ? `${meetupRef.current.outingWith}님과 영화관에 왔어요` : arriveMsg(next, prev);
      toast(msg);
      addChat("알림", msg);
      meetupRef.current.afterScene(next);
      focusStage();
    }, 450);
  }

  // ── 고백 (T17) ──
  function showConfess(fromSid: string, toSid: string, line: string, fromNick?: string, toNick?: string) {
    const a = posOf(fromSid);
    const b = posOf(toSid);
    say(elOf(fromSid), line, 3500);
    sound("chime");
    const world = worldRef.current;
    if (world && a) {
      const mx = b ? (a.x + b.x) / 2 : a.x;
      const my = Math.min(a.y, b?.y ?? a.y) - headOf(level);
      bigHeart(world, mx, my - 30);
      floaty(world, mx, my - 60, "띠롱♪");
      burstHearts(world, a.x, a.y - headOf(level));
    }
    addChat(CHAT_TAG[sceneRef.current], `${fromNick ?? nameOf(fromSid) ?? "누군가"} → ${toNick ?? nameOf(toSid) ?? "누군가"}: ${line}`);
  }

  /** 고백은 서버가 이름을 붙여 보내요. 30초 제한도 서버가 확인해요 */
  function confess(sid: string, line: string) {
    const ch = channelRef.current;
    if (!ch) return;
    const text = line.slice(0, 30);
    closeModal();
    if (!realtime) return showConfess(ch.mySid(), sid, text);
    sendConfess(sceneRef.current, ch.mySid(), sid, text)
      .then(() => showConfess(ch.mySid(), sid, text, me.nickname))
      .catch((e) => toast(chatError(e) ?? "잠시 뒤에 다시 해 주세요"));
  }

  function replyConfess(toSid: string, reply: string) {
    const ch = channelRef.current;
    closeModal();
    if (!ch) return;
    if (realtime) replyConfessRpc(sceneRef.current, ch.mySid(), toSid, reply).catch(() => {});
    say(meRef.current, reply, 3500);
    const p = engine.player.current;
    if (GOOD_REPLIES.has(reply) && worldRef.current) burstHearts(worldRef.current, p.x, p.y - headOf(level));
    addChat(CHAT_TAG[sceneRef.current], `${me.nickname}: ${reply}`);
  }

  function bump(sid: string, st: { x: number; y: number }) {
    const now = perfMs();
    if (now - (lastBump.current.get(sid) ?? 0) < BUMP_GAP_MS) return;
    lastBump.current.set(sid, now);
    const p = engine.player.current;
    if (worldRef.current) floaty(worldRef.current, (p.x + st.x) / 2, Math.min(p.y, st.y) - headOf(level) - 10, "쿵!", "bump");
    sound("bump");
  }

  // ── 영화관 (T23) ──
  function onCinemaChanged(res: CinemaResponse, action: CinemaAction | "remote") {
    setCineOffset(res.server_now - nowMs());
    const next = { video_id: res.video_id, started_at: res.started_at, paused_at: res.paused_at };
    setCine(next);
    if (action !== "remote") channelRef.current?.send("cinema_sync", {});
    announceCinema(action === "remote" ? null : action, next);
  }

  function announceCinema(action: CinemaAction | null, next: CinemaState, prev?: CinemaState) {
    const a =
      action ??
      (next.video_id !== prev?.video_id
        ? "play_new"
        : next.paused_at !== null && prev?.paused_at === null
          ? "pause"
          : next.paused_at === null && prev?.paused_at !== null
            ? "resume"
            : cinemaSec(next, cineOffset) < 2
              ? "restart"
              : "seek");
    if (!next.video_id) return toast("상영이 끝났어요");
    if (a === "play_new") {
      sound("chime");
      toast("상영을 시작했어요. 영화관에 있는 모두가 같은 장면을 봐요");
      addChat("알림", "영화관에서 새 영상을 상영해요");
    } else if (a === "pause") toast("일시정지했어요. 모두의 화면이 같이 멈춰요");
    else if (a === "resume") toast("다시 재생해요. 모두의 화면이 같이 움직여요");
    else if (a === "seek") toast(`${mmss(cinemaSec(next, cineOffset))}로 옮겼어요. 모두의 화면이 같이 움직여요`);
    else toast("처음부터 다시 봐요");
  }

  async function syncCinema(announce: boolean) {
    try {
      const r = await getCinema();
      if (sceneRef.current !== "cinema") return;
      const next = { video_id: r.video_id, started_at: r.started_at, paused_at: r.paused_at };
      const prev = cineRef.current;
      const changed = prev.video_id !== next.video_id || prev.started_at !== next.started_at || prev.paused_at !== next.paused_at;
      setCineOffset(r.server_now - nowMs());
      setCine(next);
      if (announce && changed) announceCinema(null, next, prev);
    } catch {
      // 다음 확인 때 다시 맞춰요
    }
  }
  useEffect(() => {
    syncCinemaRef.current = syncCinema;
  });

  // ── 카페 음악 ──
  async function syncMusic(announce: boolean) {
    try {
      const r = await getMusic();
      if (sceneRef.current !== "cafe") return;
      applyMusic(r, announce ? null : "quiet");
    } catch {
      // 다음 확인 때 다시 맞춰요
    }
  }
  useEffect(() => {
    syncMusicRef.current = syncMusic;
  });

  /** action이 null이면 바뀐 내용을 보고 알림을 정해요. quiet면 알리지 않아요 */
  function applyMusic(r: MusicResponse, action: MusicAction | null | "quiet") {
    const prev = musicRef.current;
    const next: MusicState = { video_id: r.video_id, title: r.title, started_at: r.started_at, paused_at: r.paused_at };
    setMusicOffset(r.server_now - nowMs());
    setMusicState(next);
    if (next.video_id !== prev.video_id) setMusicDuration(0);
    if (action === "quiet") return;
    const changed = prev.video_id !== next.video_id || prev.started_at !== next.started_at || prev.paused_at !== next.paused_at;
    if (!changed) return;
    const a: MusicAction =
      action ??
      (next.video_id !== prev.video_id ? "play_new" : next.paused_at !== null && prev.paused_at === null ? "pause" : next.paused_at === null && prev.paused_at !== null ? "resume" : "seek");
    if (!next.video_id) return;
    if (a === "play_new") {
      sound("chime");
      toast(`카페에 새 곡이 나와요: ${next.title ?? "유튜브 곡"}`);
      addChat("카페", `지금 나오는 곡: ${next.title ?? "유튜브 곡"}`);
    } else if (a === "pause") toast("음악을 멈췄어요. 카페에 있는 모두의 음악이 같이 멈춰요");
    else if (a === "resume") toast("음악을 다시 틀었어요");
    else toast("음악 위치를 옮겼어요. 모두 같이 들어요");
  }

  function onMusicChanged(res: MusicResponse, action: MusicAction) {
    applyMusic(res, action);
    channelRef.current?.send("music_sync", {});
  }

  /** 스크린 위 버튼으로 일시정지 · 다시 재생. 카페에 있는 모두에게 같이 적용돼요 */
  async function toggleMusicPause() {
    try {
      const action = musicRef.current.paused_at === null ? "pause" : "resume";
      onMusicChanged(await setMusic(action), action);
    } catch (e) {
      toast(cinemaError(e));
    }
  }

  async function toggleCinemaPause() {
    try {
      const action = cineRef.current.paused_at === null ? "pause" : "resume";
      onCinemaChanged(await setCinema(action), action);
    } catch (e) {
      toast(cinemaError(e));
    }
  }

  /** 카페 음악 코너로 가서 창을 열어요 */
  function goMusicCorner() {
    const walk = () => engine.walkTo("cafeMusic", 164, 432);
    if (sceneRef.current === "cafe") return walk();
    goScene("cafe");
    window.setTimeout(walk, 700);
  }

  function inviteMusic(sid: string, name: string) {
    closeModal();
    const last = lastMusicInvite.current.get(sid) ?? 0;
    if (nowMs() - last < CONFESS_GAP_MS) return toast("조금 있다가 다시 해 주세요");
    lastMusicInvite.current.set(sid, nowMs());
    channelRef.current?.send("music_invite", { from: channelRef.current.mySid(), to: sid });
    say(meRef.current, "카페에서 음악 같이 들을래요?", 2500);
    addChat(CHAT_TAG[sceneRef.current], `${me.nickname} → ${name}: 카페에서 음악 같이 들을래요?`);
  }

  function answerMusic(sid: string, name: string, accept: boolean) {
    closeModal();
    channelRef.current?.send("music_answer", { from: channelRef.current.mySid(), to: sid, accept });
    if (accept) {
      say(meRef.current, "좋아요! 같이 들어요 ♪", 2500);
      toast(`${name}님과 카페 음악 코너로 가요`);
      goMusicCorner();
    } else say(meRef.current, "다음에 같이 들어요!", 2500);
  }

  function cinemaReact(text: string, fromSid?: string) {
    const world = worldRef.current;
    if (fromSid) say(peerEls.current.get(fromSid) ?? null, text, 2000);
    else {
      say(meRef.current, text, 2000);
      channelRef.current?.send("cinema_react", { sid: channelRef.current.mySid(), text });
    }
    if (world) floaty(world, 560 + random() * 100, 300, text.startsWith("♥") ? heartHtml(30) : text.replace(/[<>&]/g, ""), text.startsWith("♥") ? "h" : "");
  }

  /** srv:<장면> 채널: 서버가 이름을 붙여 보낸 채팅 · 고백 · 대답 */
  function onServerEvent(ev: string, p: Record<string, unknown>) {
    const mySid = channelRef.current?.mySid();
    const str = (v: unknown) => (typeof v === "string" ? v : "");
    if (ev === "chat") {
      const sid = str(p.sid);
      if (!sid || sid === mySid || mutedRef.current.has(sid)) return;
      const text = str(p.text).slice(0, 40);
      addChat(CHAT_TAG[sceneRef.current], `${str(p.nickname)}: ${text}`);
      say(peerEls.current.get(sid) ?? null, text, 3500);
    } else if (ev === "confess") {
      const from = str(p.from);
      const to = str(p.to);
      if (!from || from === mySid || mutedRef.current.has(from)) return;
      const line = str(p.line).slice(0, 30);
      showConfess(from, to, line, str(p.from_nick), str(p.to_nick));
      if (to === mySid) {
        const name = str(p.from_nick) || "누군가";
        if (modalRef.current) toast(`${name}님이 고백했어요: ${line}`);
        else setModal({ kind: "reply", sid: from, name, line });
      }
    } else if (ev === "confess_reply") {
      const from = str(p.from);
      if (!from || from === mySid || mutedRef.current.has(from)) return;
      const reply = str(p.reply).slice(0, 20);
      say(peerEls.current.get(from) ?? null, reply, 3500);
      const st = posOf(from);
      if (GOOD_REPLIES.has(reply) && st && worldRef.current) burstHearts(worldRef.current, st.x, st.y - 52);
      addChat(CHAT_TAG[sceneRef.current], `${str(p.from_nick) || "누군가"}: ${reply}`);
    }
  }

  // ── 안 보기 · 신고 ──
  function mutePeer(sid: string, name: string, reported = false) {
    closeModal();
    const done = (count: number) => {
      setMutedPeers((prev) => new Set(prev).add(sid));
      setMutedCount(count);
      toast(reported ? `신고했어요. 운영자가 확인해요. ${name}님은 안 보기도 했어요` : `${name}님을 안 보기 했어요. 도움말에서 다시 볼 수 있어요`);
    };
    if (!realtime) return done(mutedCount + 1);
    muteSid(sid)
      .then((r) => done(r.count))
      .catch((e) => toast(chatError(e) ?? "잠시 뒤에 다시 해 주세요"));
  }

  function onSceneEvent(ev: string, p: Record<string, unknown>) {
    const mySid = channelRef.current?.mySid();
    // 채팅 · 고백 · 대답은 onServerEvent에서 받아요
    if (ev === "cinema_sync") {
      // 방송은 "바뀌었어요"라는 신호로만 쓰고, 실제 상태는 서버(get_cinema)에서 다시 받아요
      void syncCinema(true);
    } else if (ev === "wish_hung") {
      void loadWishesRef.current();
      const name = typeof p.from === "string" ? nameOf(p.from) : null;
      if (name) toast(`${name}님이 트리에 소원을 걸었어요`);
    } else if (ev === "music_sync") {
      void syncMusic(true);
    } else if (ev === "music_invite" && typeof p.from === "string" && p.to === mySid) {
      const name = nameOf(p.from) ?? "누군가";
      sound("chime");
      if (modalRef.current) toast(`${name}님이 카페에서 음악 같이 듣자고 해요`);
      else setModal({ kind: "musicOffer", sid: p.from, name, until: nowMs() + 30_000 });
    } else if (ev === "music_answer" && typeof p.from === "string" && p.to === mySid) {
      const name = nameOf(p.from) ?? "상대";
      if (p.accept) {
        say(peerEls.current.get(p.from) ?? null, "좋아요! 같이 들어요 ♪", 2500);
        sound("chime");
        toast(`${name}님과 카페 음악 코너로 가요`);
        goMusicCorner();
      } else {
        say(peerEls.current.get(p.from) ?? null, "다음에 같이 들어요!", 2500);
        toast(`${name}님이 다음에 같이 듣자고 했어요`);
      }
    } else if (ev === "cinema_react" && typeof p.sid === "string" && typeof p.text === "string") {
      cinemaReact(p.text.slice(0, 12), p.sid);
    } else meetupRef.current.onSceneEvent(ev, p);
  }

  // ── 장소 열기 ──
  function goLucky(place: LuckyPlace) {
    closeModal();
    const key = LUCKY_KEY[place];
    if (sceneRef.current !== "village") {
      goScene("village");
      window.setTimeout(() => hotbar(key), 700);
    } else hotbar(key);
  }

  function openZone(id: ZoneId) {
    engine.clearKeys();
    const sayMe = (t: string, ms = 1500) => say(meRef.current, t, ms);
    switch (id) {
      case "npc":
        setModal({ kind: "npc" });
        if (!npcMet) npcMetStore.set();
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
        sayMe("지하철 타러 가요!");
        return goScene("subway");
      case "exit1":
        sayMe("저 내려요!", 1800);
        return goScene("village");
      case "exit2":
        sayMe("저 내려요!", 1800);
        return goScene("street");
      case "cafe":
        sayMe("커피 한 잔 하러 가요");
        return goScene("cafe");
      case "cinema":
        sayMe("영화 보러 가요");
        return goScene("cinema");
      case "lot":
        sayMe("여긴 뭐가 생길까?", 2000);
        return toast("아직 빈 가게예요. 생겼으면 하는 곳이 있으면 의견 게시판에 남겨 주세요");
      case "spot_window":
      case "spot_sofa":
      case "spot_corner": {
        const k = id.slice(5) as SpotId;
        const m = meetupRef.current;
        if (m.promiseSpot === k) return toast(`여기서 ${m.promiseWith}님을 기다려요`);
        return toast("약속한 사람과 둘이 앉는 자리예요. 사람 옆에서 Space를 눌러 약속을 잡아 보세요");
      }
      case "cafeMusic":
        return setModal({ kind: "music" });
      case "wishTree":
        void loadWishesRef.current();
        return setModal({ kind: "wish" });
      case "cafeExit":
      case "cinemaExit":
        return goScene("street");
      case "cineScreen":
        return setModal({ kind: "cinema" });
      case "popcorn": {
        sayMe("팝콘 하나 주세요!", 1800);
        sound("pop");
        window.setTimeout(() => {
          const p = engine.player.current;
          if (worldRef.current) floaty(worldRef.current, p.x, p.y - headOf(level) - 20, "팝콘 냠냠");
        }, 700);
        return;
      }
    }
  }

  const interact = () => {
    const n = nearPeer.current;
    if (n) {
      engine.clearKeys();
      return setModal({ kind: "confess", sid: n.sid, name: n.name });
    }
    const z = engine.currentZone();
    if (z) openZone(z.id);
    else toast("장소 가까이 가면 Space로 열 수 있어요");
  };

  const emote = () => {
    const p = engine.player.current;
    say(meRef.current, "♥", 2000);
    channel.sendEmote();
    if (worldRef.current) burstHearts(worldRef.current, p.x, p.y - headOf(level));
  };

  function hotbar(key: HotbarKey) {
    if (key === "4") return emote();
    if (key === "7") return setModal({ kind: "travel" });
    // 마을이 아닌 장면에서는 걸어가지 않고 바로 열어요 (US-18)
    if (sceneRef.current !== "village") return openZone(HOTKEY_ZONE[key]);
    const t = HOTKEY_TARGETS[key];
    if (engine.currentZone()?.id === t.zone) return openZone(t.zone);
    const [tx, ty] = t.target(engine.player.current.x);
    engine.walkTo(t.zone, tx, ty);
    toast(`${t.place}까지 걸어가요`);
  }

  const sendChat = (text: string) => {
    addChat(CHAT_TAG[sceneRef.current], `${me.nickname}: ${text}`);
    say(meRef.current, text, 3500);
    // 서버가 기록(24시간 보관)하고 이름을 붙여 같은 장면 사람들에게 보내요
    if (realtime)
      postChat(sceneRef.current, text, channel.mySid()).catch((e) => {
        const msg = chatError(e);
        if (msg) toast(msg);
      });
  };

  // 키보드
  const handlers = useRef({ interact, hotbar });
  useEffect(() => {
    handlers.current = { interact, hotbar };
  });
  useEffect(() => {
    const keys = engine.keys.current;
    const onDown = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      const typing = t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT");
      if (typing || modalRef.current || meetupRef.current.blocking()) return;
      const dir = KEYMAP[e.key];
      if (dir) {
        keys[dir] = true;
        e.preventDefault();
        return;
      }
      if (e.key === " " || e.code === "Space") {
        if (t && t.tagName === "BUTTON" && t !== stageRef.current) return;
        e.preventDefault();
        if (!e.repeat && !transitRef.current) handlers.current.interact();
        return;
      }
      if (e.key === "Enter") {
        if (t && t.tagName === "BUTTON") return;
        e.preventDefault();
        if (document.body.classList.contains("compact")) setModal({ kind: "mchat" });
        else chatInputRef.current?.focus();
        return;
      }
      if (["1", "2", "3", "4", "5", "6", "7"].includes(e.key) && !transitRef.current) {
        e.preventDefault();
        handlers.current.hotbar(e.key as HotbarKey);
      }
    };
    const onUp = (e: KeyboardEvent) => {
      const dir = KEYMAP[e.key];
      if (dir) keys[dir] = false;
    };
    const onBlur = () => engine.clearKeys();
    window.addEventListener("keydown", onDown);
    window.addEventListener("keyup", onUp);
    window.addEventListener("blur", onBlur);
    return () => {
      window.removeEventListener("keydown", onDown);
      window.removeEventListener("keyup", onUp);
      window.removeEventListener("blur", onBlur);
    };
    // engine의 keys·clearKeys는 ref라서 바뀌지 않아요
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── 휴대폰: 화면을 누른 채 끌면 조이스틱으로 걷고, 톡 치면 Space처럼 가까운 장소 · 사람을 열어요 ──
  const touchRef = useRef<{ id: number; x: number; y: number; t: number; drag: boolean } | null>(null);
  const joyRef = useRef<HTMLDivElement>(null);
  const knobRef = useRef<HTMLDivElement>(null);
  const endTouch = (e: ReactPointerEvent<HTMLDivElement>) => {
    const tc = touchRef.current;
    if (!tc || tc.id !== e.pointerId) return;
    touchRef.current = null;
    if (joyRef.current) joyRef.current.hidden = true;
    engine.setAxis(0, 0);
    // 거의 움직이지 않고 짧게 눌렀다 떼면 "톡"이에요
    if (e.type === "pointerup" && !tc.drag && perfMs() - tc.t < 350 && !transitRef.current) interact();
  };
  const stageTouch = {
    onPointerDown: (e: ReactPointerEvent<HTMLDivElement>) => {
      if ((e.target as HTMLElement).closest("input,button,a,textarea,select")) return;
      focusStage();
      if (e.pointerType !== "touch" || modalRef.current || meetupRef.current.blocking()) return;
      const stage = stageRef.current;
      if (!stage) return;
      touchRef.current = { id: e.pointerId, x: e.clientX, y: e.clientY, t: perfMs(), drag: false };
      try {
        stage.setPointerCapture(e.pointerId);
      } catch {
        // 캡처를 못 해도 pointerup으로 멈춰요
      }
      const r = stage.getBoundingClientRect();
      const joy = joyRef.current;
      if (joy) {
        joy.style.left = `${e.clientX - r.left}px`;
        joy.style.top = `${e.clientY - r.top}px`;
        joy.hidden = false;
      }
      if (knobRef.current) knobRef.current.style.transform = "";
    },
    onPointerMove: (e: ReactPointerEvent<HTMLDivElement>) => {
      const tc = touchRef.current;
      if (!tc || tc.id !== e.pointerId) return;
      const dx = e.clientX - tc.x;
      const dy = e.clientY - tc.y;
      const d = Math.hypot(dx, dy);
      if (d > 12) tc.drag = true;
      if (!tc.drag) return;
      const k = Math.min(d, 40) / d;
      if (knobRef.current) knobRef.current.style.transform = `translate(${dx * k}px,${dy * k}px)`;
      engine.setAxis(dx / d, dy / d);
    },
    onPointerUp: endTouch,
    onPointerCancel: endTouch,
  };
  /** 터치 화면이면 안내를 "Space" 대신 "터치"로 보여요 */
  const [isTouch, setIsTouch] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(pointer: coarse)");
    const update = () => setIsTouch(mq.matches);
    const first = window.setTimeout(update, 0);
    mq.addEventListener("change", update);
    return () => {
      window.clearTimeout(first);
      mq.removeEventListener("change", update);
    };
  }, []);

  const peerDotRef =
    (sid: string): Ref<HTMLSpanElement> =>
    (el) => {
      if (el) peerDots.current.set(sid, el);
      else peerDots.current.delete(sid);
    };

  const roomSpot = meetup.seat && meetup.seat in SPOTS ? SPOTS[meetup.seat as SpotId] : null;
  const people = channel.peers.length + 1;

  return (
    <div className="wrap">
      <div className="mtop" aria-label="지금 상태">
        <button type="button" className="m-lv" onClick={() => setModal({ kind: "npc" })} aria-label={`Lv.${level} ${levelOf(love).name}. 성장 단계 보기`}>
          <CharacterSvg level={level} color={me.color} width={26} />
          Lv.{level}
          <span className="bar">
            <span style={{ display: "block", height: "100%", width: `${levelPct}%`, background: "var(--heart)" }} />
          </span>
        </button>
        <span className="pill" style={{ background: "var(--paper)", height: 34, fontSize: 12, padding: "0 10px" }}>
          <span className="a-pulse" style={{ width: 8, height: 8, borderRadius: "50%", background: "var(--leaf)" }} />
          {peopleText(scene, people)}
        </span>
        <button type="button" className="pill" style={{ position: "relative", height: 34, padding: "0 12px", background: "var(--rose)", color: "var(--white)", fontSize: 13, cursor: "pointer" }} onClick={() => setModal({ kind: "inbox" })} aria-label={`내 편지함${unread ? `, 새 답장 ${unread}개` : ""}`}>
          📮 편지함
          {unread > 0 && <span className="badge">{unread}</span>}
        </button>
      </div>
      <div
        ref={stageRef}
        className={lonely ? "stage lonely" : "stage"}
        data-time={dayPhase}
        tabIndex={0}
        aria-label="사랑방 마을. 방향키로 움직이고 Space로 장소를 열어요."
        {...stageTouch}
      >
        <div ref={worldRef} className="world">
          {scene === "village" && (
            <div className="scene">
              <VillageArt />
              <NpcBubble ref={npcBubbleRef} met={npcMet} />
            </div>
          )}
          {scene === "subway" && <SubwayArt />}
          {scene === "street" && <StreetArt />}
          {scene === "cafe" && (
            <>
              <CafeArt />
              <CafeMusicArt
                playing={!!music.video_id && music.paused_at === null}
                screen={(p) => <CinemaScreen
                    state={music}
                    offset={musicOffset}
                    onDuration={setMusicDuration}
                    liveText={music.title ?? "카페 음악"}
                    onTogglePause={() => void toggleMusicPause()}
                    {...p}
                  />}
              />
            </>
          )}
          {scene === "street" && <WishTree wishes={wishBoard.wishes} total={wishBoard.total} festive={festive === "christmas"} />}
          {(scene === "village" || scene === "street") && <SkyBody sky={weather?.sky ?? null} />}
          {weather && (scene === "village" || scene === "street") && <WeatherLayer weather={{ ...weather, isDay: isDaytime() }} />}
          {festive !== "none" && <FestiveLayer scene={scene} mode={festive} snowing={weather?.sky === "snow"} />}
          {scene === "cinema" && <CinemaArt screen={<CinemaScreen state={cine} offset={cineOffset} onDuration={setCineDuration} onTogglePause={() => void toggleCinemaPause()} />} beamOn={!!cine.video_id && cine.paused_at === null} />}

          {roomSpot && (
            <>
              <div className="room-shade" style={{ "--cx": `${roomSpot.x}px`, "--cy": `${roomSpot.y - 20}px` } as React.CSSProperties} />
              <div className="room-lock" style={{ left: roomSpot.x, top: roomSpot.y - 140 }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#2B2A33" strokeWidth="2" aria-hidden="true">
                  <rect x="5" y="10" width="14" height="10" rx="2" fill="#FFD27A" />
                  <path d="M8 10V7a4 4 0 0 1 8 0v3" />
                </svg>
                둘만의 자리
              </div>
            </>
          )}

          {channel.peers.map((p) => (
            <Character
              key={p.sid}
              ref={(el) => {
                if (el) {
                  el.hidden = !channel.states.current.get(p.sid)?.known;
                  peerEls.current.set(p.sid, el);
                } else peerEls.current.delete(p.sid);
              }}
              name={p.nickname}
              level={p.level}
              color={p.color}
            />
          ))}
          <Character ref={meRef} name={me.nickname} level={level} color={me.color} me />

          <div ref={promptRef} className="prompt" hidden>
            <span className="key">{isTouch ? "터치" : "Space"}</span>
            <span ref={promptTextRef} />
          </div>

          <LevelChip love={love} color={me.color} onOpen={() => setModal({ kind: "npc" })} />
          <TopBar peopleText={peopleText(scene, people)} unread={unread} onInbox={() => setModal({ kind: "inbox" })} />
          <HudDock
            open={dock === "map" && scene !== "village" ? null : dock}
            onToggle={(p) => setDock((d) => (d === p ? null : p))}
            quests={quests}
            map={scene === "village" ? <Minimap meDotRef={mapMeRef} peers={channel.peers.map((p) => p.sid)} peerDotRef={peerDotRef} /> : null}
            weatherText={weather ? `서울 ${weather.label} ${weather.temp}°` : null}
            muted={muted}
            onToggleSound={() => {
              mutedStore.set(!muted);
              if (muted) window.setTimeout(() => sound("chime"), 0);
            }}
            onFeedback={() => setModal({ kind: "feedback" })}
            onTour={() => setModal({ kind: "tour" })}
            notifyOn={notifyOn}
            onToggleNotify={async () => {
              const ok = await notifyStore.set(!notifyOn);
              toast(ok ? "답장이 오면 다른 탭을 보고 있어도 알려 드릴게요" : notifyOn ? "답장 알림을 껐어요" : "브라우저에서 알림이 허용되지 않았어요");
            }}
            mutedCount={mutedCount}
            onUnmuteAll={() =>
              unmuteAll()
                .then(() => {
                  setMutedPeers(new Set());
                  setMutedCount(0);
                  toast("안 보기 한 사람을 모두 다시 보여 줘요");
                })
                .catch(() => {})
            }
          />
          <ChatBox lines={chat} inputRef={chatInputRef} onSend={sendChat} onDone={focusStage} />
          <Hotbar onAct={hotbar} />
        </div>
        <div ref={joyRef} className="joy" hidden>
          <div ref={knobRef} className="joy-knob" />
        </div>
        {compact && (
          <div className="m-float">
            <div className="m-recent" aria-hidden="true">
              {chat.slice(-2).map((l) => (
                <div key={l.id}>
                  [{l.kind}] {l.text}
                </div>
              ))}
            </div>
            <button type="button" className="btn" onClick={() => setModal({ kind: "mchat" })}>
              💬 채팅
            </button>
            <button type="button" className="btn primary" onClick={() => setModal({ kind: "mmenu" })}>
              ☰ 메뉴
            </button>
          </div>
        )}
        <div ref={fadeRef} className="fade" />
        <div className="rain" aria-hidden="true" />
        {meetup.bar && (
          <div className="promise-bar" role="status">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FFD27A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z" />
              <path d="M17 11h1.5a2.5 2.5 0 0 1 0 5H17" />
              <path d="M8 3v3M12 3v3" />
            </svg>
            <span>{meetup.bar}</span>
          </div>
        )}
      </div>

      {channel.status === "offline" && (
        <div className="confirm" role="status">
          <span>연결이 끊겼어요. 다시 연결하고 있어요</span>
        </div>
      )}
      {channel.status === "full" && (
        <div className="modal">
          <div className="panel" role="alertdialog" aria-modal="true" style={{ alignItems: "center", textAlign: "center" }}>
            <h2 style={{ margin: 0, fontFamily: "var(--display)", fontWeight: 400, fontSize: 26 }}>지금 마을이 가득 찼어요</h2>
            <p style={{ margin: 0 }}>잠시 뒤에 다시 와 주세요.</p>
            <button type="button" className="btn primary" onClick={() => window.location.reload()}>
              다시 들어가 보기
            </button>
          </div>
        </div>
      )}

      <div className="below">
        <p className="note">사랑방에서는 무작위 닉네임으로만 보여요. 편지와 답장에는 쓴 순간의 닉네임이 남아요.</p>
        <form action="/auth/signout" method="post">
          <button type="submit" className="btn small">
            나가기
          </button>
        </form>
      </div>

      {modal?.kind === "npc" && <NpcModal love={love} color={me.color} onEditProfile={() => setModal({ kind: "profile" })} onClose={closeModal} />}
      {modal?.kind === "profile" && <ProfileModal me={{ ...me, love, level }} onClose={closeModal} />}
      {modal?.kind === "letter" && (
        <LetterModal
          nickname={me.nickname}
          onClose={closeModal}
          onSent={(r) => {
            // 레벨이 오르면 closeModal이 레벨업 창을 띄우게 사랑을 먼저 반영해요
            applyLove(r, "편지를 보내서");
            closeModal();
            toast("우체통에 편지를 넣었어요");
          }}
        />
      )}
      {modal?.kind === "bottle" && <BottleModal from="beach" onClose={closeModal} onLove={applyLove} />}
      {modal?.kind === "board" && <BoardModal onClose={closeModal} onOpen={(id) => setModal({ kind: "boardLetter", letterId: id })} />}
      {modal?.kind === "boardLetter" && (
        <BottleModal from="board" letterId={modal.letterId} onBack={() => setModal({ kind: "board" })} onClose={closeModal} onLove={applyLove} />
      )}
      {modal?.kind === "inbox" && <InboxModal onClose={closeModal} onWrite={() => setModal({ kind: "letter" })} onRead={() => setUnread(0)} />}
      {modal?.kind === "feedback" && <FeedbackModal isAdmin={me.is_admin} onClose={closeModal} />}
      {modal?.kind === "jukebox" && (
        <JukeboxModal
          questDone={(quests.song ?? 0) >= 1}
          onClose={closeModal}
          onListen={(s) => {
            addChat("알림", `지금 듣는 노래: ${s.title} - ${s.artist}`);
            say(meRef.current, `♪ ${s.title}`, 3500);
            recordQuest("song");
          }}
        />
      )}
      {modal?.kind === "fortune" && (
        <FortuneModal
          suggested={weather?.fortune ?? null}
          onClose={closeModal}
          onGoLucky={goLucky}
          onSeen={(summary) => {
            if ((quests.fortune ?? 0) >= 1) return;
            addChat("알림", summary);
            recordQuest("fortune");
          }}
        />
      )}
      {modal?.kind === "travel" && (
        <TravelModal
          counts={realtime ? lobby : undefined}
          scene={scene}
          hasPromise={meetup.hasPromise}
          onClose={closeModal}
          onGo={(s) => {
            closeModal();
            goScene(s);
          }}
        />
      )}
      {modal?.kind === "confess" && (
        <ConfessModal
          name={modal.name}
          inSubway={scene === "subway"}
          promiseWith={meetup.promiseWith}
          outingWith={meetup.outingWith}
          onClose={closeModal}
          onConfess={(line) => confess(modal.sid, line)}
          onPromise={(spot) => {
            closeModal();
            void meetup.askPromise(modal.sid, modal.name, spot);
          }}
          onOuting={(kind) => {
            closeModal();
            void meetup.askOuting(modal.sid, modal.name, kind);
          }}
          onMusic={() => inviteMusic(modal.sid, modal.name)}
          onMute={() => mutePeer(modal.sid, modal.name)}
          onReport={(reason) => {
            if (!realtime) return mutePeer(modal.sid, modal.name, true);
            reportSid(modal.sid, reason)
              .then(() => mutePeer(modal.sid, modal.name, true))
              .catch((e) => toast(chatError(e) ?? "잠시 뒤에 다시 해 주세요"));
          }}
        />
      )}
      {modal?.kind === "reply" && <ReplyModal name={modal.name} line={modal.line} onClose={closeModal} onReply={(r) => replyConfess(modal.sid, r)} />}
      {modal?.kind === "cinema" && (
        <CinemaModal
          state={cine}
          offset={cineOffset}
          duration={cine.video_id ? cineDuration : 0}
          people={people}
          dateWith={meetup.isMovieDate() ? meetup.outingWith : null}
          onClose={closeModal}
          onChanged={onCinemaChanged}
          onReact={(t) => cinemaReact(t)}
          onEndDate={() => {
            closeModal();
            meetup.endMovie();
          }}
        />
      )}
      {modal?.kind === "levelUp" && (
        <LevelUpModal
          level={modal.level}
          color={me.color}
          onClose={closeModal}
          onBrag={() => {
            const l = levelOf(love);
            closeModal();
            addChat(CHAT_TAG[sceneRef.current], `${me.nickname}: Lv.${l.lv} ${l.name}가 됐어요!`);
            say(meRef.current, `Lv.${l.lv} 됐어요!`, 3000);
            const p = engine.player.current;
            if (worldRef.current) burstHearts(worldRef.current, p.x, p.y - headOf(l.lv));
          }}
        />
      )}
      {modal?.kind === "music" && (
        <MusicModal state={music} offset={musicOffset} duration={music.video_id ? musicDuration : 0} people={people} onChanged={onMusicChanged} onClose={closeModal} />
      )}
      {modal?.kind === "wish" && (
        <WishModal
          board={wishBoard}
          isAdmin={me.is_admin}
          onClose={closeModal}
          onChanged={() => void loadWishesRef.current()}
          onHung={(r) => {
            applyLove(r, "소원을 걸어서");
            toast("트리에 소원을 걸었어요. 모두가 볼 수 있어요");
            channelRef.current?.send("wish_hung", { from: channelRef.current.mySid() });
            void loadWishesRef.current();
          }}
        />
      )}
      {modal?.kind === "musicOffer" && (
        <OfferModal
          key={modal.sid + modal.until}
          title="음악 같이 듣기 신청"
          sub={`${modal.name}님이 같이 음악 듣고 싶대요`}
          quote="카페에서 음악 같이 들을래요?"
          note="수락하면 카페 음악 코너로 가요. 카페에 있는 사람은 모두 같은 곡을 같은 시간으로 들어요."
          until={modal.until}
          onAnswer={(a) => answerMusic(modal.sid, modal.name, a)}
        />
      )}
      {modal?.kind === "tour" && <TourModal color={me.color} onClose={closeModal} />}
      {modal?.kind === "mmenu" && (
        <MobileMenu
          quests={quests}
          unread={unread}
          muted={muted}
          notifyOn={notifyOn}
          onClose={closeModal}
          onHotbar={(k) => hotbar(k)}
          onInbox={() => setModal({ kind: "inbox" })}
          onFeedback={() => setModal({ kind: "feedback" })}
          onTour={() => setModal({ kind: "tour" })}
          onToggleSound={() => mutedStore.set(!muted)}
          onToggleNotify={async () => {
            const ok = await notifyStore.set(!notifyOn);
            toast(ok ? "답장이 오면 다른 탭을 보고 있어도 알려 드릴게요" : notifyOn ? "답장 알림을 껐어요" : "브라우저에서 알림이 허용되지 않았어요");
          }}
        />
      )}
      {modal?.kind === "mchat" && <MobileChat lines={chat} inputRef={mChatInputRef} onSend={sendChat} onClose={closeModal} />}
      {meetup.ui}
    </div>
  );
}
