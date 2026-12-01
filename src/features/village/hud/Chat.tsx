"use client";

import { useEffect, useRef, useState, type FormEvent, type Ref } from "react";

export const NOTICE_KIND = "알림";
const CHAT_MAX_LENGTH = 40;
const AUTHOR_COLORS = ["#F2B640", "#9FD7A8", "#8FB8F2", "#F7A8BE", "#C6A8F2"] as const;

export interface IChatLine {
  id: number;
  kind: string;
  text: string;
  author?: string;
  isMine?: boolean;
}

export function authorColor(author: string) {
  let hash = 0;
  for (const character of author) hash = (hash * 31 + character.charCodeAt(0)) % AUTHOR_COLORS.length;
  return AUTHOR_COLORS[hash];
}

export const chatLineText = (chatLine: IChatLine) => (chatLine.author ? `${chatLine.author}: ${chatLine.text}` : chatLine.text);

interface IChatLinesProps {
  lines: IChatLine[];
  variant?: "panel" | "bubbles";
}

export function ChatLines({ lines, variant = "panel" }: IChatLinesProps) {
  const chatLogRef = useRef<HTMLDivElement>(null);

  useEffect(
    function scrollToLatestLine() {
      const chatLog = chatLogRef.current;
      if (chatLog) chatLog.scrollTop = chatLog.scrollHeight;
    },
    [lines],
  );

  return (
    <div ref={chatLogRef} className={`chat-log chat-log-${variant}`}>
      {lines.length === 0 && <p className="chat-empty">아직 조용해요. 먼저 인사해 볼까요?</p>}
      {lines.map((chatLine) => {
        if (!chatLine.author) {
          return (
            <div key={chatLine.id} className="chat-notice">
              <span className={chatLine.kind === NOTICE_KIND ? "tag-n" : "tag-v"}>{chatLine.kind}</span> {chatLine.text}
            </div>
          );
        }
        return (
          <div key={chatLine.id} className={`chat-message${chatLine.isMine ? " mine" : ""}`}>
            <b className="chat-author" style={chatLine.isMine ? undefined : { color: authorColor(chatLine.author) }}>
              {chatLine.author}
            </b>
            <span className="chat-text">{chatLine.text}</span>
          </div>
        );
      })}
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
  const [text, setText] = useState<string>("");

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const message = text.trim();
    if (message) onSend(message);
    setText("");
    if (!isMobile) onDone();
  };

  return (
    <form className="chat-form" onSubmit={handleSubmit}>
      {!isMobile && (
        <span className="key" style={{ fontSize: 11 }}>
          Enter
        </span>
      )}
      <input
        ref={inputRef}
        type="text"
        maxLength={CHAT_MAX_LENGTH}
        placeholder="같은 장소 사람들에게 말 걸기"
        aria-label="채팅 입력"
        autoComplete="off"
        enterKeyHint="send"
        value={text}
        onChange={(event) => setText(event.target.value)}
        onKeyDown={(event) => {
          if (event.key !== "Escape") return;
          event.currentTarget.blur();
          onDone();
        }}
        style={isMobile ? { fontSize: 16 } : undefined}
      />
      {text.length > 0 && (
        <span className="chat-count" aria-hidden="true">
          {text.length}/{CHAT_MAX_LENGTH}
        </span>
      )}
      <button type="submit" className="chat-send" aria-label="보내기" disabled={!text.trim()}>
        ↑
      </button>
    </form>
  );
}

interface IChatBoxProps extends Omit<IChatInputProps, "isMobile"> {
  lines: IChatLine[];
}

export function ChatBox({ lines, ...chatInputProps }: IChatBoxProps) {
  return (
    <div className="hud hud-opt chat chat-box">
      <div aria-live="polite">
        <ChatLines lines={lines} />
      </div>
      <ChatInput {...chatInputProps} />
    </div>
  );
}
