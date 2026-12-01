"use client";

import type { ReactNode, Ref } from "react";
import { Modal } from "@/shared/ui";
import { QUESTS, type TQuestProgress } from "@/features/quests";
import { QuestList } from "./Quests";
import { ChatInput, ChatLines, type IChatLine } from "./Chat";
import type { THotbarKey } from "./Hotbar";

interface IMobileMenuItem {
  label: string;
  icon: string;
  onClick: () => void;
  badge?: number;
}

interface IGridProps {
  items: IMobileMenuItem[];
}

function Grid({ items }: IGridProps) {
  return (
    <div className="m-grid">
      {items.map((menuItem) => (
        <button key={menuItem.label} type="button" className="m-tile" onClick={menuItem.onClick}>
          <span className="m-icon" aria-hidden="true">
            {menuItem.icon}
          </span>
          <span>{menuItem.label}</span>
          {!!menuItem.badge && <span className="badge">{menuItem.badge}</span>}
        </button>
      ))}
    </div>
  );
}

interface IMobileMenuProps {
  quests: TQuestProgress;
  unread: number;
  isMuted: boolean;
  isNotifyOn: boolean;
  onHotbar: (key: THotbarKey) => void;
  onInbox: () => void;
  onFeedback: () => void;
  onTour: () => void;
  onToggleSound: () => void;
  onToggleNotify: () => void;
  onClose: () => void;
  extra?: ReactNode;
}

export function MobileMenu({ quests, unread, isMuted, isNotifyOn, onHotbar, onInbox, onFeedback, onTour, onToggleSound, onToggleNotify, onClose, extra }: IMobileMenuProps) {
  const completedQuestCount = QUESTS.filter((quest) => (quests[quest.id] ?? 0) >= quest.goal).length;
  const closeMenuThen = (action: () => void) => () => {
    onClose();
    window.setTimeout(action, 0);
  };

  return (
    <Modal title="메뉴" sub="가고 싶은 곳이나 하고 싶은 걸 골라요" isSoft onClose={onClose}>
      <Grid
        items={[
          { icon: "✉️", label: "편지 쓰기", onClick: closeMenuThen(() => onHotbar("1")) },
          { icon: "🍾", label: "유리병", onClick: closeMenuThen(() => onHotbar("2")) },
          { icon: "📋", label: "게시판", onClick: closeMenuThen(() => onHotbar("3")) },
          { icon: "💗", label: "하트 보내기", onClick: closeMenuThen(() => onHotbar("4")) },
          { icon: "🎵", label: "노래", onClick: closeMenuThen(() => onHotbar("5")) },
          { icon: "🔮", label: "운세", onClick: closeMenuThen(() => onHotbar("6")) },
          { icon: "🗺️", label: "이동", onClick: closeMenuThen(() => onHotbar("7")) },
          { icon: "📮", label: "내 편지함", onClick: closeMenuThen(onInbox), badge: unread },
          { icon: "💬", label: "의견 남기기", onClick: closeMenuThen(onFeedback) },
        ]}
      />
      <details className="card" style={{ padding: "10px 12px" }}>
        <summary style={{ fontFamily: "var(--display)", fontSize: 16, cursor: "pointer" }}>
          오늘의 퀘스트 {completedQuestCount}/{QUESTS.length}
        </summary>
        <div style={{ marginTop: 8 }}>
          <QuestList progress={quests} />
        </div>
      </details>
      <div className="chips">
        <button type="button" className="btn small" onClick={onToggleSound} aria-pressed={!isMuted}>
          {isMuted ? "🔇 소리 꺼짐" : "🔊 소리 켜짐"}
        </button>
        <button type="button" className="btn small" onClick={onToggleNotify} aria-pressed={isNotifyOn}>
          {isNotifyOn ? "🔔 답장 알림 켜짐" : "🔕 답장 알림 켜기"}
        </button>
        <button type="button" className="btn small" onClick={closeMenuThen(onTour)}>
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

export function MobileChat({ lines, inputRef, onSend, onClose }: IMobileChatProps) {
  return (
    <Modal title="채팅" sub="지금 같은 장소에 있는 사람들과 이야기해요 (24시간 보관)" isSoft onClose={onClose}>
      <div className="m-chat">
        <ChatLines lines={lines} variant="bubbles" />
      </div>
      <div className="m-chat-input">
        <ChatInput inputRef={inputRef} onSend={onSend} onDone={() => {}} isMobile />
      </div>
    </Modal>
  );
}
