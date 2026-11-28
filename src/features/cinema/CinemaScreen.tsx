"use client";

import { useEffect, useRef, useState } from "react";
import { cinemaSec, mmss, type CinemaState } from "./cinema";
import { loadYouTube, type YTPlayer } from "./youtube";

const FilmIcon = () => (
  <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="#FFF8EE" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3" y="6" width="18" height="13" rx="2" fill="#4A3B5C" />
    <path d="M10 10l5 2.5-5 2.5z" fill="#FFD27A" stroke="#FFD27A" />
    <path d="M7 3l3 3M17 3l-3 3" />
  </svg>
);

const PLAYING = 1;
const BUFFERING = 3;
/** 내 플레이어가 이만큼 넘게 어긋나면 그 위치로 옮겨요 (D-22) */
const DRIFT_SEC = 2;

type Props = {
  state: CinemaState;
  /** 서버 시각 - 내 시각 (ms) */
  offset: number;
  /** 영상 길이(초)를 알게 되면 알려 줘요. 진행 막대에 써요 */
  onDuration?: (sec: number) => void;
};

/**
 * 영화관 스크린 (US-27). 모두가 같은 시간으로 보게 플레이어를 직접 조작해요.
 * 유튜브 컨트롤은 숨기고 클릭을 막아서, 재생 · 일시정지는 영화관 창 버튼으로만 바꿔요.
 */
export function CinemaScreen({ state, offset, onDuration }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const player = useRef<YTPlayer | null>(null);
  const readyRef = useRef(false);
  const stateRef = useRef(state);
  const offsetRef = useRef(offset);
  const [error, setError] = useState<string | null>(null);
  const [needUnmute, setNeedUnmute] = useState(false);
  const [sec, setSec] = useState(0);

  const durationRef = useRef(onDuration);
  useEffect(() => {
    stateRef.current = state;
    offsetRef.current = offset;
    durationRef.current = onDuration;
  });

  /** 계산한 위치로 맞추고 재생하거나 멈춰요 */
  const sync = useRef(() => {});
  useEffect(() => {
    sync.current = () => {
      const p = player.current;
      const s = stateRef.current;
      if (!p || !readyRef.current || !s.video_id) return;
      const pos = cinemaSec(s, offsetRef.current);
      if (Math.abs(p.getCurrentTime() - pos) > DRIFT_SEC) p.seekTo(pos, true);
      if (s.paused_at !== null) {
        p.pauseVideo();
        return;
      }
      p.playVideo();
      // 브라우저가 소리 있는 자동 재생을 막으면 음소거로 재생하고 소리 켜기 버튼을 보여 줘요
      window.setTimeout(() => {
        const st = player.current?.getPlayerState();
        if (player.current && stateRef.current.paused_at === null && st !== PLAYING && st !== BUFFERING) {
          player.current.mute();
          player.current.playVideo();
          setNeedUnmute(true);
        }
      }, 1500);
    };
  });

  // 영상이 바뀌면 플레이어를 새로 만들어요
  const videoId = state.video_id;
  useEffect(() => {
    if (!videoId || !hostRef.current) return;
    let cancelled = false;
    const mount = document.createElement("div");
    hostRef.current.appendChild(mount);
    loadYouTube()
      .then((YT) => {
        if (cancelled) return;
        player.current = new YT.Player(mount, {
          videoId,
          width: "100%",
          height: "100%",
          playerVars: { controls: 0, disablekb: 1, playsinline: 1, rel: 0, modestbranding: 1, start: Math.floor(cinemaSec(stateRef.current, offsetRef.current)) },
          events: {
            onReady: () => {
              readyRef.current = true;
              setError(null);
              sync.current();
            },
            onStateChange: () => {
              const d = player.current?.getDuration();
              if (d && d > 0) durationRef.current?.(d);
            },
            onError: (e) => {
              // 퍼가기가 막힌 영상은 내 화면에만 안내해요. 다른 사람에게는 영향이 없어요 (PRD 영화관 7)
              setError(e.data === 101 || e.data === 150 ? "이 영상은 영화관에서 틀 수 없어요" : "영상을 불러오지 못했어요");
            },
          },
        });
      })
      .catch(() => setError("유튜브 플레이어를 불러오지 못했어요"));
    return () => {
      cancelled = true;
      readyRef.current = false;
      player.current?.destroy();
      player.current = null;
      mount.remove();
      setError(null);
      setNeedUnmute(false);
    };
  }, [videoId]);

  // 재생 · 일시정지 · 처음부터가 바뀌면 바로 맞춰요
  useEffect(() => {
    sync.current();
  }, [state.started_at, state.paused_at, offset]);

  // 1초마다 경과 시간, 5초마다 어긋남을 확인해요
  useEffect(() => {
    if (!videoId) return;
    let n = 0;
    const id = window.setInterval(() => {
      setSec(cinemaSec(stateRef.current, offsetRef.current));
      if (++n % 5 === 0 && stateRef.current.paused_at === null) {
        const p = player.current;
        if (p && readyRef.current && Math.abs(p.getCurrentTime() - cinemaSec(stateRef.current, offsetRef.current)) > DRIFT_SEC) sync.current();
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [videoId]);

  const paused = state.paused_at !== null;
  return (
    <div className={`cine-screen${videoId && paused ? " paused" : ""}`} style={videoId ? { padding: 0 } : undefined}>
      {!videoId ? (
        <>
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
            <button
              type="button"
              className="btn small"
              style={{ position: "absolute", right: 10, top: 10, pointerEvents: "auto" }}
              onClick={() => {
                player.current?.unMute();
                setNeedUnmute(false);
              }}
            >
              소리 켜기
            </button>
          )}
          <div className="cine-bar">
            <span className="grow">{paused ? "일시정지" : "같이 보는 중"}</span>
            <span>{mmss(sec)}</span>
          </div>
        </>
      )}
    </div>
  );
}
