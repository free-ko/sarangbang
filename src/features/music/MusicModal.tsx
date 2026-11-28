"use client";

import { useEffect, useState } from "react";
import { Modal } from "@/shared/ui/Modal";
import { cinemaError, youtubeId } from "@/features/cinema/cinema";
import { PlaybackControls } from "@/features/cinema/PlaybackControls";
import { MOODS, SONGS } from "@/features/jukebox/songs";
import { setMusic, type MusicAction, type MusicResponse, type MusicState } from "./music";

const NoteIcon = () => (
  <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="#2B2A33" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M9 18V5l11-2v13" />
    <circle cx="6" cy="18" r="3" fill="#F7CDD7" />
    <circle cx="17" cy="16" r="3" fill="#F7CDD7" />
  </svg>
);

type Props = {
  state: MusicState;
  offset: number;
  duration: number;
  people: number;
  onChanged: (res: MusicResponse, action: MusicAction) => void;
  onClose: () => void;
};

/** 카페 음악 창: 카페에 있는 모두가 같은 곡을 같은 위치로 들어요 */
export function MusicModal({ state, offset, duration, people, onChanged, onClose }: Props) {
  const [url, setUrl] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const has = !!state.video_id;
  const [, setTick] = useState(0);
  useEffect(() => {
    if (!has) return;
    const id = window.setInterval(() => setTick((n) => n + 1), 1000);
    return () => window.clearInterval(id);
  }, [has]);

  const run = async (action: MusicAction, opts: { videoId?: string; title?: string; sec?: number } = {}) => {
    setBusy(true);
    setErr("");
    try {
      onChanged(await setMusic(action, opts), action);
      if (action === "play_new") setUrl("");
    } catch (e) {
      setErr(cinemaError(e).replace("영화관", "카페"));
    } finally {
      setBusy(false);
    }
  };
  const playLink = () => {
    const id = youtubeId(url);
    if (!id) return setErr("유튜브 영상 링크가 아니에요. youtube.com/watch?v=… 이나 youtu.be/… 링크를 붙여 넣어 주세요.");
    void run("play_new", { videoId: id });
  };

  return (
    <Modal title="카페에서 같이 음악 듣기" sub={`손님 ${people}명이 같은 곡을 같은 시간으로 들어요`} icon={<NoteIcon />} soft onClose={onClose}>
      <div className="reward" style={{ background: has ? "var(--lemon)" : "var(--white)" }}>
        {has ? (
          <span style={{ flex: 1 }}>
            <b>{state.paused_at !== null ? "일시정지" : "지금 나오는 곡"}</b> · {state.title ?? "유튜브 링크로 올린 곡"}
          </span>
        ) : (
          <span>아직 나오는 곡이 없어요. 아래에서 곡을 고르면 카페에 있는 모두에게 들려요.</span>
        )}
      </div>
      {has && (
        <PlaybackControls
          state={state}
          offset={offset}
          duration={duration}
          busy={busy}
          onAction={(a, sec) => void run(a, { sec })}
        />
      )}
      {err && (
        <p className="small" role="alert" style={{ margin: 0, color: "var(--rose-dark)" }}>
          {err}
        </p>
      )}
      {MOODS.map((m) => (
        <div key={m} className="field">
          <div className="flabel">{m}</div>
          <div className="chips">
            {SONGS.filter((s) => s.mood === m && s.videoId).map((s) => (
              <button
                key={s.videoId}
                type="button"
                className={`chip line${state.video_id === s.videoId ? " on" : ""}`}
                disabled={busy}
                onClick={() => void run("play_new", { videoId: s.videoId, title: `${s.title} · ${s.artist}` })}
              >
                {s.title} · {s.artist}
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
          onChange={(e) => {
            setUrl(e.target.value);
            setErr("");
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.nativeEvent.isComposing) {
              e.preventDefault();
              playLink();
            }
          }}
        />
        <button type="button" className="btn primary" disabled={busy} onClick={playLink}>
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
