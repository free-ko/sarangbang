import type { IWeather } from "./weather";

interface ICloudProps {
  left: number;
  top: number;
  scale?: number;
  delay?: number;
  isDark?: boolean;
}

const Cloud = ({ left, top, scale = 1, delay = 0, isDark = false }: ICloudProps) => (
  <svg className="abs a-cloud" style={{ left, top, width: 120 * scale, opacity: 0.9, animationDuration: "70s", animationDelay: `${delay}s` }} viewBox="0 0 120 50" aria-hidden="true">
    <path d="M20 44 a16 16 0 0 1 4 -31 a22 22 0 0 1 40 -4 a18 18 0 0 1 32 12 a12 12 0 0 1 4 23 z" fill={isDark ? "#B9C0C8" : "#FFFFFF"} stroke="#2B2A33" strokeWidth="2.5" strokeLinejoin="round" />
  </svg>
);

interface IWeatherLayerProps {
  weather: IWeather;
}

export function WeatherLayer({ weather }: IWeatherLayerProps) {
  const { sky, isDay } = weather;
  const isOvercast = sky === "cloudy" || sky === "rain" || sky === "storm" || sky === "snow";
  const isDarkCloud = sky !== "snow";
  return (
    <div className="wx" aria-hidden="true">
      {(isOvercast || sky === "fog") && (
        <>
          <Cloud left={200} top={60} scale={1.4} isDark={isDarkCloud} />
          <Cloud left={620} top={30} scale={1.2} delay={-25} isDark={isDarkCloud} />
          <Cloud left={950} top={90} scale={1.5} delay={-50} isDark={isDarkCloud} />
        </>
      )}
      {isOvercast && <div className="wx-fill" style={{ background: sky === "snow" ? "rgba(230,236,245,.18)" : "rgba(90,100,115,.22)" }} />}
      {sky === "fog" && <div className="wx-fill wx-fog" />}
      {!isDay && <div className="wx-fill" style={{ background: "rgba(24,28,70,.38)" }} />}
      {(sky === "rain" || sky === "storm") && <div className="wx-fill wx-rain" />}
      {sky === "snow" && <div className="wx-fill wx-snow" />}
      {sky === "storm" && <div className="wx-fill wx-flash" />}
    </div>
  );
}
