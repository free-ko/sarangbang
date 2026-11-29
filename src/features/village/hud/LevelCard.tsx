import { CharacterSvg } from "@/shared/character";
import { getLevelInfo, getNextLevel } from "@/features/growth";

const MAX_PROGRESS_PERCENT = 100;

function getLevelProgress(love: number) {
  const currentLevel = getLevelInfo(love);
  const nextLevel = getNextLevel(currentLevel);
  if (!nextLevel) return { currentLevel, nextLevel, progressPercent: MAX_PROGRESS_PERCENT };
  const progressRatio = (love - currentLevel.requiredLove) / (nextLevel.requiredLove - currentLevel.requiredLove);
  const progressPercent = Math.max(0, Math.min(MAX_PROGRESS_PERCENT, progressRatio * MAX_PROGRESS_PERCENT));
  return { currentLevel, nextLevel, progressPercent };
}

interface ILevelSummaryProps {
  love: number;
  color: string;
}

export function LevelSummary({ love, color }: ILevelSummaryProps) {
  const { currentLevel, nextLevel, progressPercent } = getLevelProgress(love);

  return (
    <>
      <div style={{ width: 56, height: 56, flex: "none", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--rose-soft)", border: "2px solid var(--ink)", borderRadius: 14, overflow: "hidden" }}>
        <CharacterSvg level={currentLevel.level} color={color} width={44} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 8 }}>
          <span style={{ fontFamily: "var(--display)", fontSize: 16, whiteSpace: "nowrap" }}>
            Lv.{currentLevel.level} {currentLevel.name}
          </span>
          <span style={{ fontSize: 12, color: "var(--ink-soft)", whiteSpace: "nowrap" }}>
            {nextLevel ? `사랑 ${love} / ${nextLevel.requiredLove}` : `사랑 ${love}`}
          </span>
        </div>
        <div className="bar" style={{ marginTop: 6 }}>
          <div style={{ width: `${progressPercent}%` }} />
        </div>
        <div style={{ marginTop: 6, fontSize: 12, color: "var(--ink-soft)" }}>
          {nextLevel ? `사랑 ${nextLevel.requiredLove - love}개를 더 먹으면 쑥 자라요` : "가장 높은 단계까지 자랐어요"}
        </div>
      </div>
    </>
  );
}

interface ILevelChipProps {
  love: number;
  color: string;
  onOpen: () => void;
}

export function LevelChip({ love, color, onOpen }: ILevelChipProps) {
  const { currentLevel, nextLevel, progressPercent } = getLevelProgress(love);

  return (
    <button
      type="button"
      className="hud card"
      onClick={onOpen}
      aria-label={`Lv.${currentLevel.level} ${currentLevel.name}, 사랑 ${love}. 성장 단계 보기`}
      style={{ left: 24, top: 20, display: "flex", alignItems: "center", gap: 10, padding: "8px 14px 8px 8px", cursor: "pointer", font: "inherit", color: "inherit", textAlign: "left" }}
    >
      <span style={{ width: 44, height: 44, flex: "none", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--rose-soft)", border: "2px solid var(--ink)", borderRadius: 12, overflow: "hidden" }}>
        <CharacterSvg level={currentLevel.level} color={color} width={36} />
      </span>
      <span style={{ display: "flex", flexDirection: "column", gap: 5, minWidth: 150 }}>
        <span style={{ display: "flex", justifyContent: "space-between", gap: 8, alignItems: "baseline" }}>
          <span style={{ fontFamily: "var(--display)", fontSize: 15, whiteSpace: "nowrap" }}>
            Lv.{currentLevel.level} {currentLevel.name}
          </span>
          <span style={{ fontSize: 11, color: "var(--ink-soft)", whiteSpace: "nowrap" }}>{nextLevel ? `${love} / ${nextLevel.requiredLove}` : love}</span>
        </span>
        <span className="bar" style={{ display: "block", height: 8 }}>
          <span style={{ display: "block", height: "100%", width: `${progressPercent}%`, background: "var(--heart)" }} />
        </span>
      </span>
    </button>
  );
}
