import type { TClothColor } from "./names";
import type { TQuestProgress } from "@/features/quests";

interface IAttendanceReward {
  gained: number;
  streak: number;
}

// [정책]: get_me 응답에는 사용자 id와 이메일을 넣지 않아요. (R-02)
export interface IMe {
  nickname: string;
  color: TClothColor;
  love: number;
  level: number;
  is_admin: boolean;
  unread_count?: number;
  latest_reply_from?: string | null;
  quests?: TQuestProgress;
  streak?: number;
  // [백엔드]: get_me는 오늘 첫 접속일 때만 attendance에 출석 보상을 채워 보내요.
  attendance?: IAttendanceReward | null;
}
