"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { useLatestRef } from "@/shared/hooks";
import { getCinemaPositionSec, type ICinemaState } from "./cinema";
import { loadYouTube, type IYouTubePlayer } from "./youtube";

const YOUTUBE_PLAYING = 1;
const YOUTUBE_BUFFERING = 3;
const EMBED_BLOCKED_CODES: readonly number[] = [101, 150];
// [정책]: 내 플레이어가 2초 넘게 어긋나면 서버 기준 위치로 옮겨요 (D-22).
const DRIFT_SEC = 2;
const AUTOPLAY_CHECK_MS = 1500;
const ELAPSED_TICK_MS = 1000;
const DRIFT_CHECK_EVERY_TICKS = 5;

interface IUseSyncedYouTubeParams {
  hostRef: RefObject<HTMLDivElement | null>;
  state: ICinemaState;
  offset: number;
  onDuration?: (durationSec: number) => void;
}

export function useSyncedYouTube({ hostRef, state, offset, onDuration }: IUseSyncedYouTubeParams) {
  const playerRef = useRef<IYouTubePlayer | null>(null);
  const isReadyRef = useRef<boolean>(false);
  const stateRef = useLatestRef(state);
  const offsetRef = useLatestRef(offset);
  const onDurationRef = useLatestRef(onDuration);
  const [error, setError] = useState<string | null>(null);
  const [needsUnmute, setNeedsUnmute] = useState<boolean>(false);
  const [elapsedSec, setElapsedSec] = useState<number>(0);

  const targetSec = () => getCinemaPositionSec(stateRef.current, offsetRef.current);

  const sync = () => {
    const player = playerRef.current;
    if (!player || !isReadyRef.current || !stateRef.current.video_id) return;
    const target = targetSec();
    if (Math.abs(player.getCurrentTime() - target) > DRIFT_SEC) player.seekTo(target, true);
    if (stateRef.current.paused_at !== null) return player.pauseVideo();
    player.playVideo();
    // [라이브러리]: 브라우저가 소리 있는 자동 재생을 막으면 음소거로 재생하고 소리 켜기 버튼을 보여 줘요.
    window.setTimeout(function fallbackToMutedPlay() {
      const currentPlayer = playerRef.current;
      const playerState = currentPlayer?.getPlayerState();
      const isStalled = playerState !== YOUTUBE_PLAYING && playerState !== YOUTUBE_BUFFERING;
      if (!currentPlayer || stateRef.current.paused_at !== null || !isStalled) return;
      currentPlayer.mute();
      currentPlayer.playVideo();
      setNeedsUnmute(true);
    }, AUTOPLAY_CHECK_MS);
  };
  const syncRef = useLatestRef(sync);

  const unmute = () => {
    playerRef.current?.unMute();
    setNeedsUnmute(false);
  };

  const videoId = state.video_id;

  useEffect(
    function mountPlayer() {
      const host = hostRef.current;
      if (!videoId || !host) return;
      let isCancelled = false;
      const mountPoint = document.createElement("div");
      host.appendChild(mountPoint);
      loadYouTube()
        .then((youtube) => {
          if (isCancelled) return;
          playerRef.current = new youtube.Player(mountPoint, {
            videoId,
            width: "100%",
            height: "100%",
            playerVars: { controls: 0, disablekb: 1, playsinline: 1, rel: 0, modestbranding: 1, start: Math.floor(targetSec()) },
            events: {
              onReady: () => {
                isReadyRef.current = true;
                setError(null);
                syncRef.current();
              },
              onStateChange: () => {
                const durationSec = playerRef.current?.getDuration();
                if (durationSec && durationSec > 0) onDurationRef.current?.(durationSec);
              },
              onError: (event) => {
                // [정책]: 퍼가기가 막힌 영상은 내 화면에만 안내하고 다른 사람에게는 영향을 주지 않아요.
                setError(EMBED_BLOCKED_CODES.includes(event.data) ? "이 영상은 여기서 틀 수 없어요" : "영상을 불러오지 못했어요");
              },
            },
          });
        })
        .catch(() => setError("유튜브 플레이어를 불러오지 못했어요"));
      return function destroyPlayer() {
        isCancelled = true;
        isReadyRef.current = false;
        playerRef.current?.destroy();
        playerRef.current = null;
        mountPoint.remove();
        setError(null);
        setNeedsUnmute(false);
      };
    },
    // [주의]: 영상이 바뀔 때만 플레이어를 새로 만들어야 해요. 재생 상태를 넣으면 일시정지할 때마다 영상이 처음부터 다시 불려요.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [videoId, hostRef],
  );

  useEffect(
    function syncOnPlaybackChange() {
      syncRef.current();
    },
    [state.started_at, state.paused_at, offset, syncRef],
  );

  useEffect(
    function trackElapsedAndDrift() {
      if (!videoId) return;
      let tickCount = 0;
      const timerId = window.setInterval(function tickElapsed() {
        setElapsedSec(targetSec());
        tickCount += 1;
        if (tickCount % DRIFT_CHECK_EVERY_TICKS !== 0 || stateRef.current.paused_at !== null) return;
        const player = playerRef.current;
        if (player && isReadyRef.current && Math.abs(player.getCurrentTime() - targetSec()) > DRIFT_SEC) syncRef.current();
      }, ELAPSED_TICK_MS);
      return function stopTrackingElapsed() {
        window.clearInterval(timerId);
      };
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [videoId],
  );

  return {
    data: { elapsedSec },
    state: { error, needsUnmute },
    actions: { unmute },
  };
}
