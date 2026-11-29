export const CATEGORIES = ["짝사랑", "썸", "연애 중", "이별", "가족 · 친구", "기타"] as const;
export type TCategory = (typeof CATEGORIES)[number];

/** 게시판 카드 배경색 */
export const CARD_BG: Record<TCategory, string> = {
  짝사랑: "#FFF8EE",
  썸: "#F7CDD7",
  "연애 중": "#FFF1B8",
  이별: "#CFE3FA",
  "가족 · 친구": "#D6F0E4",
  기타: "#FFFFFF",
};

export interface IReplyView { id: string; body: string; author_nickname: string; is_mine: boolean }

/** 편지 반환 모양. 글쓴이 id는 들어 있지 않아요 */
export interface ILetterView {
  id: string;
  category: TCategory;
  body: string;
  author_nickname: string;
  hearts: number;
  reply_count: number;
  is_mine: boolean;
  liked: boolean;
  replies?: IReplyView[] | null;
  /** 내 편지함에서만: 마지막으로 연 뒤 새로 달린 답장 수 */
  new_replies?: number;
}

export type TFeedSort = "hearts" | "new" | "need";
