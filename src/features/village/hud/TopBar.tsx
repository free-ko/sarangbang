"use client";

import { useEffect, useState } from "react";

const CLOCK_REFRESH_MS = 30_000;
const HOURS_PER_HALF_DAY = 12;

const DAY_PARTS = [
  { untilHour: 6, label: "새벽" },
  { untilHour: 11, label: "아침" },
  { untilHour: 17, label: "낮" },
  { untilHour: 21, label: "저녁" },
];
const NIGHT_LABEL = "밤";

function getDayPartLabel(hour: number) {
  const dayPart = DAY_PARTS.find(({ untilHour }) => hour < untilHour);
  if (!dayPart) return NIGHT_LABEL;
  return dayPart.label;
}

function formatClockText(now: Date) {
  const hour = now.getHours();
  const minuteText = String(now.getMinutes()).padStart(2, "0");
  const twelveHour = hour % HOURS_PER_HALF_DAY || HOURS_PER_HALF_DAY;
  return `${getDayPartLabel(hour)} ${twelveHour}:${minuteText}`;
}

export function useClock() {
  // [주의]: 시각을 서버에서 그리면 브라우저 시각과 달라 hydration 오류가 나요. 그래서 처음 값은 비워 두고 effect에서 채워요.
  const [clockText, setClockText] = useState<string>("");

  useEffect(function startClock() {
    const updateClockText = () => setClockText(formatClockText(new Date()));
    updateClockText();
    const timerId = window.setInterval(updateClockText, CLOCK_REFRESH_MS);
    return function stopClock() {
      window.clearInterval(timerId);
    };
  }, []);

  return clockText;
}

export const SoundOn = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2B2A33" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 9h4l5-4v14l-5-4H4z" fill="#FFD27A" />
    <path d="M16 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12" />
  </svg>
);
export const SoundOff = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2B2A33" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 9h4l5-4v14l-5-4H4z" fill="#D5DCE3" />
    <path d="M17 9l5 6M22 9l-5 6" />
  </svg>
);

interface ITopBarProps {
  peopleText: string;
  unread: number;
  onInbox: () => void;
}

export function TopBar({ peopleText, unread, onInbox }: ITopBarProps) {
  return (
    <div className="hud" style={{ right: 24, top: 20, display: "flex", alignItems: "center", gap: 10 }}>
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
    </div>
  );
}
