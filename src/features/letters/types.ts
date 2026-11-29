export const CATEGORIES = ["짝사랑", "썸", "연애 중", "이별", "가족 · 친구", "기타"] as const;
export type TCategory = (typeof CATEGORIES)[number];

export const CARD_BG: Record<TCategory, string> = {
  짝사랑: "#FFF8EE",
  썸: "#F7CDD7",
  "연애 중": "#FFF1B8",
  이별: "#CFE3FA",
  "가족 · 친구": "#D6F0E4",
  기타: "#FFFFFF",
};

export interface IReplyView {
  id: string;
  body: string;
  author_nickname: string;
  is_mine: boolean;
}

// [정책]: 편지 응답에는 글쓴이 id를 넣지 않아요. (R-02)
export interface ILetterView {
  id: string;
  category: TCategory;
  body: string;
  author_nickname: string;
  hearts: number;
  reply_count: number;
  is_mine: boolean;
  is_liked: boolean;
  replies?: IReplyView[] | null;
  // [백엔드]: new_replies는 get_my_letters 응답에만 있어요. 마지막으로 편지함을 연 뒤 새로 달린 답장 수예요.
  new_replies?: number;
}

export type TFeedSort = "hearts" | "new" | "need";
