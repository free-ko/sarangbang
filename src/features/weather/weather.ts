"use client";

import { useEffect, useState } from "react";
import type { TWeatherId } from "@/features/fortune";

// 지금 날씨 (D-08 날씨 API). Open-Meteo는 키 없이 쓰는 공개 API라서 브라우저에서 바로 불러요.
// 위치는 팀이 모이는 서울로 고정해요. 위치 권한을 묻지 않고, 사용자 정보도 보내지 않아요.
const URL_ =
  "https://api.open-meteo.com/v1/forecast?latitude=37.5665&longitude=126.978&current=temperature_2m,weather_code,is_day,wind_speed_10m&wind_speed_unit=ms&timezone=Asia%2FSeoul";
const REFRESH_MS = 15 * 60_000;

export type TSky = "clear" | "cloudy" | "fog" | "rain" | "snow" | "storm";

export interface IWeather {
  sky: TSky;
  isDay: boolean;
  temp: number;
  /** 화면에 보이는 이름 (맑음 · 흐림 · 비 …) */
  label: string;
  /** 사랑 운세에서 쓰는 날씨 (맑음 · 흐림 · 비 · 눈 · 바람) */
  fortune: TWeatherId;
}

const SKIES: TSky[] = ["clear", "cloudy", "fog", "rain", "snow", "storm"];

/** WMO 날씨 코드 → 하늘 모양 */
export function skyOf(code: number): TSky {
  if (code <= 1) return "clear";
  if (code <= 3) return "cloudy";
  if (code === 45 || code === 48) return "fog";
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return "snow";
  if (code >= 95) return "storm";
  return "rain";
}

const LABEL: Record<TSky, string> = { clear: "맑음", cloudy: "흐림", fog: "안개", rain: "비", snow: "눈", storm: "천둥번개" };

export function toWeather(code: number, isDay: boolean, temp: number, wind: number): IWeather {
  const sky = skyOf(code);
  const label = code === 2 ? "구름 조금" : LABEL[sky];
  const fortune: TWeatherId = sky === "rain" || sky === "storm" ? "비" : sky === "snow" ? "눈" : wind >= 8 ? "바람" : sky === "clear" ? "맑음" : "흐림";
  return { sky, isDay, temp: Math.round(temp), label, fortune };
}

/** 개발 미리보기에서 ?sky=rain&night=1 로 날씨를 바꿔 볼 수 있어요 */
function devOverride(): IWeather | null {
  if (process.env.NODE_ENV !== "development") return null;
  const q = new URLSearchParams(window.location.search);
  const sky = q.get("sky") as TSky | null;
  if (!sky || !SKIES.includes(sky)) return null;
  const code = { clear: 0, cloudy: 3, fog: 45, rain: 63, snow: 73, storm: 95 }[sky];
  return toWeather(code, q.get("night") !== "1", 12, 2);
}

/** 지금 서울 날씨. 불러오기 전이나 실패하면 null이에요 (배경은 그대로 둬요) */
export function useWeather(): IWeather | null {
  const [w, setW] = useState<IWeather | null>(null);
  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      const forced = devOverride();
      if (forced) return setW(forced);
      try {
        const res = await fetch(URL_);
        if (!res.ok) return;
        const j = (await res.json()) as { current?: { temperature_2m: number; weather_code: number; is_day: number; wind_speed_10m: number } };
        const c = j.current;
        if (!cancelled && c) setW(toWeather(c.weather_code, c.is_day === 1, c.temperature_2m, c.wind_speed_10m));
      } catch {
        // 날씨를 못 받아도 마을은 그대로 보여요
      }
    };
    void load();
    const id = window.setInterval(load, REFRESH_MS);
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, []);
  return w;
}
