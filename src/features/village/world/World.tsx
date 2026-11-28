"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type PointerEvent as ReactPointerEvent } from "react";
import type { Me } from "@/features/profile/types";
import { ProfileModal } from "@/features/profile/ProfileModal";
import { NpcModal } from "@/features/npc/NpcModal";
import { LetterModal } from "@/features/letters/LetterModal";
import { BottleModal } from "@/features/letters/BottleModal";
import { BoardModal } from "@/features/letters/BoardModal";
import { InboxModal } from "@/features/letters/InboxModal";
import { FeedbackModal } from "@/features/feedback/FeedbackModal";
import { LevelUpModal } from "@/features/growth/LevelUpModal";
import { levelOf } from "@/features/growth/levels";
import { QUESTS, type QuestProgress } from "@/features/quests/quests";
import { callRpc, type LoveResult } from "@/shared/supabase/rpc";
import { heartHtml } from "@/shared/ui/icons";
import { toast } from "@/shared/ui/toast";
import { CHAR_SIZE, COMPACT_WIDTH, HOTKEY_TARGETS, WORLD_W, type Zone, type ZoneId } from "./constants";
import { VillageArt, NpcBubble } from "./VillageArt";
import { Character } from "./Character";
import { burstHearts, floaty, say } from "./effects";
import { useGameLoop, type Dir } from "./useGameLoop";
import { useVillageChannel } from "../realtime/useVillageChannel";
import { TitleCard, TopBar } from "../hud/TopBar";
import { LevelCard, LevelSummary } from "../hud/LevelCard";
import { Minimap } from "../hud/Minimap";
import { QuestCard, QuestList } from "../hud/Quests";
import { ChatBox, ChatInput, ChatLines, type ChatLine } from "../hud/Chat";
import { Hotbar, type HotbarKey } from "../hud/Hotbar";
import { KeyGuide } from "../hud/KeyGuide";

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

