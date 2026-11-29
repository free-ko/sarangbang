// [정책]: 사랑 운세는 모두 브라우저에서 계산하고 서버로 보내는 값이 없어요. (R-06)

export const WEATHERS = [
  { id: "맑음", bonus: 4, line: "햇살처럼 솔직하게 마음을 말하기 좋은 날이에요." },
  { id: "흐림", bonus: 0, line: "서두르지 말고 상대 이야기를 먼저 들어 보세요." },
  { id: "비", bonus: 2, line: "따뜻한 차 한 잔 같은 작은 배려가 마음을 움직여요." },
  { id: "눈", bonus: 5, line: "오래 마음에 둔 말을 꺼내 보기 좋은 날이에요." },
  { id: "바람", bonus: 3, line: "새로운 사람과 이야기가 술술 풀리는 날이에요." },
] as const;
export type TWeatherId = (typeof WEATHERS)[number]["id"];

const CLOUDY_WEATHER = WEATHERS[1];

const MESSAGES = [
  "먼저 건넨 짧은 인사가 오늘의 분위기를 바꿔요.",
  "마음을 숨기기보다 조금 드러낼 때 좋은 일이 생겨요.",
  "오랜만에 연락이 닿은 사람과 이야기가 잘 통해요.",
  "서운한 마음은 차분하게 말하면 오히려 가까워져요.",
  "상대의 작은 변화를 알아봐 주면 큰 점수를 얻어요.",
  "혼자 보내는 시간이 마음을 정리하는 데 도움이 돼요.",
  "웃음이 많은 날이에요. 가벼운 농담이 마음을 열어요.",
  "약속은 짧고 확실하게 잡을수록 잘 풀려요.",
  "고민을 털어놓으면 생각보다 쉽게 답이 보여요.",
  "오늘은 듣는 쪽에 서면 마음을 얻어요.",
  "작은 메시지 하나가 오래 기억에 남아요.",
  "조급함을 내려놓으면 흐름이 자연스럽게 이어져요.",
];
const ITEMS = ["따뜻한 캔커피", "손편지", "작은 사탕", "손수건", "핸드크림", "필름 카메라", "머리끈", "줄 이어폰"];
const COLORS: [string, string][] = [
  ["#E8607A", "딸기 분홍"],
  ["#6C8FD9", "하늘 파랑"],
  ["#7DBB6A", "풀잎 초록"],
  ["#F2B640", "햇살 노랑"],
  ["#A77BD9", "라벤더 보라"],
  ["#FFFFFF", "눈송이 하양"],
];
export type TLuckyPlace = "mail" | "board" | "beach" | "song";
const PLACES: [TLuckyPlace, string][] = [
  ["mail", "우체통"],
  ["board", "게시판"],
  ["beach", "유리병 바닷가"],
  ["song", "주크박스"],
];
const TTI_ANIMALS = ["쥐", "소", "호랑이", "토끼", "용", "뱀", "말", "양", "원숭이", "닭", "개", "돼지"];
const RAT_YEAR_OFFSET = 4;
const ZODIAC_END_DATES: [number, number, string][] = [
  [1, 19, "염소자리"],
  [2, 18, "물병자리"],
  [3, 20, "물고기자리"],
  [4, 19, "양자리"],
  [5, 20, "황소자리"],
  [6, 21, "쌍둥이자리"],
  [7, 22, "게자리"],
  [8, 22, "사자자리"],
  [9, 23, "처녀자리"],
  [10, 22, "천칭자리"],
  [11, 21, "전갈자리"],
  [12, 21, "사수자리"],
  [12, 31, "염소자리"],
];
const FALLBACK_ZODIAC = "염소자리";

const BASE_SCORE = 55;
const SCORE_SPREAD = 41;
const MAX_SCORE = 99;
const ITEM_SEED_SHIFT = 5;
const COLOR_SEED_SHIFT = 9;
const PLACE_SEED_SHIFT = 13;

const FNV1A_OFFSET_BASIS = 2166136261;
const FNV1A_PRIME = 16777619;

export function hashString(text: string): number {
  let hash = FNV1A_OFFSET_BASIS;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, FNV1A_PRIME);
  }
  return hash >>> 0;
}

export function zodiac(month: number, day: number) {
  for (const [endMonth, endDay, signName] of ZODIAC_END_DATES) {
    if (month < endMonth || (month === endMonth && day <= endDay)) return signName;
  }
  return FALLBACK_ZODIAC;
}

const toTwoDigits = (value: number) => String(value).padStart(2, "0");

export const getTodayKey = (date = new Date()) => `${date.getFullYear()}-${toTwoDigits(date.getMonth() + 1)}-${toTwoDigits(date.getDate())}`;

const toTti = (birthYear: number) => {
  const animalCount = TTI_ANIMALS.length;
  return TTI_ANIMALS[(((birthYear - RAT_YEAR_OFFSET) % animalCount) + animalCount) % animalCount];
};

export interface IFortune {
  star: string;
  tti: string;
  score: number;
  weather: (typeof WEATHERS)[number];
  message: string;
  item: string;
  color: [string, string];
  place: [TLuckyPlace, string];
}

interface IReadFortuneParams {
  birth: string;
  weatherId: TWeatherId;
  day: string;
}

// [정책]: 같은 날 같은 생년월일과 날씨면 결과가 같아요.
export function readFortune({ birth, weatherId, day }: IReadFortuneParams): IFortune {
  const [birthYear, birthMonth, birthDay] = birth.split("-").map(Number);
  const weather = WEATHERS.find((weatherOption) => weatherOption.id === weatherId) ?? CLOUDY_WEATHER;
  const seed = hashString(`${birth}|${day}|${weatherId}`);
  return {
    star: zodiac(birthMonth, birthDay),
    tti: toTti(birthYear),
    score: Math.min(MAX_SCORE, BASE_SCORE + (seed % SCORE_SPREAD) + weather.bonus),
    weather,
    message: MESSAGES[seed % MESSAGES.length],
    item: ITEMS[(seed >>> ITEM_SEED_SHIFT) % ITEMS.length],
    color: COLORS[(seed >>> COLOR_SEED_SHIFT) % COLORS.length],
    place: PLACES[(seed >>> PLACE_SEED_SHIFT) % PLACES.length],
  };
}

const FORTUNE_STORAGE_KEY = "sarangbang:fortune";
export interface ISavedFortune { birth: string; weather: TWeatherId; date: string }

// [정책]: 생년월일은 이 브라우저(localStorage)에만 저장해요. (D-03)
export function loadFortune(): ISavedFortune | null {
  try {
    const savedFortune = JSON.parse(window.localStorage.getItem(FORTUNE_STORAGE_KEY) ?? "null") as Partial<ISavedFortune> | null;
    if (!savedFortune || typeof savedFortune.birth !== "string") return null;
    return savedFortune as ISavedFortune;
  } catch {
    return null;
  }
}

export function saveFortune(fortune: ISavedFortune) {
  try {
    window.localStorage.setItem(FORTUNE_STORAGE_KEY, JSON.stringify(fortune));
  } catch {
    // [정책]: 저장하지 못해도 이번 결과는 그대로 보여 줘요.
  }
}
