"use client";

import { useRef, type CSSProperties, type ReactNode } from "react";
import { mmss, type ICinemaState } from "./cinema";
import { useSyncedYouTube } from "./useSyncedYouTube";

const FilmIcon = () => (
  <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="#FFF8EE" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3" y="6" width="18" height="13" rx="2" fill="#4A3B5C" />
    <path d="M10 10l5 2.5-5 2.5z" fill="#FFD27A" stroke="#FFD27A" />
    <path d="M7 3l3 3M17 3l-3 3" />
  </svg>
);

interface ICinemaScreenProps {
  state: ICinemaState;
  /** 서버 시각 - 내 시각 (ms) */
  offset: number;
  /** 영상 길이(초)를 알게 되면 알려 줘요. 진행 막대에 써요 */
  onDuration?: (sec: number) => void;
  /** 다른 곳(카페 DJ 스크린)에서 쓸 때 위치 · 크기 */
  className?: string;
  style?: CSSProperties;
  /** 영상이 없을 때 보여 줄 내용 */
  empty?: ReactNode;
  /** 재생 중 아래 막대 문구 */
  liveText?: string;
  /** 스크린 위 재생 · 일시정지 버튼을 누르면 불려요. 모두의 화면이 같이 바뀌어요 */
  onTogglePause?: () => void;
}

/**
 * 영화관 스크린 (US-27). 모두가 같은 시간으로 보게 플레이어를 직접 조작해요.
 * 유튜브 컨트롤은 숨기고 클릭을 막아서, 재생 · 일시정지는 영화관 창 버튼으로만 바꿔요.
 */
export function CinemaScreen({ state, offset, onDuration, className = "cine-screen", style, empty, liveText = "같이 보는 중", onTogglePause }: ICinemaScreenProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const { error, needUnmute, sec, unmute } = useSyncedYouTube(hostRef, state, offset, onDuration);
  const videoId = state.video_id;
  const paused = state.paused_at !== null;

  return (
    <div className={`${className}${videoId && paused ? " paused" : ""}`} style={videoId ? { ...style, padding: 0 } : style}>
      {!videoId ? (
        empty ?? <>
          <FilmIcon />
          <div style={{ fontFamily: "var(--display)", fontSize: 22 }}>지금은 상영 중인 영상이 없어요</div>
          <div style={{ fontSize: 14, color: "#C9C7D1" }}>스크린 앞에서 Space를 누르고 유튜브 링크를 올려 보세요</div>
        </>
      ) : (
        <>
          <div ref={hostRef} style={{ position: "absolute", inset: 0, pointerEvents: "none" }} />
          {paused && (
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
          {needUnmute && (
            <button type="button" className="btn small" style={{ position: "absolute", right: 10, top: 10, pointerEvents: "auto" }} onClick={unmute}>
              소리 켜기
            </button>
          )}
          <div className="cine-bar">
            {onTogglePause && (
              <button type="button" className="screen-toggle" aria-label={paused ? "다시 재생" : "일시정지"} onClick={onTogglePause}>
                {paused ? "▶" : "❚❚"}
              </button>
            )}
            <span className="grow">{paused ? "일시정지" : liveText}</span>
            <span>{mmss(sec)}</span>
          </div>
        </>
      )}
    </div>
  );
}
