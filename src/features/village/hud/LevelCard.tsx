import { CharacterSvg } from "@/shared/character/CharacterSvg";
import { levelOf, nextOf } from "@/features/growth/levels";

/** 레벨 · 사랑 진행 막대. 넓은 화면 HUD와 좁은 화면 카드가 같이 써요 */
export function LevelSummary({ love, color }: { love: number; color: string }) {
  const l = levelOf(love);
  const n = nextOf(l);
  const pct = n ? Math.max(0, Math.min(100, ((love - l.need) / (n.need - l.need)) * 100)) : 100;

  return (
    <>
      <div style={{ width: 56, height: 56, flex: "none", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--rose-soft)", border: "2px solid var(--ink)", borderRadius: 14, overflow: "hidden" }}>
        <CharacterSvg level={l.lv} color={color} width={44} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 8 }}>
          <span style={{ fontFamily: "var(--display)", fontSize: 16, whiteSpace: "nowrap" }}>
            Lv.{l.lv} {l.name}
          </span>
          <span style={{ fontSize: 12, color: "var(--ink-soft)", whiteSpace: "nowrap" }}>
            {n ? `사랑 ${love} / ${n.need}` : `사랑 ${love}`}
          </span>
        </div>
        <div className="bar" style={{ marginTop: 6 }}>
          <div style={{ width: `${pct}%` }} />
        </div>
        <div style={{ marginTop: 6, fontSize: 12, color: "var(--ink-soft)" }}>
          {n ? `사랑 ${n.need - love}개를 더 먹으면 쑥 자라요` : "가장 높은 단계까지 자랐어요"}
        </div>
      </div>
    </>
  );
}

export function LevelCard({ love, color }: { love: number; color: string }) {
  return (
    <div className="hud hud-opt card" style={{ left: 24, top: 108, width: 290, boxSizing: "border-box", padding: "12px 14px", display: "flex", gap: 12, alignItems: "center" }}>
      <LevelSummary love={love} color={color} />
    </div>
  );
}

/** 왼쪽 위 작은 레벨 표시. 누르면 사랑방 주인 창처럼 자세한 성장 단계를 볼 수 있어요 */
export function LevelChip({ love, color, onOpen }: { love: number; color: string; onOpen: () => void }) {
  const l = levelOf(love);
  const n = nextOf(l);
  const pct = n ? Math.max(0, Math.min(100, ((love - l.need) / (n.need - l.need)) * 100)) : 100;
  return (
    <button
      type="button"
      className="hud card"
      onClick={onOpen}
      aria-label={`Lv.${l.lv} ${l.name}, 사랑 ${love}. 성장 단계 보기`}
      style={{ left: 24, top: 20, display: "flex", alignItems: "center", gap: 10, padding: "8px 14px 8px 8px", cursor: "pointer", font: "inherit", color: "inherit", textAlign: "left" }}
    >
      <span style={{ width: 44, height: 44, flex: "none", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--rose-soft)", border: "2px solid var(--ink)", borderRadius: 12, overflow: "hidden" }}>
        <CharacterSvg level={l.lv} color={color} width={36} />
      </span>
      <span style={{ display: "flex", flexDirection: "column", gap: 5, minWidth: 150 }}>
        <span style={{ display: "flex", justifyContent: "space-between", gap: 8, alignItems: "baseline" }}>
          <span style={{ fontFamily: "var(--display)", fontSize: 15, whiteSpace: "nowrap" }}>
            Lv.{l.lv} {l.name}
          </span>
          <span style={{ fontSize: 11, color: "var(--ink-soft)", whiteSpace: "nowrap" }}>{n ? `${love} / ${n.need}` : love}</span>
        </span>
        <span className="bar" style={{ display: "block", height: 8 }}>
          <span style={{ display: "block", height: "100%", width: `${pct}%`, background: "var(--heart)" }} />
        </span>
      </span>
    </button>
  );
}
