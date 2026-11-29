import { callRpc, RpcError, type ILoveResult } from "@/shared/supabase";
import type { TCategory, TFeedSort, ILetterView } from "./types";

export const sendLetter = (category: TCategory, body: string) =>
  callRpc<ILoveResult & { letter_id: string }>("send_letter", { p_category: category, p_body: body });

export const getRandomLetter = (excludeId?: string) =>
  callRpc<ILetterView | null>("get_random_letter", { p_exclude_id: excludeId ?? null });

export const getLetter = (letterId: string) => callRpc<ILetterView>("get_letter", { p_letter_id: letterId });

export const getFeed = (category: TCategory | null, sort: TFeedSort, limit = 30, offset = 0) =>
  callRpc<ILetterView[]>("get_feed", { p_category: category, p_sort: sort, p_limit: limit, p_offset: offset });

export const sendReply = (letterId: string, body: string) =>
  callRpc<ILoveResult & { reply_id: string }>("send_reply", { p_letter_id: letterId, p_body: body });

export const likeLetter = (letterId: string) => callRpc<ILoveResult & { hearts: number }>("like_letter", { p_letter_id: letterId });

export const hideLetter = (letterId: string) => callRpc<{ ok: true }>("hide_letter", { p_letter_id: letterId });
export const unhideAll = () => callRpc<{ ok: true }>("unhide_all");
export const reportLetter = (letterId: string) => callRpc<{ ok: true }>("report_letter", { p_letter_id: letterId });
export const getMyLetters = () => callRpc<ILetterView[]>("get_my_letters");

const MESSAGES: Record<string, string> = {
  empty_body: "한 글자 이상 적어 주세요.",
  too_long: "글자 수가 너무 많아요.",
  own_letter: "내 편지에는 할 수 없어요.",
  not_found: "이 편지는 더 이상 볼 수 없어요.",
  not_signed_in: "로그인이 풀렸어요. 다시 로그인해 주세요.",
  no_profile: "프로필을 먼저 만들어 주세요.",
};

/** 오류 코드를 화면 문구로 바꿔요. daily_limit은 편지·답장마다 문구가 달라요 */
export function errorText(e: unknown, dailyLimit = "오늘은 더 쓸 수 없어요. 내일 다시 써 주세요."): string {
  if (e instanceof RpcError) {
    if (e.code === "daily_limit") return dailyLimit;
    return MESSAGES[e.code] ?? "잠시 뒤에 다시 시도해 주세요.";
  }
  return "연결이 불안정해요. 잠시 뒤에 다시 시도해 주세요.";
}
