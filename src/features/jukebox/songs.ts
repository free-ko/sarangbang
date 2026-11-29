// 오늘의 노래 (PRD 8. 오늘의 노래, R-17)
// videoId: 퍼가기가 허용된 유튜브 영상 ID(11자리). 가수 · 소속사 · 방송사 · 음원 배급사의 공식 채널 영상만 골랐어요 (2026-11-28 확인).
// 영상이 내려가거나 퍼가기가 막히면 창에 "유튜브에서 듣기" 링크가 대신 보여요. 비워 두면 처음부터 유튜브 검색으로 열어요.

export const MOODS = ["짝사랑", "썸", "연애 중", "이별", "위로"] as const;
export type TMood = (typeof MOODS)[number];

export const MOOD_LINE: Record<TMood, string> = {
  짝사랑: "혼자 마음을 키우는 날에",
  썸: "설레는 마음이 커지는 날에",
  "연애 중": "옆 사람에게 고마운 날에",
  이별: "마음을 정리하고 싶은 날에",
  위로: "조금 지친 마음을 달래고 싶은 날에",
};

export interface ISong { mood: TMood; title: string; artist: string; videoId: string }

export const SONGS: ISong[] = [
  { mood: "짝사랑", title: "기다리다", artist: "윤하", videoId: "qDMa-jSouLU" },
  { mood: "짝사랑", title: "좋은 날", artist: "아이유", videoId: "jeqdYqsrsA0" },
  { mood: "짝사랑", title: "주저하는 연인들을 위해", artist: "잔나비", videoId: "GpQ222I1ULc" },
  { mood: "썸", title: "우주를 줄게", artist: "볼빨간사춘기", videoId: "9U8uA702xrE" },
  { mood: "썸", title: "사랑은 은하수 다방에서", artist: "10CM", videoId: "f06dSoQPX2U" },
  { mood: "썸", title: "선물", artist: "멜로망스", videoId: "qYYJqWsBb1U" },
  { mood: "썸", title: "벚꽃 엔딩", artist: "버스커 버스커", videoId: "tXV7dfvSefo" },
  { mood: "연애 중", title: "너의 모든 순간", artist: "성시경", videoId: "Dbxzh078jr4" },
  { mood: "연애 중", title: "모든 날, 모든 순간", artist: "폴킴", videoId: "64uidOIH2vY" },
  { mood: "연애 중", title: "오랜 날 오랜 밤", artist: "악동뮤지션", videoId: "wEQpfil0IYA" },
  { mood: "연애 중", title: "감사", artist: "김동률", videoId: "WvJb1PtpHB4" },
  { mood: "이별", title: "바람이 분다", artist: "이소라", videoId: "Fk__GLYSFMw" },
  { mood: "이별", title: "예뻤어", artist: "DAY6", videoId: "BS7tz2rAOSA" },
  { mood: "이별", title: "사랑했지만", artist: "김광석", videoId: "mBo2NwBu-GM" },
  { mood: "이별", title: "정말 사랑했을까", artist: "브라운 아이드 소울", videoId: "NsRHHcTJYUs" },
  { mood: "위로", title: "좋은 밤 좋은 꿈", artist: "너드커넥션", videoId: "fWnno0ZFjRQ" },
  { mood: "위로", title: "그건 아마 우리의 잘못은 아닐 거야", artist: "백예린", videoId: "IRNBtocmQ58" },
];

/** key = 연 × 10000 + 월 × 100 + 일, SONGS[(key × 7) % SONGS.length] */
export function todaySong(d = new Date()): ISong {
  const key = d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
  return SONGS[(key * 7) % SONGS.length];
}

export const searchUrl = (s: ISong) => `https://www.youtube.com/results?search_query=${encodeURIComponent(`${s.artist} ${s.title}`)}`;
