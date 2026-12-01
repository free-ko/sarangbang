"use client";

import { useEffect, type CSSProperties } from "react";
import { HeartIcon } from "@/shared/ui";

const CELEBRATION_MS = 2600;
const BURST_HEARTS = 12;
const CELEBRATIONS: Record<number, { title: string; sub: string }> = {
  1: { title: "🎉 1빙고 성공!", sub: "첫 번째 빙고를 완성했어요!" },
  2: { title: "💗 2빙고 달성!", sub: "한 줄만 더 만들면 소원을 얻어요!" },
  3: { title: "🏆 3빙고 성공!", sub: "소원을 하나 말할 수 있어요!" },
};

interface IBingoCelebrationProps {
  lines: number;
  onDone: () => void;
}

export function BingoCelebration({ lines, onDone }: IBingoCelebrationProps) {
  const celebration = CELEBRATIONS[lines] ?? CELEBRATIONS[1];

  useEffect(
    function closeCelebrationLater() {
      const timerId = window.setTimeout(onDone, CELEBRATION_MS);
      return function cancelCelebrationClose() {
        window.clearTimeout(timerId);
      };
    },
    [onDone],
  );

  return (
    <div className="bingo-celebration" role="status" onClick={onDone}>
      <div className="bingo-burst" aria-hidden="true">
        {Array.from({ length: BURST_HEARTS }, (_, index) => (
          <span key={index} style={{ "--turn": `${(360 / BURST_HEARTS) * index}deg` } as CSSProperties}>
            <HeartIcon size={22} />
          </span>
        ))}
      </div>
      <div className="bingo-celebration-card">
        <div className="bingo-celebration-eyebrow">BINGO!</div>
        <div className="bingo-celebration-title">{celebration.title}</div>
        <div className="small">{celebration.sub}</div>
      </div>
    </div>
  );
}
