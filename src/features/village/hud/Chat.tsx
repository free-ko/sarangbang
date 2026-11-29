"use client";

import { useEffect, useRef, type KeyboardEvent, type Ref } from "react";

export interface IChatLine { id: number; kind: string; text: string }

/** 채팅 줄. 4줄 높이로 보이고 위로 스크롤하면 지난 대화(최근 24시간, 50줄)를 볼 수 있어요. 새 줄이 오면 맨 아래로 내려가요 */
export function ChatLines({ lines }: { lines: IChatLine[] }) {
  const boxRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = boxRef.current;
    if (box) box.scrollTop = box.scrollHeight;
  }, [lines]);
  return (
    <div ref={boxRef} className="chat-log">
      {lines.map((l) => (
        <div key={l.id} style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
          <span className={l.kind === "알림" ? "tag-n" : "tag-v"}>[{l.kind}]</span> {l.text}
        </div>
      ))}
    </div>
  );
}

interface IChatInputProps {
  inputRef?: Ref<HTMLInputElement>;
  onSend: (text: string) => void;
  /** 보내거나 ESC를 누른 뒤 마을로 포커스를 돌려요 */
  onDone: () => void;
}

/** 채팅 입력. 한글 조합 중 Enter는 무시해서 두 번 보내지지 않게 해요 (PRD 12. 출시 전 확인 목록) */
export function ChatInput({ inputRef, onSend, onDone, mobile = false }: IChatInputProps & { mobile?: boolean }) {
  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") {
      e.currentTarget.blur();
      onDone();
      return;
    }
    if (e.key !== "Enter" || e.nativeEvent.isComposing) return;
    e.preventDefault();
    const text = e.currentTarget.value.trim();
    if (text) onSend(text);
    e.currentTarget.value = "";
    e.currentTarget.blur();
    onDone();
  };

  return (
    <input
      ref={inputRef}
      type="text"
      maxLength={40}
      placeholder="채팅하기"
      aria-label="채팅 입력"
      autoComplete="off"
      onKeyDown={onKeyDown}
      style={mobile ? { fontSize: 16 } : undefined}
    />
  );
}

export function ChatBox({ lines, ...input }: IChatInputProps & { lines: IChatLine[] }) {
  return (
    <div className="hud hud-opt chat" style={{ left: 24, bottom: 20, width: 300, boxSizing: "border-box", padding: "10px 12px" }}>
      <div aria-live="polite">
        <ChatLines lines={lines} />
      </div>
      <label style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 6, padding: "4px 8px", background: "rgba(255,255,255,.14)", borderRadius: 8, color: "#E4E2EA" }}>
        <span className="key" style={{ fontSize: 11 }}>
          Enter
        </span>
        <ChatInput {...input} />
      </label>
    </div>
  );
}
