"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type PointerEvent as ReactPointerEvent } from "react";
import type { Me } from "@/features/profile/types";
import { ProfileModal } from "@/features/profile/ProfileModal";
import { NpcModal } from "@/features/npc/NpcModal";
import { toast } from "@/shared/ui/toast";
import { CHAR_SIZE, COMPACT_WIDTH, HOTKEY_TARGETS, WORLD_W, type Zone, type ZoneId } from "./constants";
import { VillageArt, NpcBubble } from "./VillageArt";
import { Character } from "./Character";
import { burstHearts, say } from "./effects";
import { useGameLoop, type Dir } from "./useGameLoop";
import { TitleCard, TopBar } from "../hud/TopBar";
import { LevelCard, LevelSummary } from "../hud/LevelCard";
import { Minimap } from "../hud/Minimap";
import { QuestCard, QuestList } from "../hud/Quests";
import { ChatBox, ChatInput, ChatLines, type ChatLine } from "../hud/Chat";
import { Hotbar, type HotbarKey } from "../hud/Hotbar";
import { KeyGuide } from "../hud/KeyGuide";

type ModalKind = "npc" | "profile" | null;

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

/** 아직 만들지 않은 장소. 기능을 붙일 때마다 여기서 지워요 */
const COMING_SOON: Partial<Record<ZoneId, string>> = {
  mail: "우체통",
  beach: "유리병 바닷가",
  board: "게시판",
  song: "주크박스",
  fortune: "사랑 점집",
  station: "지하철",
};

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

