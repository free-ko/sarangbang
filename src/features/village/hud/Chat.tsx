"use client";

import { useEffect, useRef, type KeyboardEvent, type Ref } from "react";

const NOTICE_KIND = "알림";
const CHAT_MAX_LENGTH = 40;

export interface IChatLine {
  id: number;
  kind: string;
  text: string;
}

interface IChatLinesProps {
  lines: IChatLine[];
}

export function ChatLines({ lines }: IChatLinesProps) {
  const chatLogRef = useRef<HTMLDivElement>(null);

  useEffect(
    function scrollToLatestLine() {
      const chatLog = chatLogRef.current;
      if (chatLog) chatLog.scrollTop = chatLog.scrollHeight;
    },
    [lines],
  );

  return (
    <div ref={chatLogRef} className="chat-log">
      {lines.map((chatLine) => (
        <div key={chatLine.id} style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
          <span className={chatLine.kind === NOTICE_KIND ? "tag-n" : "tag-v"}>[{chatLine.kind}]</span> {chatLine.text}
        </div>
      ))}
    </div>
  );
}

interface IChatInputProps {
  inputRef?: Ref<HTMLInputElement>;
  onSend: (text: string) => void;
  onDone: () => void;
  isMobile?: boolean;
}

export function ChatInput({ inputRef, onSend, onDone, isMobile = false }: IChatInputProps) {
  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape") {
      event.currentTarget.blur();
      onDone();
      return;
    }
    // [주의]: 한글 조합 중 Enter까지 처리하면 같은 채팅이 두 번 보내져요.
    if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
    event.preventDefault();
    const text = event.currentTarget.value.trim();
    if (text) onSend(text);
    event.currentTarget.value = "";
    event.currentTarget.blur();
    onDone();
  };

  return (
    <input
      ref={inputRef}
      type="text"
      maxLength={CHAT_MAX_LENGTH}
      placeholder="채팅하기"
      aria-label="채팅 입력"
      autoComplete="off"
      onKeyDown={handleKeyDown}
      style={isMobile ? { fontSize: 16 } : undefined}
    />
  );
}

interface IChatBoxProps extends Omit<IChatInputProps, "mobile"> {
  lines: IChatLine[];
}

export function ChatBox({ lines, ...chatInputProps }: IChatBoxProps) {
  return (
    <div className="hud hud-opt chat" style={{ left: 24, bottom: 20, width: 300, boxSizing: "border-box", padding: "10px 12px" }}>
      <div aria-live="polite">
        <ChatLines lines={lines} />
      </div>
      <label style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 6, padding: "4px 8px", background: "rgba(255,255,255,.14)", borderRadius: 8, color: "#E4E2EA" }}>
        <span className="key" style={{ fontSize: 11 }}>
          Enter
        </span>
        <ChatInput {...chatInputProps} />
      </label>
    </div>
  );
}
