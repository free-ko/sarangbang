import type { IWeather } from "./weather";

const Cloud = ({ left, top, scale = 1, delay = 0, dark = false }: { left: number; top: number; scale?: number; delay?: number; dark?: boolean }) => (
  <svg className="abs a-cloud" style={{ left, top, width: 120 * scale, opacity: 0.9, animationDuration: "70s", animationDelay: `${delay}s` }} viewBox="0 0 120 50" aria-hidden="true">
    <path d="M20 44 a16 16 0 0 1 4 -31 a22 22 0 0 1 40 -4 a18 18 0 0 1 32 12 a12 12 0 0 1 4 23 z" fill={dark ? "#B9C0C8" : "#FFFFFF"} stroke="#2B2A33" strokeWidth="2.5" strokeLinejoin="round" />
  </svg>
);

/**
 * 바깥 장면(마을 · 번화가) 위에 지금 날씨를 겹쳐 그려요. 클릭을 막지 않고, 캐릭터보다 위 · HUD보다 아래예요.
 * 밤이면 어둡게, 비 · 눈 · 천둥번개는 움직이는 효과로 보여요. 움직임 줄이기 설정이면 효과가 멈춰요.
 * 해 · 달은 SkyBody가 실제 시각으로 그려요.
 */
export function WeatherLayer({ weather }: { weather: IWeather }) {
  const { sky, isDay } = weather;
  const grey = sky === "cloudy" || sky === "rain" || sky === "storm" || sky === "snow";
  return (
    <div className="wx" aria-hidden="true">
      {(grey || sky === "fog") && (
        <>
          <Cloud left={200} top={60} scale={1.4} dark={sky !== "snow"} />
          <Cloud left={620} top={30} scale={1.2} delay={-25} dark={sky !== "snow"} />
          <Cloud left={950} top={90} scale={1.5} delay={-50} dark={sky !== "snow"} />
        </>
      )}
      {grey && <div className="wx-fill" style={{ background: sky === "snow" ? "rgba(230,236,245,.18)" : "rgba(90,100,115,.22)" }} />}
      {sky === "fog" && <div className="wx-fill wx-fog" />}
      {!isDay && <div className="wx-fill" style={{ background: "rgba(24,28,70,.38)" }} />}
      {(sky === "rain" || sky === "storm") && <div className="wx-fill wx-rain" />}
      {sky === "snow" && <div className="wx-fill wx-snow" />}
      {sky === "storm" && <div className="wx-fill wx-flash" />}
    </div>
  );
}
