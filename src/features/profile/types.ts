import type { ClothColor } from "./names";
import type { QuestProgress } from "@/features/quests/quests";

/** get_me 반환값. 사용자 id·이메일은 들어 있지 않아요 (R-02). */
export type Me = {
  nickname: string;
  color: ClothColor;
  love: number;
  level: number;
  is_admin: boolean;
  /** 내 편지에 새로 달린 답장 수 */
  unread_count?: number;
  /** 오늘 퀘스트 진행도 */
  quests?: QuestProgress;
};
