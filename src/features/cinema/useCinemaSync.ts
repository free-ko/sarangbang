"use client";

import { useEffect, useState } from "react";
import { sound } from "@/shared/sound";
import { useLatestRef } from "@/shared/hooks";
import { nowMs } from "@/shared/time";
import { toast } from "@/shared/ui";
import { cinemaError, getCinemaPositionSec, getCinema, formatMinutesSeconds, setCinema, type ICinemaState, type TCinemaAction, type TCinemaResponse } from "./cinema";

const EMPTY_CINEMA: ICinemaState = { video_id: null, started_at: null, paused_at: null };
const SYNC_INTERVAL_MS = 20_000;
const RESTART_THRESHOLD_SEC = 2;

interface IInferCinemaActionParams {
  next: ICinemaState;
  previous: ICinemaState;
  offset: number;
}

function inferCinemaAction({ next, previous, offset }: IInferCinemaActionParams): TCinemaAction {
  if (next.video_id !== previous.video_id) return "play_new";
  if (next.paused_at !== null && previous.paused_at === null) return "pause";
  if (next.paused_at === null && previous.paused_at !== null) return "resume";
  if (getCinemaPositionSec(next, offset) < RESTART_THRESHOLD_SEC) return "restart";
  return "seek";
}

const isSameCinema = (left: ICinemaState, right: ICinemaState) =>
  left.video_id === right.video_id && left.started_at === right.started_at && left.paused_at === right.paused_at;

const toCinemaState = (response: TCinemaResponse): ICinemaState => ({ video_id: response.video_id, started_at: response.started_at, paused_at: response.paused_at });

interface IUseCinemaSyncParams {
  isWatching: boolean;
  isGuest: boolean;
  onBroadcast: () => void;
  onNotice: (text: string) => void;
}

export function useCinemaSync({ isWatching, isGuest, onBroadcast, onNotice }: IUseCinemaSyncParams) {
  const [cinema, setCinemaState] = useState<ICinemaState>(EMPTY_CINEMA);
  const [offset, setOffset] = useState<number>(0);
  const [duration, setDuration] = useState<number>(0);
  const cinemaRef = useLatestRef(cinema);
  const isWatchingRef = useLatestRef(isWatching);

  const announce = (action: TCinemaAction, next: ICinemaState) => {
    if (!next.video_id) return toast("상영이 끝났어요");
    if (action === "play_new") {
      sound("chime");
      toast("상영을 시작했어요. 영화관에 있는 모두가 같은 장면을 봐요");
      return onNotice("영화관에서 새 영상을 상영해요");
    }
    if (action === "pause") return toast("일시정지했어요. 모두의 화면이 같이 멈춰요");
    if (action === "resume") return toast("다시 재생해요. 모두의 화면이 같이 움직여요");
    if (action === "seek") return toast(`${formatMinutesSeconds(getCinemaPositionSec(next, offset))}로 옮겼어요. 모두의 화면이 같이 움직여요`);
    toast("처음부터 다시 봐요");
  };

  const applyChange = (response: TCinemaResponse, action: TCinemaAction) => {
    const next = toCinemaState(response);
    setOffset(response.server_now - nowMs());
    setCinemaState(next);
    onBroadcast();
    announce(action, next);
  };

  const sync = async (shouldAnnounce: boolean) => {
    try {
      const response = await getCinema(isGuest);
      if (!isWatchingRef.current) return;
      const next = toCinemaState(response);
      const previous = cinemaRef.current;
      const nextOffset = response.server_now - nowMs();
      setOffset(nextOffset);
      setCinemaState(next);
      if (shouldAnnounce && !isSameCinema(previous, next)) announce(inferCinemaAction({ next, previous, offset: nextOffset }), next);
    } catch {
      // [정책]: 동기화에 실패하면 다음 주기에 다시 맞춰요.
    }
  };
  const syncRef = useLatestRef(sync);

  const togglePause = async () => {
    try {
      const action = cinemaRef.current.paused_at === null ? "pause" : "resume";
      applyChange(await setCinema(action), action);
    } catch (error) {
      toast(cinemaError(error));
    }
  };

  useEffect(
    function pollCinemaWhileWatching() {
      if (!isWatching) return;
      void syncRef.current(false);
      const timerId = window.setInterval(function resyncCinema() {
        void syncRef.current(true);
      }, SYNC_INTERVAL_MS);
      return function stopPollingCinema() {
        window.clearInterval(timerId);
      };
    },
    [isWatching, syncRef],
  );

  return {
    data: { cinema, offset, duration },
    actions: { setDuration, sync, applyChange, togglePause },
  };
}
