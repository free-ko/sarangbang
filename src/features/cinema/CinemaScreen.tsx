"use client";

import { useRef, type CSSProperties, type ReactNode } from "react";
import { formatMinutesSeconds, type ICinemaState } from "./cinema";
import { useSyncedYouTube } from "./useSyncedYouTube";

const DEFAULT_LIVE_TEXT = "같이 보는 중";

const FilmIcon = () => (
  <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="#FFF8EE" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3" y="6" width="18" height="13" rx="2" fill="#4A3B5C" />
    <path d="M10 10l5 2.5-5 2.5z" fill="#FFD27A" stroke="#FFD27A" />
    <path d="M7 3l3 3M17 3l-3 3" />
  </svg>
);

interface ICinemaScreenProps {
  state: ICinemaState;
  offset: number;
  onDuration?: (durationSec: number) => void;
  className?: string;
  style?: CSSProperties;
  empty?: ReactNode;
  liveText?: string;
  onTogglePause?: () => void;
}

export function CinemaScreen({ state, offset, onDuration, className = "cine-screen", style, empty, liveText = DEFAULT_LIVE_TEXT, onTogglePause }: ICinemaScreenProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const { data: playback, state: playerState, actions: playerActions } = useSyncedYouTube({ hostRef, state, offset, onDuration });
  const { elapsedSec } = playback;
  const { error, needsUnmute } = playerState;
  const { unmute } = playerActions;
  const videoId = state.video_id;
  const isPaused = state.paused_at !== null;

  return (
    <div className={`${className}${videoId && isPaused ? " paused" : ""}`} style={videoId ? { ...style, padding: 0 } : style}>
      {!videoId ? (
        empty ?? <>
          <FilmIcon />
          <div style={{ fontFamily: "var(--display)", fontSize: 22 }}>지금은 상영 중인 영상이 없어요</div>
          <div style={{ fontSize: 14, color: "#C9C7D1" }}>스크린 앞에서 Space를 누르고 유튜브 링크를 올려 보세요</div>
        </>
      ) : (
        <>
          {/* [주의]: 유튜브 화면 클릭을 열면 한 사람만 멈추거나 넘길 수 있어서 모두의 재생 위치가 어긋나요. */}
          <div ref={hostRef} style={{ position: "absolute", inset: 0, pointerEvents: "none" }} />
          {isPaused && (
            <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", background: "rgba(20,20,28,.55)" }}>
              <svg width="64" height="64" viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="12" cy="12" r="11" fill="rgba(20,20,28,.6)" />
                <rect x="8" y="7" width="3" height="10" rx="1" fill="#FFF8EE" />
                <rect x="13" y="7" width="3" height="10" rx="1" fill="#FFF8EE" />
              </svg>
            </div>
          )}
          {error && (
            <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", background: "#15141B", fontFamily: "var(--display)", fontSize: 20 }}>{error}</div>
          )}
          <span className="cine-tag">YouTube</span>
          {needsUnmute && (
            <button type="button" className="btn small" style={{ position: "absolute", right: 10, top: 10, pointerEvents: "auto" }} onClick={unmute}>
              소리 켜기
            </button>
          )}
          <div className="cine-bar">
            {onTogglePause && (
              <button type="button" className="screen-toggle" aria-label={isPaused ? "다시 재생" : "일시정지"} onClick={onTogglePause}>
                {isPaused ? "▶" : "❚❚"}
              </button>
            )}
            <span className="grow">{isPaused ? "일시정지" : liveText}</span>
            <span>{formatMinutesSeconds(elapsedSec)}</span>
          </div>
        </>
      )}
    </div>
  );
}
