import type { TClothColor } from "./names";
import type { TQuestProgress } from "@/features/quests";

/** get_me 반환값. 사용자 id·이메일은 들어 있지 않아요 (R-02). */
export interface IMe {
  nickname: string;
  color: TClothColor;
  love: number;
  level: number;
  is_admin: boolean;
  /** 내 편지에 새로 달린 답장 수 */
  unread_count?: number;
  /** 가장 최근에 온 새 답장의 닉네임 */
  latest_reply_from?: string | null;
  /** 오늘 퀘스트 진행도 */
  quests?: TQuestProgress;
  /** 연속 출석 일수 */
  streak?: number;
  /** 오늘 첫 접속이면 출석 보상 (get_me) */
  attendance?: { gained: number; streak: number } | null;
}
