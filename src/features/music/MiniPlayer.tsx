"use client";

import { useRef } from "react";
import { mmss } from "@/features/cinema/cinema";
import { useSyncedYouTube } from "@/features/cinema/useSyncedYouTube";
import type { MusicState } from "./music";

type Props = {
  state: MusicState;
  offset: number;
  onDuration: (sec: number) => void;
  onOpen: () => void;
};

/**
 * 카페에 있는 동안 화면 구석에 떠 있는 작은 플레이어.
 * 카페 사람들과 같은 위치로 재생해요. 누르면 카페 음악 창이 열려요.
 */
export function MiniPlayer({ state, offset, onDuration, onOpen }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const { error, needUnmute, sec, unmute } = useSyncedYouTube(hostRef, state, offset, onDuration);
  return (
    <div className="mini-player" role="region" aria-label="카페 음악">
      <div className="mini-video">
        <div ref={hostRef} style={{ position: "absolute", inset: 0, pointerEvents: "none" }} />
        {error && <div className="mini-err">{error}</div>}
      </div>
      <div className="mini-info">
        <b>{state.paused_at !== null ? "⏸" : "♪"} {state.title ?? "카페 음악"}</b>
        <span className="small">
          {mmss(sec)} · 카페에 있는 모두가 같이 들어요
        </span>
        <div style={{ display: "flex", gap: 6 }}>
          {needUnmute && (
            <button type="button" className="btn small primary" onClick={unmute}>
              소리 켜기
            </button>
          )}
          <button type="button" className="btn small" onClick={onOpen}>
            곡 · 조작
          </button>
        </div>
      </div>
    </div>
  );
}
