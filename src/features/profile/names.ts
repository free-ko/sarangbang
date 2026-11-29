// [주의]: 서버 is_valid_nickname()과 같은 목록이어야 해요. 한쪽만 바꾸면 저장할 때 invalid_nickname 오류가 나요.
export const ADJECTIVES = ["수줍은", "설레는", "다정한", "용감한", "포근한", "반짝이는", "엉뚱한", "느긋한", "씩씩한", "말랑한"] as const;
export const ANIMALS = ["고양이", "펭귄", "다람쥐", "여우", "토끼", "곰", "강아지", "부엉이", "햄스터", "수달"] as const;

export const COLORS = [
  { value: "#E8607A", name: "분홍" },
  { value: "#6C8FD9", name: "파랑" },
  { value: "#7DBB6A", name: "초록" },
  { value: "#F2B640", name: "노랑" },
  { value: "#A77BD9", name: "보라" },
] as const;

export type TClothColor = (typeof COLORS)[number]["value"];

const pickRandom = <TItem,>(list: readonly TItem[]): TItem => list[Math.floor(Math.random() * list.length)];

export function randomNickname(current?: string): string {
  let nextNickname: string;
  do {
    nextNickname = `${pickRandom(ADJECTIVES)} ${pickRandom(ANIMALS)}`;
  } while (nextNickname === current);
  return nextNickname;
}

export const randomColor = (): TClothColor => pickRandom(COLORS).value;
