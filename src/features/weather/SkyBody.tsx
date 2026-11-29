"use client";

import { useEffect, useState } from "react";
import type { TSky } from "./weather";

type TTimeOfDay = "day" | "dusk" | "night";

const KST_OFFSET_MS = 9 * 3600_000;
const MINUTES_PER_HOUR = 60;
const HOURS_PER_DAY = 24;
const DEV_PREVIEW_HOUR_PARAM = "hour";

const SUNRISE_HOUR = 6;
const DAY_START_HOUR = 7;
const DUSK_START_HOUR = 17;
const SUNSET_HOUR = 19;

const MS_PER_DAY = 86_400_000;
const REFERENCE_NEW_MOON_MS = Date.UTC(2000, 0, 6, 18, 14);
const SYNODIC_MONTH_DAYS = 29.530588853;
const FULL_MOON_PHASE = 0.5;

const CLOCK_REFRESH_MS = 60_000;
const ARC_START_X = 130;
const ARC_WIDTH = 1020;
const ARC_BASE_Y = 170;
const ARC_HEIGHT = 110;
const OVERCAST_OPACITY = 0.35;
const CLOUDY_OPACITY = 0.7;
const CLEAR_OPACITY = 1;
const SUN_RAY_COUNT = 8;
const MOON_RADIUS = 24;
const OVERCAST_SKIES: TSky[] = ["rain", "storm", "snow", "fog"];

function readDevPreviewHour(): number | null {
  if (process.env.NODE_ENV !== "development" || typeof window === "undefined") return null;
  const previewHour = new URLSearchParams(window.location.search).get(DEV_PREVIEW_HOUR_PARAM);
  if (previewHour === null || Number.isNaN(Number(previewHour))) return null;
  return Number(previewHour);
}

function getKstHours(date: Date) {
  const previewHour = readDevPreviewHour();
  if (previewHour !== null) return previewHour;
  const kstDate = new Date(date.getTime() + KST_OFFSET_MS);
  return kstDate.getUTCHours() + kstDate.getUTCMinutes() / MINUTES_PER_HOUR;
}

const isSunUp = (hours: number) => hours >= SUNRISE_HOUR && hours < SUNSET_HOUR;

export const isDaytime = (date = new Date()) => isSunUp(getKstHours(date));

export function timeOfDay(date = new Date()): TTimeOfDay {
  const hours = getKstHours(date);
  if (hours >= DAY_START_HOUR && hours < DUSK_START_HOUR) return "day";
  if ((hours >= DUSK_START_HOUR && hours < SUNSET_HOUR) || (hours >= SUNRISE_HOUR && hours < DAY_START_HOUR)) return "dusk";
  return "night";
}

function getMoonPhase(date: Date) {
  const daysSinceReference = (date.getTime() - REFERENCE_NEW_MOON_MS) / MS_PER_DAY;
  const phase = (daysSinceReference / SYNODIC_MONTH_DAYS) % 1;
  return phase < 0 ? phase + 1 : phase;
}

function getArcProgress(hours: number) {
  if (isSunUp(hours)) return (hours - SUNRISE_HOUR) / (SUNSET_HOUR - SUNRISE_HOUR);
  return ((hours - SUNSET_HOUR + HOURS_PER_DAY) % HOURS_PER_DAY) / (HOURS_PER_DAY - (SUNSET_HOUR - SUNRISE_HOUR));
}

function getSkyOpacity(sky: TSky | null) {
  if (sky && OVERCAST_SKIES.includes(sky)) return OVERCAST_OPACITY;
  if (sky === "cloudy") return CLOUDY_OPACITY;
  return CLEAR_OPACITY;
}

interface ISkyBodyProps {
  sky: TSky | null;
}

export function SkyBody({ sky }: ISkyBodyProps) {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(function followKstClock() {
    const refreshNow = () => setNow(new Date());
    const firstTimerId = window.setTimeout(refreshNow, 0);
    const intervalId = window.setInterval(refreshNow, CLOCK_REFRESH_MS);
    return function stopFollowingKstClock() {
      window.clearTimeout(firstTimerId);
      window.clearInterval(intervalId);
    };
  }, []);

  if (!now) return null;

  const hours = getKstHours(now);
  const arcProgress = getArcProgress(hours);
  const x = ARC_START_X + arcProgress * ARC_WIDTH;
  const y = ARC_BASE_Y - Math.sin(arcProgress * Math.PI) * ARC_HEIGHT;
  const opacity = getSkyOpacity(sky);

  if (isSunUp(hours)) {
    return (
      <svg className="abs sky-body" style={{ left: x - 45, top: y - 45, opacity }} width="90" height="90" viewBox="0 0 90 90" aria-label="해" role="img">
        <g className="sun-rays" stroke="#2B2A33" strokeWidth="2.5" strokeLinecap="round">
          {Array.from({ length: SUN_RAY_COUNT }, (_, index) => {
            const angle = (index * 2 * Math.PI) / SUN_RAY_COUNT;
            return <line key={index} x1={45 + Math.cos(angle) * 30} y1={45 + Math.sin(angle) * 30} x2={45 + Math.cos(angle) * 40} y2={45 + Math.sin(angle) * 40} />;
          })}
        </g>
        <circle cx="45" cy="45" r="22" fill="#FFD27A" stroke="#2B2A33" strokeWidth="2.5" />
      </svg>
    );
  }

  const moonPhase = getMoonPhase(now);
  const litFraction = (1 - Math.cos(2 * Math.PI * moonPhase)) / 2;
  const isWaxing = moonPhase < FULL_MOON_PHASE;
  const shadowOffsetX = (isWaxing ? -1 : 1) * 2 * MOON_RADIUS * litFraction;
  return (
    <svg className="abs sky-body" style={{ left: x - 32, top: y - 32, opacity }} width="64" height="64" viewBox="0 0 64 64" aria-label="달" role="img">
      <defs>
        <clipPath id="moon-clip">
          <circle cx="32" cy="32" r={MOON_RADIUS} />
        </clipPath>
      </defs>
      <circle cx="32" cy="32" r={MOON_RADIUS} fill="#FFF3B0" />
      <circle cx={32 + shadowOffsetX} cy="32" r={MOON_RADIUS + 0.5} fill="#3A3F66" opacity="0.85" clipPath="url(#moon-clip)" />
      <circle cx="32" cy="32" r={MOON_RADIUS} fill="none" stroke="#2B2A33" strokeWidth="2" />
    </svg>
  );
}
