"use client";

import { useEffect, useState, type ChangeEvent, type KeyboardEvent } from "react";
import { Modal } from "@/shared/ui";
import { INVALID_YOUTUBE_LINK_MESSAGE, PlaybackControls, cinemaError, youtubeId } from "@/features/cinema";
import { MOODS, SONGS } from "@/features/jukebox";
import { setMusic, type ISetMusicOptions, type TMusicAction, type TMusicResponse, type TMusicState } from "./music";

const ELAPSED_REFRESH_MS = 1000;

const NoteIcon = () => (
  <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="#2B2A33" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M9 18V5l11-2v13" />
    <circle cx="6" cy="18" r="3" fill="#F7CDD7" />
    <circle cx="17" cy="16" r="3" fill="#F7CDD7" />
  </svg>
);

interface IMusicModalProps {
  state: TMusicState;
  offset: number;
  duration: number;
  people: number;
  onChanged: (response: TMusicResponse, action: TMusicAction) => void;
  onClose: () => void;
}

export function MusicModal({ state, offset, duration, people, onChanged, onClose }: IMusicModalProps) {
  const [url, setUrl] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [isBusy, setIsBusy] = useState<boolean>(false);
  const [, setElapsedTick] = useState<number>(0);
  const hasSong = !!state.video_id;

  const requestMusicAction = async (action: TMusicAction, options: ISetMusicOptions = {}) => {
    setIsBusy(true);
    setErrorMessage("");
    try {
      onChanged(await setMusic(action, options), action);
      if (action === "play_new") setUrl("");
    } catch (error) {
      setErrorMessage(cinemaError(error).replace("영화관", "카페"));
    } finally {
      setIsBusy(false);
    }
  };

  const handlePlayLinkClick = () => {
    const videoId = youtubeId(url);
    if (!videoId) {
      setErrorMessage(INVALID_YOUTUBE_LINK_MESSAGE);
      return;
    }
    void requestMusicAction("play_new", { videoId });
  };

  const handleUrlChange = (event: ChangeEvent<HTMLInputElement>) => {
    setUrl(event.target.value);
    setErrorMessage("");
  };

  const handleUrlKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
    event.preventDefault();
    handlePlayLinkClick();
  };

  useEffect(
    function refreshElapsedTimeEverySecond() {
      if (!hasSong) return;
      const intervalId = window.setInterval(function tickElapsedTime() {
        setElapsedTick((previousTick) => previousTick + 1);
      }, ELAPSED_REFRESH_MS);
      return function stopRefreshingElapsedTime() {
        window.clearInterval(intervalId);
      };
    },
    [hasSong],
  );

  return (
    <Modal title="카페에서 같이 음악 듣기" sub={`손님 ${people}명이 같은 곡을 같은 시간으로 들어요`} icon={<NoteIcon />} isSoft onClose={onClose}>
      <div className="reward" style={{ background: hasSong ? "var(--lemon)" : "var(--white)" }}>
        {hasSong ? (
          <span style={{ flex: 1 }}>
            <b>{state.paused_at !== null ? "일시정지" : "지금 나오는 곡"}</b> · {state.title ?? "유튜브 링크로 올린 곡"}
          </span>
        ) : (
          <span>아직 나오는 곡이 없어요. 아래에서 곡을 고르면 카페에 있는 모두에게 들려요.</span>
        )}
      </div>
      {hasSong && (
        <PlaybackControls
          state={state}
          offset={offset}
          duration={duration}
          isBusy={isBusy}
          onAction={(action, seconds) => void requestMusicAction(action, { seconds })}
        />
      )}
      {errorMessage && (
        <p className="small" role="alert" style={{ margin: 0, color: "var(--rose-dark)" }}>
          {errorMessage}
        </p>
      )}
      {MOODS.map((mood) => (
        <div key={mood} className="field">
          <div className="flabel">{mood}</div>
          <div className="chips">
            {SONGS.filter((song) => song.mood === mood && song.videoId).map((song) => (
              <button
                key={song.videoId}
                type="button"
                className={`chip line${state.video_id === song.videoId ? " on" : ""}`}
                disabled={isBusy}
                onClick={() => void requestMusicAction("play_new", { videoId: song.videoId, title: `${song.title} · ${song.artist}` })}
              >
                {song.title} · {song.artist}
              </button>
            ))}
          </div>
        </div>
      ))}
      <label htmlFor="musicUrl" style={{ fontWeight: 700, fontSize: 14 }}>
        다른 곡은 유튜브 링크로 올려요
      </label>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <input
          id="musicUrl"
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
        <button type="button" className="btn primary" disabled={isBusy} onClick={handlePlayLinkClick}>
          틀기
        </button>
      </div>
      <p className="small" style={{ margin: 0 }}>
        곡 바꾸기는 카페 전체에서 10초에 한 번만 돼요. 창을 닫아도 카페에 있는 동안 DJ 스크린에서 음악이 계속 나와요.
      </p>
      <div className="actions">
        <button type="button" className="btn" onClick={onClose}>
          창 닫기
        </button>
      </div>
    </Modal>
  );
}
