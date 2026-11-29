"use client";

import { useEffect, useState } from "react";
import type { TSky } from "./weather";

/** 한국 시간(시 단위, 소수 포함). 개발 미리보기에서는 ?hour=10.5 처럼 시각을 바꿔 볼 수 있어요 */
function kstHours(d: Date) {
  if (process.env.NODE_ENV === "development" && typeof window !== "undefined") {
    const q = new URLSearchParams(window.location.search).get("hour");
    if (q !== null && !Number.isNaN(Number(q))) return Number(q);
  }
  const k = new Date(d.getTime() + 9 * 3600_000);
  return k.getUTCHours() + k.getUTCMinutes() / 60;
}

/** 해는 6시에 떠서 19시에 져요 (한국 시간) */
const SUNRISE = 6;
const SUNSET = 19;

export const isDaytime = (d = new Date()) => {
  const h = kstHours(d);
  return h >= SUNRISE && h < SUNSET;
};

/** 하늘 색 시간대: 낮(7~17시) · 저녁(17~19시, 해 뜰 무렵 6~7시) · 밤 */
export function timeOfDay(d = new Date()): "day" | "dusk" | "night" {
  const h = kstHours(d);
  if (h >= 7 && h < 17) return "day";
  if ((h >= 17 && h < SUNSET) || (h >= SUNRISE && h < 7)) return "dusk";
  return "night";
}

/** 달의 위상 0~1 (0 = 그믐 · 0.5 = 보름). 2000-01-06 18:14 UTC 신월 기준, 삭망월 29.53일 */
function moonPhase(d: Date) {
  const days = (d.getTime() - Date.UTC(2000, 0, 6, 18, 14)) / 86_400_000;
  const p = (days / 29.530588853) % 1;
  return p < 0 ? p + 1 : p;
}

/**
 * 하늘의 해 · 달. 실제 한국 시각을 1분마다 확인해서, 낮에는 해가 왼쪽에서 오른쪽으로 하늘을 가로지르고
 * 밤에는 오늘 위상의 달이 떠요. 비 · 눈 · 안개면 구름 뒤라 흐리게 보여요.
 */
export function SkyBody({ sky }: { sky: TSky | null }) {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const tick = () => setNow(new Date());
    const first = window.setTimeout(tick, 0);
    const id = window.setInterval(tick, 60_000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(id);
    };
  }, []);
  if (!now) return null;

  const h = kstHours(now);
  const day = h >= SUNRISE && h < SUNSET;
  // 떠 있는 동안 0 → 1
  const t = day ? (h - SUNRISE) / (SUNSET - SUNRISE) : ((h - SUNSET + 24) % 24) / (24 - (SUNSET - SUNRISE));
  const x = 130 + t * 1020;
  const y = 170 - Math.sin(t * Math.PI) * 110;
  const dim = sky === "rain" || sky === "storm" || sky === "snow" || sky === "fog" ? 0.35 : sky === "cloudy" ? 0.7 : 1;

  if (day) {
    return (
      <svg className="abs sky-body" style={{ left: x - 45, top: y - 45, opacity: dim }} width="90" height="90" viewBox="0 0 90 90" aria-label="해" role="img">
        <g className="sun-rays" stroke="#2B2A33" strokeWidth="2.5" strokeLinecap="round">
          {Array.from({ length: 8 }, (_, i) => {
            const a = (i * Math.PI) / 4;
            return <line key={i} x1={45 + Math.cos(a) * 30} y1={45 + Math.sin(a) * 30} x2={45 + Math.cos(a) * 40} y2={45 + Math.sin(a) * 40} />;
          })}
        </g>
        <circle cx="45" cy="45" r="22" fill="#FFD27A" stroke="#2B2A33" strokeWidth="2.5" />
      </svg>
    );
  }

  const p = moonPhase(now);
  const lit = (1 - Math.cos(2 * Math.PI * p)) / 2; // 밝은 비율
  const waxing = p < 0.5;
  const r = 24;
  // 그림자 원을 옆으로 밀어서 위상을 그려요 (보름이면 완전히 비켜나요)
  const dx = (waxing ? -1 : 1) * 2 * r * lit;
  return (
    <svg className="abs sky-body" style={{ left: x - 32, top: y - 32, opacity: dim }} width="64" height="64" viewBox="0 0 64 64" aria-label="달" role="img">
      <defs>
        <clipPath id="moon-clip">
          <circle cx="32" cy="32" r={r} />
        </clipPath>
      </defs>
      <circle cx="32" cy="32" r={r} fill="#FFF3B0" />
      <circle cx={32 + dx} cy="32" r={r + 0.5} fill="#3A3F66" opacity="0.85" clipPath="url(#moon-clip)" />
      <circle cx="32" cy="32" r={r} fill="none" stroke="#2B2A33" strokeWidth="2" />
    </svg>
  );
}
