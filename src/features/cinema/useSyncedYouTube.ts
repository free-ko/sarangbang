"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { cinemaSec, type ICinemaState } from "./cinema";
import { loadYouTube, type IYouTubePlayer } from "./youtube";

const PLAYING = 1;
const BUFFERING = 3;
/** 내 플레이어가 이만큼 넘게 어긋나면 그 위치로 옮겨요 (D-22) */
const DRIFT_SEC = 2;

/**
 * 모두가 같은 시간으로 보는 유튜브 플레이어 (영화관 · 카페 음악).
 * hostRef 안에 플레이어를 만들고, 서버 시각 기준 위치로 맞춰 재생하거나 멈춰요.
 */
export function useSyncedYouTube(hostRef: RefObject<HTMLDivElement | null>, state: ICinemaState, offset: number, onDuration?: (sec: number) => void) {
  const player = useRef<IYouTubePlayer | null>(null);
  const readyRef = useRef(false);
  const stateRef = useRef(state);
  const offsetRef = useRef(offset);
  const durationRef = useRef(onDuration);
  const [error, setError] = useState<string | null>(null);
  const [needUnmute, setNeedUnmute] = useState(false);
  const [sec, setSec] = useState(0);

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
              // 퍼가기가 막힌 영상은 내 화면에만 안내해요. 다른 사람에게는 영향이 없어요
              setError(e.data === 101 || e.data === 150 ? "이 영상은 여기서 틀 수 없어요" : "영상을 불러오지 못했어요");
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
  }, [videoId, hostRef]);

  // 재생 · 일시정지 · 위치가 바뀌면 바로 맞춰요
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

  return {
    error,
    needUnmute,
    sec,
    unmute: () => {
      player.current?.unMute();
      setNeedUnmute(false);
    },
  };
}
