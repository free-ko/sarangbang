"use client";

import { useState } from "react";
import { cinemaSec, mmss, type ICinemaState } from "./cinema";

export type TPlaybackAction = "pause" | "resume" | "restart" | "seek";

interface IPlaybackControlsProps {
  state: ICinemaState;
  offset: number;
  /** 영상 길이(초). 모르면 0 */
  duration: number;
  busy: boolean;
  onAction: (action: TPlaybackAction, sec?: number) => void;
}

/** 진행 막대 · 10초 뒤로 · 일시정지/재생 · 10초 앞으로 · 처음부터 (영화관 · 카페 음악) */
export function PlaybackControls({ state, offset, duration, busy, onAction }: IPlaybackControlsProps) {
  const pos = cinemaSec(state, offset);
  const paused = state.paused_at !== null;
  /** 진행 막대를 끄는 동안 보여 줄 위치 (손을 떼면 그 위치로 옮겨요) */
  const [drag, setDrag] = useState<number | null>(null);
  const seekTo = (sec: number) => onAction("seek", Math.max(0, duration ? Math.min(duration - 1, sec) : sec));
  const release = () => {
    if (drag !== null) seekTo(drag);
    setDrag(null);
  };

  return (
    <>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <span className="small" style={{ minWidth: 42, textAlign: "right" }}>
          {mmss(drag ?? pos)}
        </span>
        <input
          type="range"
          aria-label="재생 위치"
          min={0}
          max={Math.max(1, Math.floor(duration || pos + 1))}
          step={1}
          value={Math.floor(drag ?? pos)}
          disabled={!duration || busy}
          onChange={(e) => setDrag(Number(e.target.value))}
          onPointerUp={release}
          onKeyUp={release}
          style={{ flex: 1, accentColor: "var(--rose)" }}
        />
        <span className="small" style={{ minWidth: 42 }}>
          {duration ? mmss(duration) : "--:--"}
        </span>
      </div>
      <div className="chips">
        <button type="button" className="btn small" disabled={busy} aria-label="10초 뒤로" onClick={() => seekTo(pos - 10)}>
          ⏪ 10초
        </button>
        <button type="button" className="btn small primary" disabled={busy} onClick={() => onAction(paused ? "resume" : "pause")}>
          {paused ? "▶ 다시 재생" : "⏸ 일시정지"}
        </button>
        <button type="button" className="btn small" disabled={busy} aria-label="10초 앞으로" onClick={() => seekTo(pos + 10)}>
          10초 ⏩
        </button>
        <button type="button" className="btn small" disabled={busy} onClick={() => onAction("restart")}>
          처음부터
        </button>
      </div>
    </>
  );
}
