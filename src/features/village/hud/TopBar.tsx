"use client";

import { useEffect, useState } from "react";

function useClock() {
  // 서버와 시각이 달라 hydration이 어긋나지 않게, 시계는 브라우저에서만 그려요
  const [text, setText] = useState("");
  useEffect(() => {
    const tick = () => {
      const d = new Date();
      const h = d.getHours();
      const m = String(d.getMinutes()).padStart(2, "0");
      const part = h < 6 ? "새벽" : h < 11 ? "아침" : h < 17 ? "낮" : h < 21 ? "저녁" : "밤";
      setText(`${part} ${h % 12 || 12}:${m}`);
    };
    tick();
    const id = window.setInterval(tick, 30000);
    return () => window.clearInterval(id);
  }, []);
  return text;
}

const SoundOn = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2B2A33" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 9h4l5-4v14l-5-4H4z" fill="#FFD27A" />
    <path d="M16 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12" />
  </svg>
);
const SoundOff = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2B2A33" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 9h4l5-4v14l-5-4H4z" fill="#D5DCE3" />
    <path d="M17 9l5 6M22 9l-5 6" />
  </svg>
);

type Props = {
  /** 예: 마을 주민 3명이 있어요 */
  peopleText: string;
  /** 예: 서울 맑음 12° (불러오기 전이면 null) */
  weatherText?: string | null;
  unread: number;
  muted: boolean;
  onInbox: () => void;
  onFeedback: () => void;
  onToggleSound: () => void;
};

export function TopBar({ peopleText, weatherText, unread, muted, onInbox, onFeedback, onToggleSound }: Props) {
  const clock = useClock();
  return (
    <div className="hud" style={{ right: 24, top: 20, display: "flex", alignItems: "center", gap: 10 }}>
      <div className="pill" style={{ background: "var(--ink)", color: "var(--white)", fontFamily: "var(--display)", fontSize: 15, padding: "0 14px", gap: 6 }}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="#FFD27A" aria-hidden="true">
          <path d="M20 15A8 8 0 0 1 9 4a8 8 0 1 0 11 11z" />
        </svg>
        <span>{clock}</span>
        {weatherText && <span style={{ fontFamily: "inherit", opacity: 0.9 }}>· {weatherText}</span>}
      </div>
      <div className="pill" style={{ background: "var(--paper)" }}>
        <span className="a-pulse" style={{ width: 9, height: 9, borderRadius: "50%", background: "var(--leaf)" }} />
        <span>{peopleText}</span>
      </div>
      <button type="button" className="pill" onClick={onInbox} style={{ position: "relative", height: 48, padding: "0 18px", background: "var(--rose)", color: "var(--white)", fontFamily: "var(--display)", fontSize: 16, cursor: "pointer" }}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="m3 7 9 6 9-6" />
        </svg>
        내 편지함
        {unread > 0 && <span className="badge">{unread}</span>}
      </button>
      <button type="button" className="pill" onClick={onFeedback} style={{ height: 48, padding: "0 14px", background: "var(--paper)", fontFamily: "var(--display)", fontSize: 15, cursor: "pointer", gap: 6 }}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2B2A33" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 5h16v11H9l-5 4z" fill="#CFE3FA" />
          <path d="M8 9h8M8 12h5" />
        </svg>
        의견 남기기
      </button>
      <button
        type="button"
        className="pill"
        onClick={onToggleSound}
        style={{ width: 48, height: 48, padding: 0, justifyContent: "center", background: "var(--paper)", cursor: "pointer" }}
        aria-label={muted ? "소리 켜기" : "소리 끄기"}
        aria-pressed={muted}
      >
        {muted ? <SoundOff /> : <SoundOn />}
      </button>
    </div>
  );
}

export function TitleCard() {
  return (
    <div className="hud card" style={{ left: 24, top: 20, display: "flex", alignItems: "center", gap: 12, padding: "10px 18px 10px 12px" }}>
      <svg width="34" height="34" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 21s-7-4.5-9.5-9A5.5 5.5 0 0 1 12 6a5.5 5.5 0 0 1 9.5 6c-2.5 4.5-9.5 9-9.5 9z" fill="#E8607A" stroke="#2B2A33" strokeWidth="1.6" />
      </svg>
      <div>
        <div style={{ fontFamily: "var(--display)", fontSize: 22, lineHeight: 1.1 }}>사랑방</div>
        <div style={{ fontSize: 13, color: "var(--ink-soft)" }}>사랑에 대한 고민을 편하게 나눠요</div>
      </div>
    </div>
  );
}
