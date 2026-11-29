"use client";

import { useState, type ChangeEvent } from "react";
import { getCinemaPositionSec, formatMinutesSeconds, type ICinemaState } from "./cinema";

const SKIP_SECONDS = 10;

export type TPlaybackAction = "pause" | "resume" | "restart" | "seek";

interface IPlaybackControlsProps {
  state: ICinemaState;
  offset: number;
  duration: number;
  isBusy: boolean;
  onAction: (action: TPlaybackAction, seconds?: number) => void;
}

export function PlaybackControls({ state, offset, duration, isBusy, onAction }: IPlaybackControlsProps) {
  const [draggingSec, setDraggingSec] = useState<number | null>(null);
  const positionSec = getCinemaPositionSec(state, offset);
  const isPaused = state.paused_at !== null;

  const seekToPosition = (targetSec: number) => {
    const clampedToEnd = duration ? Math.min(duration - 1, targetSec) : targetSec;
    onAction("seek", Math.max(0, clampedToEnd));
  };

  const handleSeekDrag = (event: ChangeEvent<HTMLInputElement>) => {
    setDraggingSec(Number(event.target.value));
  };

  const handleSeekRelease = () => {
    if (draggingSec !== null) seekToPosition(draggingSec);
    setDraggingSec(null);
  };

  const handleTogglePauseClick = () => {
    onAction(isPaused ? "resume" : "pause");
  };

  return (
    <>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <span className="small" style={{ minWidth: 42, textAlign: "right" }}>
          {formatMinutesSeconds(draggingSec ?? positionSec)}
        </span>
        <input
          type="range"
          aria-label="재생 위치"
          min={0}
          max={Math.max(1, Math.floor(duration || positionSec + 1))}
          step={1}
          value={Math.floor(draggingSec ?? positionSec)}
          disabled={!duration || isBusy}
          onChange={handleSeekDrag}
          onPointerUp={handleSeekRelease}
          onKeyUp={handleSeekRelease}
          style={{ flex: 1, accentColor: "var(--rose)" }}
        />
        <span className="small" style={{ minWidth: 42 }}>
          {duration ? formatMinutesSeconds(duration) : "--:--"}
        </span>
      </div>
      <div className="chips">
        <button type="button" className="btn small" disabled={isBusy} aria-label="10초 뒤로" onClick={() => seekToPosition(positionSec - SKIP_SECONDS)}>
          ⏪ 10초
        </button>
        <button type="button" className="btn small primary" disabled={isBusy} onClick={handleTogglePauseClick}>
          {isPaused ? "▶ 다시 재생" : "⏸ 일시정지"}
        </button>
        <button type="button" className="btn small" disabled={isBusy} aria-label="10초 앞으로" onClick={() => seekToPosition(positionSec + SKIP_SECONDS)}>
          10초 ⏩
        </button>
        <button type="button" className="btn small" disabled={isBusy} onClick={() => onAction("restart")}>
          처음부터
        </button>
      </div>
    </>
  );
}
