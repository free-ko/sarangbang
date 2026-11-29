// [정책]: 레벨별 이름 · 필요한 사랑 수 · 아이템은 PRD 8. 사랑 포인트와 레벨을 따라요. (R-11)
export const LEVELS = [
  { level: 1, name: "사랑 알", requiredLove: 0, item: "알 속에서 두근두근" },
  { level: 2, name: "아기", requiredLove: 10, item: "알껍데기 모자" },
  { level: 3, name: "어린이", requiredLove: 30, item: "노란 목도리" },
  { level: 4, name: "사랑둥이", requiredLove: 60, item: "하트 새싹과 하트 풍선" },
  { level: 5, name: "사랑방 지킴이", requiredLove: 100, item: "왕관 · 날개 · 망토" },
] as const;

export type TLevel = (typeof LEVELS)[number];

export const getLevelInfo = (love: number): TLevel =>
  LEVELS.reduce<TLevel>((reachedLevel, level) => (love >= level.requiredLove ? level : reachedLevel), LEVELS[0]);

export const getNextLevel = (level: TLevel): TLevel | null => (LEVELS as readonly TLevel[])[level.level] ?? null;
