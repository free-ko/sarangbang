"use client";

import { useEffect, useState } from "react";
import { timeOfDay } from "./SkyBody";

const PHASE_CHECK_INTERVAL_MS = 60_000;

export type TDayPhase = ReturnType<typeof timeOfDay>;

export function useDayPhase() {
  const [dayPhase, setDayPhase] = useState<TDayPhase>("dusk");

  useEffect(function trackDayPhase() {
    const update = () => setDayPhase(timeOfDay());
    const firstTimerId = window.setTimeout(update, 0);
    const timerId = window.setInterval(update, PHASE_CHECK_INTERVAL_MS);
    return function stopTrackingDayPhase() {
      window.clearTimeout(firstTimerId);
      window.clearInterval(timerId);
    };
  }, []);

  return { data: { dayPhase } };
}
