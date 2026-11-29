"use client";

import { useEffect, useState } from "react";
import type { TWeatherId } from "@/features/fortune";

// [정책]: 위치는 팀이 모이는 서울로 고정해요. 위치 권한을 묻지 않고 사용자 정보도 보내지 않아요. (D-08)
// [백엔드]: Open-Meteo는 키 없이 쓰는 공개 API라서 브라우저에서 바로 불러요.
const SEOUL_WEATHER_API_URL =
  "https://api.open-meteo.com/v1/forecast?latitude=37.5665&longitude=126.978&current=temperature_2m,weather_code,is_day,wind_speed_10m&wind_speed_unit=ms&timezone=Asia%2FSeoul";
const REFRESH_MS = 15 * 60_000;

export type TSky = "clear" | "cloudy" | "fog" | "rain" | "snow" | "storm";

export interface IWeather {
  sky: TSky;
  isDay: boolean;
  temp: number;
  label: string;
  fortune: TWeatherId;
}

interface IOpenMeteoResponse {
  current?: { temperature_2m: number; weather_code: number; is_day: number; wind_speed_10m: number };
}

const SKIES: TSky[] = ["clear", "cloudy", "fog", "rain", "snow", "storm"];

const WMO_CLEAR_MAX = 1;
const WMO_PARTLY_CLOUDY = 2;
const WMO_CLOUDY_MAX = 3;
const WMO_FOG_CODES = [45, 48];
const WMO_SNOW_MIN = 71;
const WMO_SNOW_MAX = 77;
const WMO_SNOW_SHOWER_CODES = [85, 86];
const WMO_THUNDERSTORM_MIN = 95;
const WMO_IS_DAY = 1;

const WINDY_SPEED_MS = 8;

const SKY_LABELS: Record<TSky, string> = { clear: "맑음", cloudy: "흐림", fog: "안개", rain: "비", snow: "눈", storm: "천둥번개" };
const PARTLY_CLOUDY_LABEL = "구름 조금";

const DEV_PREVIEW_WEATHER_CODES: Record<TSky, number> = { clear: 0, cloudy: 3, fog: 45, rain: 63, snow: 73, storm: 95 };
const DEV_PREVIEW_TEMPERATURE = 12;
const DEV_PREVIEW_WIND_SPEED = 2;

export function skyOf(code: number): TSky {
  if (code <= WMO_CLEAR_MAX) return "clear";
  if (code <= WMO_CLOUDY_MAX) return "cloudy";
  if (WMO_FOG_CODES.includes(code)) return "fog";
  if ((code >= WMO_SNOW_MIN && code <= WMO_SNOW_MAX) || WMO_SNOW_SHOWER_CODES.includes(code)) return "snow";
  if (code >= WMO_THUNDERSTORM_MIN) return "storm";
  return "rain";
}

function toFortuneWeather(sky: TSky, windSpeed: number): TWeatherId {
  if (sky === "rain" || sky === "storm") return "비";
  if (sky === "snow") return "눈";
  if (windSpeed >= WINDY_SPEED_MS) return "바람";
  if (sky === "clear") return "맑음";
  return "흐림";
}

interface IToWeatherParams {
  code: number;
  isDay: boolean;
  temperature: number;
  windSpeed: number;
}

function toWeather({ code, isDay, temperature, windSpeed }: IToWeatherParams): IWeather {
  const sky = skyOf(code);
  const label = code === WMO_PARTLY_CLOUDY ? PARTLY_CLOUDY_LABEL : SKY_LABELS[sky];
  return { sky, isDay, temp: Math.round(temperature), label, fortune: toFortuneWeather(sky, windSpeed) };
}

function readDevPreviewWeather(): IWeather | null {
  if (process.env.NODE_ENV !== "development") return null;
  const searchParams = new URLSearchParams(window.location.search);
  const sky = searchParams.get("sky") as TSky | null;
  if (!sky || !SKIES.includes(sky)) return null;
  return toWeather({
    code: DEV_PREVIEW_WEATHER_CODES[sky],
    isDay: searchParams.get("night") !== "1",
    temperature: DEV_PREVIEW_TEMPERATURE,
    windSpeed: DEV_PREVIEW_WIND_SPEED,
  });
}

export function useWeather(): IWeather | null {
  const [weather, setWeather] = useState<IWeather | null>(null);

  useEffect(function pollSeoulWeather() {
    let isCancelled = false;
    const loadWeather = async () => {
      const previewWeather = readDevPreviewWeather();
      if (previewWeather) {
        setWeather(previewWeather);
        return;
      }
      try {
        const response = await fetch(SEOUL_WEATHER_API_URL);
        if (!response.ok) return;
        const { current } = (await response.json()) as IOpenMeteoResponse;
        if (isCancelled || !current) return;
        setWeather(
          toWeather({
            code: current.weather_code,
            isDay: current.is_day === WMO_IS_DAY,
            temperature: current.temperature_2m,
            windSpeed: current.wind_speed_10m,
          }),
        );
      } catch {
        // [정책]: 날씨를 받지 못해도 마을 배경은 그대로 보여 줘요.
      }
    };
    void loadWeather();
    const intervalId = window.setInterval(loadWeather, REFRESH_MS);
    return function stopPollingSeoulWeather() {
      isCancelled = true;
      window.clearInterval(intervalId);
    };
  }, []);

  return weather;
}
