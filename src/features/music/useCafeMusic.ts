"use client";

import { useEffect, useState } from "react";
import { cinemaError } from "@/features/cinema";
import { useLatestRef } from "@/shared/hooks";
import { sound } from "@/shared/sound";
import { nowMs } from "@/shared/time";
import { toast } from "@/shared/ui";
import { EMPTY_MUSIC, getMusic, setMusic, type TMusicAction, type TMusicResponse, type TMusicState } from "./music";

const SYNC_INTERVAL_MS = 20_000;
const DEFAULT_TITLE = "유튜브 곡";

const isSameMusic = (left: TMusicState, right: TMusicState) =>
  left.video_id === right.video_id && left.started_at === right.started_at && left.paused_at === right.paused_at;

const toMusicState = (response: TMusicResponse): TMusicState => ({ video_id: response.video_id, title: response.title, started_at: response.started_at, paused_at: response.paused_at });

function inferMusicAction(next: TMusicState, previous: TMusicState): TMusicAction {
  if (next.video_id !== previous.video_id) return "play_new";
  if (next.paused_at !== null && previous.paused_at === null) return "pause";
  if (next.paused_at === null && previous.paused_at !== null) return "resume";
  return "seek";
}

interface IUseCafeMusicParams {
  isListening: boolean;
  isGuest: boolean;
  onBroadcast: () => void;
  onNowPlaying: (title: string) => void;
}

export function useCafeMusic({ isListening, isGuest, onBroadcast, onNowPlaying }: IUseCafeMusicParams) {
  const [music, setMusicState] = useState<TMusicState>(EMPTY_MUSIC);
  const [offset, setOffset] = useState<number>(0);
  const [duration, setDuration] = useState<number>(0);
  const musicRef = useLatestRef(music);
  const isListeningRef = useLatestRef(isListening);

  const announce = (action: TMusicAction, next: TMusicState) => {
    if (!next.video_id) return;
    if (action === "play_new") {
      const title = next.title ?? DEFAULT_TITLE;
      sound("chime");
      toast(`카페에 새 곡이 나와요: ${title}`);
      return onNowPlaying(title);
    }
    if (action === "pause") return toast("음악을 멈췄어요. 카페에 있는 모두의 음악이 같이 멈춰요");
    if (action === "resume") return toast("음악을 다시 틀었어요");
    toast("음악 위치를 옮겼어요. 모두 같이 들어요");
  };

  const applyResponse = (response: TMusicResponse) => {
    const previous = musicRef.current;
    const next = toMusicState(response);
    setOffset(response.server_now - nowMs());
    setMusicState(next);
    if (next.video_id !== previous.video_id) setDuration(0);
    return { previous, next };
  };

  const applyChange = (response: TMusicResponse, action: TMusicAction) => {
    const { previous, next } = applyResponse(response);
    onBroadcast();
    if (!isSameMusic(previous, next)) announce(action, next);
  };

  const sync = async (shouldAnnounce: boolean) => {
    try {
      const response = await getMusic(isGuest);
      if (!isListeningRef.current) return;
      const { previous, next } = applyResponse(response);
      if (shouldAnnounce && !isSameMusic(previous, next)) announce(inferMusicAction(next, previous), next);
    } catch {
      // [정책]: 동기화에 실패하면 다음 주기에 다시 맞춰요.
    }
  };
  const syncRef = useLatestRef(sync);

  const togglePause = async () => {
    try {
      const action = musicRef.current.paused_at === null ? "pause" : "resume";
      applyChange(await setMusic(action), action);
    } catch (error) {
      toast(cinemaError(error));
    }
  };

  useEffect(
    function pollMusicWhileListening() {
      if (!isListening) return;
      void syncRef.current(false);
      const timerId = window.setInterval(function resyncMusic() {
        void syncRef.current(true);
      }, SYNC_INTERVAL_MS);
      return function stopPollingMusic() {
        window.clearInterval(timerId);
      };
    },
    [isListening, syncRef],
  );

  return {
    data: { music, offset, duration },
    actions: { setDuration, sync, applyChange, togglePause },
  };
}
