import type { TSceneId } from "@/entities/scene";

type TFestiveMode = "none" | "december" | "christmas";

const KST_OFFSET_MS = 9 * 3600_000;
const DECEMBER_MONTH_INDEX = 11;
const CHRISTMAS_DAYS = [24, 25];
const DEV_PREVIEW_PARAM = "xmas";
const DEV_PREVIEW_CHRISTMAS = "25";
const DEV_PREVIEW_DECEMBER = "1";

const BULB_COLORS = ["#FF6B6B", "#FFD27A", "#7DD3A8", "#7FB2FF", "#F7A8D8"];
const BULB_COUNT = 22;
const BULBS_PER_SWAG = 11;
const LIGHTS_START_X = 20;
const LIGHTS_SPAN_X = 1240;
const SWAG_DEPTH = 26;

function readDevPreviewMode(): TFestiveMode | null {
  if (process.env.NODE_ENV !== "development" || typeof window === "undefined") return null;
  const previewValue = new URLSearchParams(window.location.search).get(DEV_PREVIEW_PARAM);
  if (previewValue === DEV_PREVIEW_CHRISTMAS) return "christmas";
  if (previewValue === DEV_PREVIEW_DECEMBER) return "december";
  return null;
}

export function festiveMode(now = new Date()): TFestiveMode {
  const previewMode = readDevPreviewMode();
  if (previewMode) return previewMode;
  const kstNow = new Date(now.getTime() + KST_OFFSET_MS);
  if (kstNow.getUTCMonth() !== DECEMBER_MONTH_INDEX) return "none";
  return CHRISTMAS_DAYS.includes(kstNow.getUTCDate()) ? "christmas" : "december";
}

interface IChristmasLightsProps {
  y: number;
}

function ChristmasLights({ y }: IChristmasLightsProps) {
  const bulbPoints = Array.from({ length: BULB_COUNT }, (_, index) => {
    const swagProgress = (index % BULBS_PER_SWAG) / (BULBS_PER_SWAG - 1);
    return {
      x: LIGHTS_START_X + (index * LIGHTS_SPAN_X) / (BULB_COUNT - 1),
      y: y + Math.sin(swagProgress * Math.PI) * SWAG_DEPTH,
    };
  });
  return (
    <svg className="abs" style={{ left: 0, top: 0, zIndex: 2940, pointerEvents: "none" }} width="1280" height={y + 60} aria-hidden="true">
      <path d={`M${bulbPoints.map((point) => `${point.x} ${point.y}`).join(" L")}`} fill="none" stroke="#2B2A33" strokeWidth="2" />
      {bulbPoints.map((point, index) => (
        <ellipse
          key={index}
          className="xmas-bulb"
          style={{ animationDelay: `${(index % 4) * 0.35}s` }}
          cx={point.x}
          cy={point.y + 8}
          rx="5"
          ry="7"
          fill={BULB_COLORS[index % BULB_COLORS.length]}
          stroke="#2B2A33"
          strokeWidth="1.5"
        />
      ))}
    </svg>
  );
}

interface IFestiveLayerProps {
  scene: TSceneId;
  mode: Exclude<TFestiveMode, "none">;
  isSnowing: boolean;
}

export function FestiveLayer({ scene, mode, isSnowing }: IFestiveLayerProps) {
  const isOutdoor = scene === "village" || scene === "street";
  if (!isOutdoor) return null;
  return (
    <div className="wx" aria-hidden="true" style={{ zIndex: 2945 }}>
      {!isSnowing && <div className="wx-fill wx-snow" style={{ opacity: 0.55 }} />}
      <ChristmasLights y={scene === "street" ? 60 : 96} />
      {scene === "street" && mode === "christmas" && (
        <div className="xmas-banner" style={{ left: 640, top: 18 }}>
          🎄 메리 크리스마스! 오늘은 소원 트리가 더 반짝여요 🎄
        </div>
      )}
    </div>
  );
}
