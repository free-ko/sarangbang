"use client";

interface IBingoGridProps {
  layout: number[];
  items: string[];
  checked: number[];
  highlightedCells?: Set<number>;
  selectedCell?: number | null;
  isInteractive?: boolean;
  onCellClick?: (cellIndex: number) => void;
}

const EMPTY_CELLS = new Set<number>();

export function BingoGrid({ layout, items, checked, highlightedCells = EMPTY_CELLS, selectedCell = null, isInteractive = false, onCellClick }: IBingoGridProps) {
  const checkedSet = new Set(checked);

  return (
    <div className="bingo-grid" role="group" aria-label="빙고판">
      {layout.map((itemNo, cellIndex) => {
        const isDone = checkedSet.has(itemNo);
        const className = ["bingo-cell", isDone && "done", highlightedCells.has(cellIndex) && "line", selectedCell === cellIndex && "selected"].filter(Boolean).join(" ");
        const label = items[itemNo - 1];
        return (
          <button
            key={cellIndex}
            type="button"
            className={className}
            disabled={!isInteractive}
            aria-pressed={isDone}
            aria-label={`${itemNo}번 ${label}${isDone ? ", 완료" : ""}`}
            onClick={() => onCellClick?.(cellIndex)}
          >
            <span className="bingo-no">{String(itemNo).padStart(2, "0")}</span>
            {isDone && (
              <span className="bingo-heart" aria-hidden="true">
                ♥
              </span>
            )}
            <span className="bingo-label">{label}</span>
          </button>
        );
      })}
    </div>
  );
}
