// 오늘의 노래 (PRD 8. 오늘의 노래, R-17)
// videoId: 퍼가기가 허용된 공식 유튜브 영상 ID(11자리). 비어 있으면 유튜브 검색 결과를 새 창으로 열어요.

export const MOODS = ["짝사랑", "썸", "연애 중", "이별", "위로"] as const;
export type Mood = (typeof MOODS)[number];

export const MOOD_LINE: Record<Mood, string> = {
  짝사랑: "혼자 마음을 키우는 날에",
  썸: "설레는 마음이 커지는 날에",
  "연애 중": "옆 사람에게 고마운 날에",
  이별: "마음을 정리하고 싶은 날에",
  위로: "조금 지친 마음을 달래고 싶은 날에",
};

export type Song = { mood: Mood; title: string; artist: string; videoId: string };

export const SONGS: Song[] = [
  { mood: "짝사랑", title: "기다리다", artist: "윤하", videoId: "" },
  { mood: "짝사랑", title: "좋은 날", artist: "아이유", videoId: "" },
  { mood: "짝사랑", title: "주저하는 연인들을 위해", artist: "잔나비", videoId: "" },
  { mood: "썸", title: "우주를 줄게", artist: "볼빨간사춘기", videoId: "" },
  { mood: "썸", title: "사랑은 은하수 다방에서", artist: "10CM", videoId: "" },
  { mood: "썸", title: "선물", artist: "멜로망스", videoId: "" },
  { mood: "썸", title: "벚꽃 엔딩", artist: "버스커 버스커", videoId: "" },
  { mood: "연애 중", title: "너의 모든 순간", artist: "성시경", videoId: "" },
  { mood: "연애 중", title: "모든 날, 모든 순간", artist: "폴킴", videoId: "" },
  { mood: "연애 중", title: "오랜 날 오랜 밤", artist: "악동뮤지션", videoId: "" },
  { mood: "연애 중", title: "감사", artist: "김동률", videoId: "" },
  { mood: "이별", title: "바람이 분다", artist: "이소라", videoId: "" },
  { mood: "이별", title: "예뻤어", artist: "DAY6", videoId: "" },
  { mood: "이별", title: "사랑했지만", artist: "김광석", videoId: "" },
  { mood: "이별", title: "정말 사랑했을까", artist: "브라운 아이드 소울", videoId: "" },
  { mood: "위로", title: "좋은 밤 좋은 꿈", artist: "너드커넥션", videoId: "" },
  { mood: "위로", title: "그건 아마 우리의 잘못은 아닐 거야", artist: "백예린", videoId: "" },
];

/** key = 연 × 10000 + 월 × 100 + 일, SONGS[(key × 7) % SONGS.length] */
export function todaySong(d = new Date()): Song {
  const key = d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
  return SONGS[(key * 7) % SONGS.length];
}

export const searchUrl = (s: Song) => `https://www.youtube.com/results?search_query=${encodeURIComponent(`${s.artist} ${s.title}`)}`;
