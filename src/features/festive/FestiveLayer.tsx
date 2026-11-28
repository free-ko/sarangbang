import type { SceneId } from "@/features/village/world/constants";

/** 12월이면 크리스마스 분위기예요. 개발 미리보기는 ?xmas=1(12월) · ?xmas=25(성탄절)로 볼 수 있어요 */
export function festiveMode(now = new Date()): "none" | "december" | "christmas" {
  if (process.env.NODE_ENV === "development" && typeof window !== "undefined") {
    const q = new URLSearchParams(window.location.search).get("xmas");
    if (q === "25") return "christmas";
    if (q === "1") return "december";
  }
  const kst = new Date(now.getTime() + 9 * 3600_000);
  if (kst.getUTCMonth() !== 11) return "none";
  const d = kst.getUTCDate();
  return d === 24 || d === 25 ? "christmas" : "december";
}

const BULBS = ["#FF6B6B", "#FFD27A", "#7DD3A8", "#7FB2FF", "#F7A8D8"];

/** 장면 위쪽을 가로지르는 꼬마전구 줄 */
function Lights({ y }: { y: number }) {
  const n = 22;
  const pts = Array.from({ length: n }, (_, i) => {
    const x = 20 + (i * 1240) / (n - 1);
    const t = (i % 11) / 10;
    return { x, y: y + Math.sin(t * Math.PI) * 26 };
  });
  return (
    <svg className="abs" style={{ left: 0, top: 0, zIndex: 2940, pointerEvents: "none" }} width="1280" height={y + 60} aria-hidden="true">
      <path d={`M${pts.map((p) => `${p.x} ${p.y}`).join(" L")}`} fill="none" stroke="#2B2A33" strokeWidth="2" />
      {pts.map((p, i) => (
        <ellipse key={i} className="xmas-bulb" style={{ animationDelay: `${(i % 4) * 0.35}s` }} cx={p.x} cy={p.y + 8} rx="5" ry="7" fill={BULBS[i % BULBS.length]} stroke="#2B2A33" strokeWidth="1.5" />
      ))}
    </svg>
  );
}

/**
 * 크리스마스 연출 (12월 한 달): 바깥 장면에 꼬마전구 줄과 가벼운 눈.
 * 성탄절(24 · 25일) 소원 트리 광장에는 "메리 크리스마스" 현수막이 걸려요.
 */
export function FestiveLayer({ scene, mode, snowing }: { scene: SceneId; mode: "december" | "christmas"; snowing: boolean }) {
  const outdoor = scene === "village" || scene === "street" || scene === "tree";
  if (!outdoor) return null;
  return (
    <div className="wx" aria-hidden="true" style={{ zIndex: 2945 }}>
      {!snowing && <div className="wx-fill wx-snow" style={{ opacity: 0.55 }} />}
      <Lights y={scene === "street" ? 60 : 96} />
      {scene === "tree" && mode === "christmas" && (
        <div className="xmas-banner" style={{ left: 640, top: 18 }}>
          🎄 메리 크리스마스! 오늘은 소원 트리가 더 반짝여요 🎄
        </div>
      )}
    </div>
  );
}
