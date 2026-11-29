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

// [정책]: 가수, 소속사, 방송사, 음원 배급사의 공식 채널 영상 중 퍼가기가 허용된 것만 골라요. 영상이 내려가거나 퍼가기가 막히면 창에 유튜브 링크가 대신 보여요. (R-17)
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

const YEAR_WEIGHT = 10000;
const MONTH_WEIGHT = 100;
const TODAY_SONG_MULTIPLIER = 7;
const YOUTUBE_SEARCH_URL = "https://www.youtube.com/results?search_query=";

const toDateNumber = (date: Date) => date.getFullYear() * YEAR_WEIGHT + (date.getMonth() + 1) * MONTH_WEIGHT + date.getDate();

// [정책]: 같은 날에는 모두에게 같은 오늘의 노래를 골라 줘요.
export function todaySong(date = new Date()): ISong {
  return SONGS[(toDateNumber(date) * TODAY_SONG_MULTIPLIER) % SONGS.length];
}

export const searchUrl = (song: ISong) => `${YOUTUBE_SEARCH_URL}${encodeURIComponent(`${song.artist} ${song.title}`)}`;
