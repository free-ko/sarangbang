"use client";

import { useEffect, useState } from "react";
import { Modal } from "@/shared/ui/Modal";
import { cinemaError, cinemaSec, mmss, REACTIONS, seekCinema, setCinema, youtubeId, type CinemaAction, type CinemaResponse, type CinemaState } from "./cinema";

const FilmIcon = () => (
  <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="#2B2A33" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3" y="6" width="18" height="13" rx="2" fill="#4A3B5C" />
    <path d="M10 10l5 2.5-5 2.5z" fill="#FFD27A" stroke="#FFD27A" />
    <path d="M7 3l3 3M17 3l-3 3" />
  </svg>
);

type Props = {
  state: CinemaState;
  offset: number;
  /** 영상 길이(초). 플레이어가 알려 주기 전에는 0이에요 */
  duration: number;
  people: number;
  /** 같이 영화를 보는 중이면 상대 이름 */
  dateWith: string | null;
  /** set_cinema가 성공하면 불려요. 채널로 cinema_sync를 보내요 */
  onChanged: (res: CinemaResponse, action: CinemaAction) => void;
  onReact: (text: string) => void;
  onEndDate: () => void;
  onClose: () => void;
};

/** 영화관 창 (US-27 · 29). 화면 아래쪽에 붙어서 뒤의 스크린이 보여요 */
export function CinemaModal({ state, offset, duration, people, dateWith, onChanged, onReact, onEndDate, onClose }: Props) {
  const [url, setUrl] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const has = !!state.video_id;
  const pos = cinemaSec(state, offset);
  /** 진행 막대를 끄는 동안 보여 줄 위치 (손을 떼면 그 위치로 옮겨요) */
  const [drag, setDrag] = useState<number | null>(null);
  const seekTo = (sec: number) => void run("seek", Math.max(0, duration ? Math.min(duration - 1, sec) : sec));
  // 경과 시간을 1초마다 다시 그려요
  const [, setTick] = useState(0);
  useEffect(() => {
    if (!has) return;
    const id = window.setInterval(() => setTick((n) => n + 1), 1000);
    return () => window.clearInterval(id);
  }, [has]);
  const paused = state.paused_at !== null;

  const run = async (action: CinemaAction, arg?: string | number) => {
    setBusy(true);
    setErr("");
    try {
      const res = action === "seek" ? await seekCinema(Number(arg)) : await setCinema(action, arg as string | undefined);
      onChanged(res, action);
      if (action === "play_new") setUrl("");
    } catch (e) {
      setErr(cinemaError(e));
    } finally {
      setBusy(false);
    }
  };
  const play = () => {
    const id = youtubeId(url);
    if (!id) return setErr("유튜브 영상 링크가 아니에요. youtube.com/watch?v=… 이나 youtu.be/… 링크를 붙여 넣어 주세요.");
    void run("play_new", id);
  };

  return (
    <Modal
      title={dateWith ? "둘이서 영화 보기" : "사랑방 영화관"}
      sub={dateWith ? `${dateWith}님과 커플석에 나란히 앉았어요` : `관객 ${people}명이 같은 영상을 같은 시간으로 함께 봐요`}
      icon={<FilmIcon />}
      soft
      onClose={onClose}
    >
      <div className="reward" style={{ background: has ? "var(--lemon)" : "var(--white)" }}>
        {has ? (
          <>
            <span style={{ flex: 1 }}>
              <b>{paused ? "일시정지" : "상영 중"}</b> · 영상 {state.video_id}
            </span>
            <b>{mmss(cinemaSec(state, offset))}</b>
          </>
        ) : (
          <span>아직 상영 중인 영상이 없어요. 유튜브 링크를 올리면 바로 상영해요.</span>
        )}
      </div>
      <label htmlFor="cineUrl" style={{ fontWeight: 700, fontSize: 14 }}>
        {has ? "다른 영상으로 바꾸기" : "유튜브 링크"}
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
          onChange={(e) => {
            setUrl(e.target.value);
            setErr("");
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.nativeEvent.isComposing) {
              e.preventDefault();
              play();
            }
          }}
        />
        <button type="button" className="btn primary" disabled={busy} onClick={play}>
          상영하기
        </button>
      </div>
      {err && (
        <p className="small" role="alert" style={{ margin: 0, color: "var(--rose-dark)" }}>
          {err}
        </p>
      )}
      {has && (
        <>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span className="small" style={{ minWidth: 42, textAlign: "right" }}>
              {mmss(drag ?? pos)}
            </span>
            <input
              type="range"
              aria-label="재생 위치"
              min={0}
              max={Math.max(1, Math.floor(duration || pos + 1))}
              step={1}
              value={Math.floor(drag ?? pos)}
              disabled={!duration || busy}
              onChange={(e) => setDrag(Number(e.target.value))}
              onPointerUp={() => {
                if (drag !== null) seekTo(drag);
                setDrag(null);
              }}
              onKeyUp={() => {
                if (drag !== null) seekTo(drag);
                setDrag(null);
              }}
              style={{ flex: 1, accentColor: "var(--rose)" }}
            />
            <span className="small" style={{ minWidth: 42 }}>
              {duration ? mmss(duration) : "--:--"}
            </span>
          </div>
          <div className="chips">
            <button type="button" className="btn small" disabled={busy} aria-label="10초 뒤로" onClick={() => seekTo(pos - 10)}>
              ⏪ 10초
            </button>
            <button type="button" className="btn small primary" disabled={busy} onClick={() => run(paused ? "resume" : "pause")}>
              {paused ? "▶ 다시 재생" : "⏸ 일시정지"}
            </button>
            <button type="button" className="btn small" disabled={busy} aria-label="10초 앞으로" onClick={() => seekTo(pos + 10)}>
              10초 ⏩
            </button>
            <button type="button" className="btn small" disabled={busy} onClick={() => run("restart")}>
              처음부터
            </button>
            <a className="btn small" href={`https://www.youtube.com/watch?v=${state.video_id}`} target="_blank" rel="noopener noreferrer">
              유튜브에서 열기
            </a>
          </div>
          <p className="small" style={{ margin: 0 }}>
            누가 재생 · 일시정지 · 위치를 바꾸면 영화관에 있는 모두의 화면이 같이 움직여요.
          </p>
          <div className="chips">
            {REACTIONS.map((r) => (
              <button key={r} type="button" className="chip" onClick={() => onReact(r)}>
                {r}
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
