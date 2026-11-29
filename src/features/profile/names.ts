// PRD 8. 규칙 상세 > 무작위 닉네임. 서버 is_valid_nickname()과 목록을 똑같이 유지해요.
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

const pick = <T,>(list: readonly T[]): T => list[Math.floor(Math.random() * list.length)];

export function randomNickname(current?: string): string {
  let next: string;
  do {
    next = `${pick(ADJECTIVES)} ${pick(ANIMALS)}`;
  } while (next === current);
  return next;
}

export const randomColor = (): TClothColor => pick(COLORS).value;
