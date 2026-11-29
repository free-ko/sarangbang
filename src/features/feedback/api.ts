import { callRpc, RpcError } from "@/shared/supabase";

export const FB_CATS = ["건의", "불편", "칭찬", "아이디어"] as const;
export type TFeedbackCategory = (typeof FB_CATS)[number];

export const FB_STATUS = {
  접수: "#CFE3FA",
  "검토 중": "#FFF1B8",
  "반영 예정": "#F7CDD7",
  "반영 완료": "#D6F0E4",
  "반영 안 함": "#E4E2EA",
} as const;
export type TFeedbackStatus = keyof typeof FB_STATUS;

export type TFeedbackTab = "all" | "hot" | TFeedbackCategory;

/** 의견 반환 모양. 글쓴이 · 댓글 작성자 id는 들어 있지 않아요 */
export interface IFeedbackView {
  id: string;
  category: TFeedbackCategory;
  title: string;
  body: string;
  status: TFeedbackStatus;
  likes: number;
  comment_count: number;
  hot: boolean;
  is_mine: boolean;
  liked: boolean;
  comments?: { id: string; body: string; author_label: string; is_mine: boolean; is_admin: boolean }[] | null;
}

export const getFeedback = (tab: TFeedbackTab, limit = 20, offset = 0) =>
  callRpc<IFeedbackView[]>("get_feedback", { p_tab: tab, p_limit: limit, p_offset: offset });
export const getFeedbackPost = (id: string) => callRpc<IFeedbackView>("get_feedback_post", { p_post_id: id });
export const createFeedback = (category: TFeedbackCategory, title: string, body: string) =>
  callRpc<{ post_id: string }>("create_feedback", { p_category: category, p_title: title, p_body: body });
export const commentFeedback = (id: string, body: string) => callRpc<IFeedbackView>("comment_feedback", { p_post_id: id, p_body: body });
export const likeFeedback = (id: string) => callRpc<{ likes: number; hot: boolean }>("like_feedback", { p_post_id: id });
export const hideFeedback = (id: string) => callRpc("hide_feedback", { p_post_id: id });
export const unhideFeedbackAll = () => callRpc("unhide_feedback_all");
export const reportFeedback = (id: string) => callRpc("report_feedback", { p_post_id: id });
export const setFeedbackStatus = (id: string, status: TFeedbackStatus) =>
  callRpc("admin_set_feedback_status", { p_post_id: id, p_status: status });
export const deleteFeedback = (id: string) => callRpc("admin_delete_feedback", { p_id: id });
export const deleteFeedbackComment = (id: string) => callRpc("admin_delete_feedback_comment", { p_id: id });

const MESSAGES: Record<string, string> = {
  empty_title: "제목을 적어 주세요.",
  empty_body: "내용을 적어 주세요.",
  too_long: "글자 수가 너무 많아요.",
  daily_limit: "오늘은 의견을 10개까지 올릴 수 있어요.",
  own_post: "내 글에는 할 수 없어요.",
  not_found: "이 의견은 더 이상 볼 수 없어요.",
  not_admin: "운영자만 할 수 있어요.",
};

export function fbErrorText(e: unknown) {
  if (e instanceof RpcError) return MESSAGES[e.code] ?? "잠시 뒤에 다시 시도해 주세요.";
  return "연결이 불안정해요. 잠시 뒤에 다시 시도해 주세요.";
}
