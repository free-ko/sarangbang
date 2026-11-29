"use client";

import { useState } from "react";
import { Modal } from "@/shared/ui";
import { MOOD_LINE, MOODS, SONGS, searchUrl, todaySong, type TMood, type ISong } from "./songs";
import { SongPlayer } from "./SongPlayer";

const MOOD_OPTIONS: (TMood | null)[] = [null, ...MOODS];
const TODAY_MOOD_LABEL = "오늘의 노래";
const YOUTUBE_WATCH_URL = "https://www.youtube.com/watch?v=";

interface IVinylRecordProps {
  size: number;
  isSpinning?: boolean;
}

const VinylRecord = ({ size, isSpinning = true }: IVinylRecordProps) => (
  <svg className={isSpinning ? "a-spin" : undefined} width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
    <circle cx="24" cy="24" r="22" fill="#2B2A33" />
    <circle cx="24" cy="24" r="16" fill="none" stroke="#55535E" strokeWidth="1.5" />
    <circle cx="24" cy="24" r="12" fill="none" stroke="#55535E" strokeWidth="1" />
    <circle cx="24" cy="24" r="8" fill="#E8607A" />
    <circle cx="24" cy="24" r="2.5" fill="#FFF8EE" />
  </svg>
);

const QuestRewardTag = () => <span className="plus">퀘스트 ♥+1</span>;

interface IJukeboxModalProps {
  isQuestDone: boolean;
  onListen: (song: ISong) => void;
  onClose: () => void;
}

export function JukeboxModal({ isQuestDone, onListen, onClose }: IJukeboxModalProps) {
  const [mood, setMood] = useState<TMood | null>(null);
  const [songIndex, setSongIndex] = useState<number>(0);
  const [playingVideoId, setPlayingVideoId] = useState<string | null>(null);
  const moodSongs = mood ? SONGS.filter((song) => song.mood === mood) : null;
  const song = moodSongs ? moodSongs[songIndex % moodSongs.length] : todaySong();

  const handleMoodPick = (pickedMood: TMood | null) => {
    setMood(pickedMood);
    setSongIndex(0);
    setPlayingVideoId(null);
  };

  const handleListenClick = () => {
    setPlayingVideoId(song.videoId);
    onListen(song);
  };

  const handleNextSongClick = () => {
    setSongIndex((previousIndex) => previousIndex + 1);
    setPlayingVideoId(null);
  };

  return (
    <Modal
      title="사랑 노래 주크박스"
      sub={mood ? `${MOOD_LINE[mood]} 들어 보세요` : "오늘의 사랑 노래를 골라 왔어요"}
      icon={<VinylRecord size={46} />}
      onClose={onClose}
    >
      <div className="song-card">
        <VinylRecord size={96} isSpinning={!!playingVideoId} />
        <div className="info">
          <span className="tagpill">{mood ?? `${TODAY_MOOD_LABEL} · ${song.mood}`}</span>
          <span className="title">{song.title}</span>
          <span style={{ fontSize: 16, color: "var(--ink-soft)" }}>{song.artist}</span>
        </div>
      </div>
      {playingVideoId === song.videoId && song.videoId && <SongPlayer key={song.videoId} videoId={song.videoId} fallbackUrl={`${YOUTUBE_WATCH_URL}${song.videoId}`} />}
      <div className="actions">
        {song.videoId ? (
          <button type="button" className="btn primary" onClick={handleListenClick}>
            ▶ 바로 듣기{!isQuestDone && <QuestRewardTag />}
          </button>
        ) : (
          <a className="btn primary" href={searchUrl(song)} target="_blank" rel="noopener noreferrer" onClick={() => onListen(song)}>
            유튜브에서 듣기{!isQuestDone && <QuestRewardTag />}
          </a>
        )}
        {mood && (
          <button type="button" className="btn" onClick={handleNextSongClick}>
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
          {MOOD_OPTIONS.map((moodOption) => (
            <button
              key={moodOption ?? "today"}
              type="button"
              className={`chip${moodOption === mood ? " on" : ""}`}
              aria-pressed={moodOption === mood}
              onClick={() => handleMoodPick(moodOption)}
            >
              {moodOption ?? TODAY_MOOD_LABEL}
            </button>
          ))}
        </div>
      </div>
    </Modal>
  );
}