/** 아직 만들지 않은 장소. 기능을 붙일 때마다 여기서 지워요 */
const COMING_SOON: Partial<Record<ZoneId, string>> = {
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
  const [love, setLove] = useState(me.love);
  const [quests, setQuests] = useState<QuestProgress>(me.quests ?? {});
  const [unread, setUnread] = useState(me.unread_count ?? 0);
  const level = levelOf(love).lv;
  /** 창이 열려 있는 동안 레벨이 오르면, 창을 닫은 뒤 레벨업 창을 띄워요 (US-07) */
  const pendingLevel = useRef<number | null>(null);
  const peerEls = useRef(new Map<string, HTMLDivElement>());

  const channel = useVillageChannel({
    scene: "village",
    enabled: realtime,
    me: { nickname: me.nickname, color: me.color, level },
    onChat: (meta, text) => {
      setChat((lines) => [...lines, { id: chatSeq++, kind: "마을", text: `${meta.nickname}: ${text}` }].slice(-4));
      say(peerEls.current.get(meta.sid) ?? null, text, 3500);
    },
    onEmote: (sid) => {
      const st = channel.states.current.get(sid);
      say(peerEls.current.get(sid) ?? null, "♥", 2000);
      if (st && worldRef.current) burstHearts(worldRef.current, st.x, st.y - 52);
    },
    onLevel: (sid, lv) => say(peerEls.current.get(sid) ?? null, `Lv.${lv} 됐어요!`, 3000),
  });
  // 서버에서는 말풍선을 그리지 않고, 브라우저에서 저장값을 읽어요
  const npcMet = useSyncExternalStore(npcMetStore.subscribe, npcMetStore.get, () => true);

  const engine = useGameLoop({
    scene: "village",
    level,
    meRef,
    promptRef,
    promptTextRef,
    mapMeRef,
    isFree: () => modalRef.current === null,
    onZoneChange: setZone,
    onArrive: (z) => openZone(z.id),
    onTick: (dt, player, dir) => {
      channel.tick(dt, player, dir);
      // 다른 참여자 그리기
      for (const [sid, st] of channel.states.current) {
        const el = peerEls.current.get(sid);
        if (!el) continue;
        el.hidden = !st.known;
        el.style.transform = `translate(${st.x}px,${st.y}px)`;
        el.style.zIndex = String(Math.round(st.y));
        el.classList.toggle("walking", !!(st.dx || st.dy));
        el.querySelector(".flip")?.classList.toggle("left", st.face === "left");
      }
    },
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
      if (document.hidden) return;
      try {
        const fresh = await callRpc<Me | null>("get_me");
        const n = fresh?.unread_count ?? 0;
        if (n > unreadRef.current) {
          toast(fresh?.latest_reply_from ? `${fresh.latest_reply_from}님이 내 편지에 답장했어요` : "내 편지에 새 답장이 왔어요");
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

  /** 편지 · 답장 · 공감으로 사랑을 먹었을 때 효과를 보여 줘요 */
  const applyLove = (r: LoveResult, why: string) => {
      const quest = r.quest_done ? QUESTS.find((q) => q.id === r.quest_done) : undefined;
      const base = r.love_gained - (quest?.bonus ?? 0);
      const p = engine.player.current;
      const head = CHAR_SIZE[levelOf(r.love_total).lv] ?? 52;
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
      }
      refreshMe();
  };

  function openZone(id: ZoneId) {
    engine.clearKeys();
    if (id === "npc") {
      setModal({ kind: "npc" });
      if (!npcMet) npcMetStore.set();
      return;
    }
    if (id === "mail") return setModal({ kind: "letter" });
    if (id === "beach") return setModal({ kind: "bottle" });
    if (id === "board") return setModal({ kind: "board" });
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
    channel.sendEmote();
    if (worldRef.current) burstHearts(worldRef.current, p.x, p.y - (CHAR_SIZE[level] ?? 52));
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
    channel.sendChat(text);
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
            <span className="key">Space</span>
            <span ref={promptTextRef} />
          </div>

          <TitleCard />
          <LevelCard love={love} color={me.color} />
          <TopBar
            sceneName="마을"
            people={channel.peers.length + 1}
            unread={unread}
            muted={muted}
            onInbox={() => setModal({ kind: "inbox" })}
            onFeedback={() => setModal({ kind: "feedback" })}
            onToggleSound={() => setMuted((m) => !m)}
          />
          <Minimap meDotRef={mapMeRef} />
          <QuestCard progress={quests} />
          <ChatBox lines={chat} inputRef={chatInputRef} onSend={sendChat} onDone={focusStage} />
          <Hotbar onAct={hotbar} />
          <KeyGuide />
        </div>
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
          <button type="button" className="btn small" onClick={() => setModal({ kind: "feedback" })}>
            의견
          </button>
          <button type="button" className="btn small" onClick={() => setModal({ kind: "inbox" })}>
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
            <LevelSummary love={love} color={me.color} />
          </div>
          <div className="card">
            <div style={{ fontFamily: "var(--display)", fontSize: 16, marginBottom: 8 }}>오늘의 퀘스트</div>
            <QuestList progress={quests} />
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

      {modal?.kind === "npc" && <NpcModal love={love} color={me.color} onEditProfile={() => setModal({ kind: "profile" })} onClose={closeModal} />}
      {modal?.kind === "profile" && <ProfileModal me={{ ...me, love, level }} onClose={closeModal} />}
      {modal?.kind === "letter" && (
        <LetterModal
          nickname={me.nickname}
          onClose={closeModal}
          onSent={(r) => {
            closeModal();
            toast("우체통에 편지를 넣었어요");
            applyLove(r, "편지를 보내서");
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
      {modal?.kind === "levelUp" && (
        <LevelUpModal
          level={modal.level}
          color={me.color}
          onClose={closeModal}
          onBrag={() => {
            const l = levelOf(love);
            closeModal();
            addChat("마을", `${me.nickname}: Lv.${l.lv} ${l.name}가 됐어요!`);
            say(meRef.current, `Lv.${l.lv} 됐어요!`, 3000);
            const p = engine.player.current;
            if (worldRef.current) burstHearts(worldRef.current, p.x, p.y - (CHAR_SIZE[l.lv] ?? 52));
          }}
        />
      )}
    </div>
  );
}
