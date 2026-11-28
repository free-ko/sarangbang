"use client";

import { useState } from "react";
import { Modal } from "@/shared/ui/Modal";
import { MOOD_LINE, MOODS, SONGS, searchUrl, todaySong, type Mood, type Song } from "./songs";

const Record = ({ size, spin = true }: { size: number; spin?: boolean }) => (
  <svg className={spin ? "a-spin" : undefined} width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
    <circle cx="24" cy="24" r="22" fill="#2B2A33" />
    <circle cx="24" cy="24" r="16" fill="none" stroke="#55535E" strokeWidth="1.5" />
    <circle cx="24" cy="24" r="12" fill="none" stroke="#55535E" strokeWidth="1" />
    <circle cx="24" cy="24" r="8" fill="#E8607A" />
    <circle cx="24" cy="24" r="2.5" fill="#FFF8EE" />
  </svg>
);

type Props = {
  questDone: boolean;
  /** 재생 버튼을 누르면 불려요. 퀘스트 · 말풍선 · 채팅 알림을 처리해요 */
  onListen: (song: Song) => void;
  onClose: () => void;
};

/** 사랑 노래 주크박스 (US-14). 영상 ID가 있으면 창 안에서, 없으면 유튜브 검색 결과를 새 창으로 열어요 */
export function JukeboxModal({ questDone, onListen, onClose }: Props) {
  const [mood, setMood] = useState<Mood | null>(null);
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState<string | null>(null);
  const list = mood ? SONGS.filter((s) => s.mood === mood) : null;
  const song = list ? list[idx % list.length] : todaySong();

  const pickMood = (m: Mood | null) => {
    setMood(m);
    setIdx(0);
    setPlaying(null);
  };

  return (
    <Modal
      title="사랑 노래 주크박스"
      sub={mood ? `${MOOD_LINE[mood]} 들어 보세요` : "오늘의 사랑 노래를 골라 왔어요"}
      icon={<Record size={46} />}
      onClose={onClose}
    >
      <div className="song-card">
        <Record size={96} spin={!!playing} />
        <div className="info">
          <span className="tagpill">{mood ?? `오늘의 노래 · ${song.mood}`}</span>
          <span className="title">{song.title}</span>
          <span style={{ fontSize: 16, color: "var(--ink-soft)" }}>{song.artist}</span>
        </div>
      </div>
      {playing === song.videoId && song.videoId && (
        <iframe
          title={`${song.title} - ${song.artist}`}
          src={`https://www.youtube-nocookie.com/embed/${song.videoId}?autoplay=1`}
          allow="autoplay; encrypted-media"
          style={{ width: "100%", aspectRatio: "16 / 9", border: "2.5px solid var(--ink)", borderRadius: 12 }}
        />
      )}
      <div className="actions">
        {song.videoId ? (
          <button
            type="button"
            className="btn primary"
            onClick={() => {
              setPlaying(song.videoId);
              onListen(song);
            }}
          >
            여기서 듣기{!questDone && <span className="plus">퀘스트 ♥+1</span>}
          </button>
        ) : (
          <a className="btn primary" href={searchUrl(song)} target="_blank" rel="noopener noreferrer" onClick={() => onListen(song)}>
            유튜브에서 듣기{!questDone && <span className="plus">퀘스트 ♥+1</span>}
          </a>
        )}
        {mood && (
          <button
            type="button"
            className="btn"
            onClick={() => {
              setIdx((i) => i + 1);
              setPlaying(null);
            }}
          >
            다른 곡 추천
          </button>
        )}
      </div>
      {!song.videoId && (
        <p className="small" style={{ margin: 0 }}>
          유튜브 검색 결과가 새 창으로 열려요.
        </p>
      )}
      <div className="field">
        <div className="flabel">지금 마음은 어떤가요?</div>
        <div className="chips">
          {([null, ...MOODS] as (Mood | null)[]).map((m) => (
            <button key={m ?? "today"} type="button" className={`chip${m === mood ? " on" : ""}`} aria-pressed={m === mood} onClick={() => pickMood(m)}>
              {m ?? "오늘의 노래"}
            </button>
          ))}
        </div>
      </div>
    </Modal>
  );
}
