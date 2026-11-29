"use client";

import type { ReactNode, Ref } from "react";
import { Modal } from "@/shared/ui";
import { QUESTS, type TQuestProgress } from "@/features/quests";
import { QuestList } from "./Quests";
import { ChatInput, ChatLines, type IChatLine } from "./Chat";
import type { THotbarKey } from "./Hotbar";

interface IMobileMenuItem { label: string; icon: string; onClick: () => void; badge?: number }

function Grid({ items }: { items: IMobileMenuItem[] }) {
  return (
    <div className="m-grid">
      {items.map((it) => (
        <button key={it.label} type="button" className="m-tile" onClick={it.onClick}>
          <span className="m-icon" aria-hidden="true">
            {it.icon}
          </span>
          <span>{it.label}</span>
          {!!it.badge && <span className="badge">{it.badge}</span>}
        </button>
      ))}
    </div>
  );
}

interface IMobileMenuProps {
  quests: TQuestProgress;
  unread: number;
  muted: boolean;
  notifyOn: boolean;
  onHotbar: (k: THotbarKey) => void;
  onInbox: () => void;
  onFeedback: () => void;
  onTour: () => void;
  onToggleSound: () => void;
  onToggleNotify: () => void;
  onClose: () => void;
  extra?: ReactNode;
}

/** 휴대폰 메뉴: 키보드 단축키(1~7)와 오른쪽 메뉴를 한곳에 모았어요 */
export function MobileMenu({ quests, unread, muted, notifyOn, onHotbar, onInbox, onFeedback, onTour, onToggleSound, onToggleNotify, onClose, extra }: IMobileMenuProps) {
  const done = QUESTS.filter((q) => (quests[q.id] ?? 0) >= q.goal).length;
  const go = (fn: () => void) => () => {
    onClose();
    window.setTimeout(fn, 0);
  };
  return (
    <Modal title="메뉴" sub="가고 싶은 곳이나 하고 싶은 걸 골라요" soft onClose={onClose}>
      <Grid
        items={[
          { icon: "✉️", label: "편지 쓰기", onClick: go(() => onHotbar("1")) },
          { icon: "🍾", label: "유리병", onClick: go(() => onHotbar("2")) },
          { icon: "📋", label: "게시판", onClick: go(() => onHotbar("3")) },
          { icon: "💗", label: "하트 보내기", onClick: go(() => onHotbar("4")) },
          { icon: "🎵", label: "노래", onClick: go(() => onHotbar("5")) },
          { icon: "🔮", label: "운세", onClick: go(() => onHotbar("6")) },
          { icon: "🗺️", label: "이동", onClick: go(() => onHotbar("7")) },
          { icon: "📮", label: "내 편지함", onClick: go(onInbox), badge: unread },
          { icon: "💬", label: "의견 남기기", onClick: go(onFeedback) },
        ]}
      />
      <details className="card" style={{ padding: "10px 12px" }}>
        <summary style={{ fontFamily: "var(--display)", fontSize: 16, cursor: "pointer" }}>
          오늘의 퀘스트 {done}/{QUESTS.length}
        </summary>
        <div style={{ marginTop: 8 }}>
          <QuestList progress={quests} />
        </div>
      </details>
      <div className="chips">
        <button type="button" className="btn small" onClick={onToggleSound} aria-pressed={!muted}>
          {muted ? "🔇 소리 꺼짐" : "🔊 소리 켜짐"}
        </button>
        <button type="button" className="btn small" onClick={onToggleNotify} aria-pressed={notifyOn}>
          {notifyOn ? "🔔 답장 알림 켜짐" : "🔕 답장 알림 켜기"}
        </button>
        <button type="button" className="btn small" onClick={go(onTour)}>
          ❓ 둘러보기
        </button>
      </div>
      {extra}
      <p className="small" style={{ margin: 0 }}>
        화면을 누른 채 끌면 걸어가고, 장소나 사람 가까이에서 화면을 톡 치면 열려요.
      </p>
      <form action="/auth/signout" method="post" className="actions">
        <button type="button" className="btn" onClick={onClose}>
          닫기
        </button>
        <button type="submit" className="btn">
          나가기
        </button>
      </form>
    </Modal>
  );
}

interface IMobileChatProps {
  lines: IChatLine[];
  inputRef: Ref<HTMLInputElement>;
  onSend: (text: string) => void;
  onClose: () => void;
}

/** 휴대폰 채팅: 지난 대화와 입력칸. 보내도 창이 닫히지 않아요 */
export function MobileChat({ lines, inputRef, onSend, onClose }: IMobileChatProps) {
  return (
    <Modal title="채팅" sub="지금 같은 장소에 있는 사람들과 이야기해요 (24시간 보관)" soft onClose={onClose}>
      <div className="chat m-chat">
        <ChatLines lines={lines} />
      </div>
      <label className="m-chat-input">
        <ChatInput inputRef={inputRef} onSend={onSend} onDone={() => {}} mobile />
      </label>
    </Modal>
  );
}
