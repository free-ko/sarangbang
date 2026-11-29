export const QUESTS = [
  { id: "send", label: "고민 편지 보내기", goal: 1, bonus: 2 },
  { id: "reply", label: "답장 쓰기", goal: 2, bonus: 3 },
  { id: "heart", label: "공감 누르기", goal: 3, bonus: 1 },
  { id: "song", label: "오늘의 노래 듣기", goal: 1, bonus: 1 },
  { id: "fortune", label: "사랑 운세 보기", goal: 1, bonus: 1 },
] as const;

export type TQuestId = (typeof QUESTS)[number]["id"];
export type TQuestProgress = Partial<Record<TQuestId, number>>;
