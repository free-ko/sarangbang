"use client";

import { useEffect, useState, type ChangeEvent, type KeyboardEvent } from "react";
import { Modal } from "@/shared/ui";
import { PlaybackControls, type TPlaybackAction } from "./PlaybackControls";
import {
  cinemaError,
  getCinemaPositionSec,
  INVALID_YOUTUBE_LINK_MESSAGE,
  formatMinutesSeconds,
  REACTIONS,
  seekCinema,
  setCinema,
  youtubeId,
  type TCinemaAction,
  type TCinemaResponse,
  type ICinemaState,
} from "./cinema";

const ELAPSED_REFRESH_MS = 1000;
const YOUTUBE_WATCH_URL = "https://www.youtube.com/watch?v=";

const FilmIcon = () => (
  <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="#2B2A33" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3" y="6" width="18" height="13" rx="2" fill="#4A3B5C" />
    <path d="M10 10l5 2.5-5 2.5z" fill="#FFD27A" stroke="#FFD27A" />
    <path d="M7 3l3 3M17 3l-3 3" />
  </svg>
);

interface ICinemaModalProps {
  state: ICinemaState;
  offset: number;
  duration: number;
  people: number;
  dateWith: string | null;
  onChanged: (response: TCinemaResponse, action: TCinemaAction) => void;
  onReact: (text: string) => void;
  onEndDate: () => void;
  onClose: () => void;
}

export function CinemaModal({ state, offset, duration, people, dateWith, onChanged, onReact, onEndDate, onClose }: ICinemaModalProps) {
  const [url, setUrl] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [isBusy, setIsBusy] = useState<boolean>(false);
  const [, setElapsedTick] = useState<number>(0);
  const hasVideo = !!state.video_id;
  const isPaused = state.paused_at !== null;

  const requestCinemaAction = async (action: TCinemaAction, argument?: string | number) => {
    setIsBusy(true);
    setErrorMessage("");
    try {
      const response = action === "seek" ? await seekCinema(Number(argument)) : await setCinema(action, argument as string | undefined);
      onChanged(response, action);
      if (action === "play_new") setUrl("");
    } catch (error) {
      setErrorMessage(cinemaError(error));
    } finally {
      setIsBusy(false);
    }
  };

  const handlePlayClick = () => {
    const videoId = youtubeId(url);
    if (!videoId) {
      setErrorMessage(INVALID_YOUTUBE_LINK_MESSAGE);
      return;
    }
    void requestCinemaAction("play_new", videoId);
  };

  const handleUrlChange = (event: ChangeEvent<HTMLInputElement>) => {
    setUrl(event.target.value);
    setErrorMessage("");
  };

  const handleUrlKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
    event.preventDefault();
    handlePlayClick();
  };

  const handlePlaybackAction = (action: TPlaybackAction, seconds?: number) => {
    void requestCinemaAction(action, seconds);
  };

  useEffect(
    function refreshElapsedTimeEverySecond() {
      if (!hasVideo) return;
      const intervalId = window.setInterval(function tickElapsedTime() {
        setElapsedTick((previousTick) => previousTick + 1);
      }, ELAPSED_REFRESH_MS);
      return function stopRefreshingElapsedTime() {
        window.clearInterval(intervalId);
      };
    },
    [hasVideo],
  );

  return (
    <Modal
      title={dateWith ? "둘이서 영화 보기" : "사랑방 영화관"}
      sub={dateWith ? `${dateWith}님과 커플석에 나란히 앉았어요` : `관객 ${people}명이 같은 영상을 같은 시간으로 함께 봐요`}
      icon={<FilmIcon />}
      isSoft
      onClose={onClose}
    >
      <div className="reward" style={{ background: hasVideo ? "var(--lemon)" : "var(--white)" }}>
        {hasVideo ? (
          <>
            <span style={{ flex: 1 }}>
              <b>{isPaused ? "일시정지" : "상영 중"}</b> · 영상 {state.video_id}
            </span>
            <b>{formatMinutesSeconds(getCinemaPositionSec(state, offset))}</b>
          </>
        ) : (
          <span>아직 상영 중인 영상이 없어요. 유튜브 링크를 올리면 바로 상영해요.</span>
        )}
      </div>
      <label htmlFor="cineUrl" style={{ fontWeight: 700, fontSize: 14 }}>
        {hasVideo ? "다른 영상으로 바꾸기" : "유튜브 링크"}
      </label>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <input
          id="cineUrl"
          className="fb-input"
          style={{ flex: 1, minWidth: 200 }}
          type="url"
          inputMode="url"
          autoComplete="off"
          placeholder="https://youtu.be/..."
          value={url}
          onChange={handleUrlChange}
          onKeyDown={handleUrlKeyDown}
        />
        <button type="button" className="btn primary" disabled={isBusy} onClick={handlePlayClick}>
          상영하기
        </button>
      </div>
      {errorMessage && (
        <p className="small" role="alert" style={{ margin: 0, color: "var(--rose-dark)" }}>
          {errorMessage}
        </p>
      )}
      {hasVideo && (
        <>
          <PlaybackControls state={state} offset={offset} duration={duration} isBusy={isBusy} onAction={handlePlaybackAction} />
          <a className="btn small" style={{ alignSelf: "flex-start" }} href={`${YOUTUBE_WATCH_URL}${state.video_id}`} target="_blank" rel="noopener noreferrer">
            유튜브에서 열기
          </a>
          <p className="small" style={{ margin: 0 }}>
            누가 재생 · 일시정지 · 위치를 바꾸면 영화관에 있는 모두의 화면이 같이 움직여요.
          </p>
          <div className="chips">
            {REACTIONS.map((reaction) => (
              <button key={reaction} type="button" className="chip" onClick={() => onReact(reaction)}>
                {reaction}
              </button>
            ))}
          </div>
        </>
      )}
      {dateWith && (
        <p className="small" style={{ margin: 0 }}>
          창을 닫아도 같이 보는 중이에요. 스크린 앞에서 Space를 누르면 이 창이 다시 열려요.
        </p>
      )}
      <div className="actions">
        <button type="button" className="btn" onClick={onClose}>
          {dateWith ? "창 닫기" : "스크린에서 물러나기"}
        </button>
        {dateWith && (
          <button type="button" className="btn primary" onClick={onEndDate}>
            영화 다 봤어요
          </button>
        )}
      </div>
    </Modal>
  );
}