export function World({ me }: { me: Me }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const meRef = useRef<HTMLDivElement>(null);
  const promptRef = useRef<HTMLDivElement>(null);
  const promptTextRef = useRef<HTMLSpanElement>(null);
  const mapMeRef = useRef<HTMLSpanElement>(null);
  const chatInputRef = useRef<HTMLInputElement>(null);
  const mChatInputRef = useRef<HTMLInputElement>(null);

  const [modal, setModal] = useState<ModalKind>(null);
  const modalRef = useRef<ModalKind>(null);
  useEffect(() => {
    modalRef.current = modal;
  }, [modal]);

  const [compact, setCompact] = useState(false);
  const [zone, setZone] = useState<Zone | null>(null);
  const [chat, setChat] = useState<ChatLine[]>(() => [{ id: chatSeq++, kind: "알림", text: `${me.nickname}님이 사랑방에 들어왔어요` }]);
  const [muted, setMuted] = useState(false);
  // 서버에서는 말풍선을 그리지 않고, 브라우저에서 저장값을 읽어요
  const npcMet = useSyncExternalStore(npcMetStore.subscribe, npcMetStore.get, () => true);

  const engine = useGameLoop({
    scene: "village",
    level: me.level,
    meRef,
    promptRef,
    promptTextRef,
    mapMeRef,
    isFree: () => modalRef.current === null,
    onZoneChange: setZone,
    onArrive: (z) => openZone(z.id),
  });

  const focusStage = useCallback(() => stageRef.current?.focus({ preventScroll: true }), []);

  const addChat = useCallback((kind: string, text: string) => {
    setChat((lines) => [...lines, { id: chatSeq++, kind, text }].slice(-4));
  }, []);

  // 마을 크기 맞춤: 화면 너비 ÷ 1280 비율로 줄여 그려요. 좁으면 HUD를 마을 아래로 옮겨요.
  useEffect(() => {
    const stage = stageRef.current;
    const world = worldRef.current;
    if (!stage || !world) return;
    const fit = () => {
      const w = stage.clientWidth;
      world.style.transform = `scale(${w / WORLD_W})`;
      setCompact(w < COMPACT_WIDTH);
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

  const closeModal = useCallback(() => {
    setModal(null);
    focusStage();
  }, [focusStage]);

  function openZone(id: ZoneId) {
    engine.clearKeys();
    if (id === "npc") {
      setModal("npc");
      if (!npcMet) npcMetStore.set();
      return;
    }
    const place = COMING_SOON[id];
    if (place) toast(`${place} 문은 곧 열려요`);
  }

  const interact = () => {
    const z = engine.currentZone();
    if (z) openZone(z.id);
    else toast("장소 가까이 가면 Space로 열 수 있어요");
  };

  const emote = () => {
    const p = engine.player.current;
    say(meRef.current, "♥", 2000);
    if (worldRef.current) burstHearts(worldRef.current, p.x, p.y - (CHAR_SIZE[me.level] ?? 52));
  };

  const hotbar = (key: HotbarKey) => {
    if (key === "4") return emote();
    if (key === "7") return toast("이동 메뉴는 곧 열려요");
    const t = HOTKEY_TARGETS[key];
    if (engine.currentZone()?.id === t.zone) return openZone(t.zone);
    const [tx, ty] = t.target(engine.player.current.x);
    engine.walkTo(t.zone, tx, ty);
    toast(`${t.place}까지 걸어가요`);
  };

  const sendChat = (text: string) => {
    addChat("마을", `${me.nickname}: ${text}`);
    say(meRef.current, text, 3500);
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
      if (typing || modalRef.current) return;
      const dir = KEYMAP[e.key];
      if (dir) {
        keys[dir] = true;
        e.preventDefault();
        return;
      }
      if (e.key === " " || e.code === "Space") {
        if (t && t.tagName === "BUTTON" && t !== stageRef.current) return;
        e.preventDefault();
        if (!e.repeat) handlers.current.interact();
        return;
      }
      if (e.key === "Enter") {
        if (t && t.tagName === "BUTTON") return;
        e.preventDefault();
        (document.body.classList.contains("compact") ? mChatInputRef : chatInputRef).current?.focus();
        return;
      }
      if (["1", "2", "3", "4", "5", "6", "7"].includes(e.key)) {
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

  // 휴대폰 방향 버튼: 누르는 동안만 움직여요
  const dpad = (dir: Dir) => ({
    onPointerDown: (e: ReactPointerEvent<HTMLButtonElement>) => {
      e.preventDefault();
      engine.keys.current[dir] = true;
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // 포인터 캡처를 못 해도 pointerup으로 멈춰요
      }
    },
    onPointerUp: () => (engine.keys.current[dir] = false),
    onPointerCancel: () => (engine.keys.current[dir] = false),
    onLostPointerCapture: () => (engine.keys.current[dir] = false),
  });

  return (
    <div className="wrap">
      <div
        ref={stageRef}
        className="stage"
        tabIndex={0}
        aria-label="사랑방 마을. 방향키로 움직이고 Space로 장소를 열어요."
        onPointerDown={(e) => {
          if (!(e.target as HTMLElement).closest("input,button")) focusStage();
        }}
      >
        <div ref={worldRef} className="world">
          <div className="scene">
            <VillageArt />
            {!npcMet && <NpcBubble />}
          </div>

          <Character ref={meRef} name={me.nickname} level={me.level} color={me.color} me />

          <div ref={promptRef} className="prompt" hidden>
            <span className="key">Space</span>
            <span ref={promptTextRef} />
          </div>

          <TitleCard />
          <LevelCard love={me.love} color={me.color} />
          <TopBar
            sceneName="마을"
            people={1}
            unread={0}
            muted={muted}
            onInbox={() => toast("내 편지함은 곧 열려요")}
            onFeedback={() => toast("의견 게시판은 곧 열려요")}
            onToggleSound={() => setMuted((m) => !m)}
          />
          <Minimap meDotRef={mapMeRef} />
          <QuestCard progress={{}} />
          <ChatBox lines={chat} inputRef={chatInputRef} onSend={sendChat} onDone={focusStage} />
          <Hotbar onAct={hotbar} />
          <KeyGuide />
        </div>
      </div>

      <div className="touch" aria-label="휴대폰 조작 버튼">
        <div className="dpad">
          <span />
          <button type="button" aria-label="위로" {...dpad("up")}>
            ↑
          </button>
          <span />
          <button type="button" aria-label="왼쪽으로" {...dpad("left")}>
            ←
          </button>
          <span />
          <button type="button" aria-label="오른쪽으로" {...dpad("right")}>
            →
          </button>
          <span />
          <button type="button" aria-label="아래로" {...dpad("down")}>
            ↓
          </button>
          <span />
        </div>
        <div className="quick">
          {(
            [
              ["1", "편지"],
              ["2", "유리병"],
              ["3", "게시판"],
              ["5", "노래"],
              ["6", "운세"],
              ["7", "이동"],
            ] as const
          ).map(([k, label]) => (
            <button key={k} type="button" className="btn small" onClick={() => hotbar(k)}>
              {label}
            </button>
          ))}
          <button type="button" className="btn small" onClick={() => toast("의견 게시판은 곧 열려요")}>
            의견
          </button>
          <button type="button" className="btn small" onClick={() => toast("내 편지함은 곧 열려요")}>
            편지함
          </button>
        </div>
        <button type="button" className="act" onClick={interact}>
          {zone ? zone.label : "가까이 가서 눌러요"}
        </button>
      </div>

      <div className="mhud" aria-label="내 상태">
        <div className="mrow">
          <div className="card" style={{ display: "flex", gap: 12, alignItems: "center" }}>
            <LevelSummary love={me.love} color={me.color} />
          </div>
          <div className="card">
            <div style={{ fontFamily: "var(--display)", fontSize: 16, marginBottom: 8 }}>오늘의 퀘스트</div>
            <QuestList progress={{}} />
          </div>
        </div>
        <div className="card chat" style={{ padding: "10px 12px" }}>
          <div>
            <ChatLines lines={chat} />
          </div>
          <label style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 6, padding: "6px 8px", background: "rgba(255,255,255,.14)", borderRadius: 8 }}>
            <ChatInput inputRef={mChatInputRef} onSend={sendChat} onDone={focusStage} mobile />
          </label>
        </div>
      </div>

      <div className="below">
        <p className="note">사랑방에서는 무작위 닉네임으로만 보여요. 편지와 답장에는 쓴 순간의 닉네임이 남아요.</p>
        <form action="/auth/signout" method="post">
          <button type="submit" className="btn small">
            나가기
          </button>
        </form>
      </div>

      {modal === "npc" && <NpcModal love={me.love} color={me.color} onEditProfile={() => setModal("profile")} onClose={closeModal} />}
      {modal === "profile" && <ProfileModal me={me} onClose={closeModal} />}
    </div>
  );
}
