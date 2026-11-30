import { callRpc, RpcError, type ILoveResult } from "@/shared/supabase";
import type { TCategory, TFeedSort, ILetterView } from "./types";

const FEED_PAGE_SIZE = 30;
const DAILY_LIMIT_CODE = "daily_limit";
const DEFAULT_DAILY_LIMIT_MESSAGE = "오늘은 더 쓸 수 없어요. 내일 다시 써 주세요.";
const UNKNOWN_RPC_ERROR_MESSAGE = "잠시 뒤에 다시 시도해 주세요.";
const NETWORK_ERROR_MESSAGE = "연결이 불안정해요. 잠시 뒤에 다시 시도해 주세요.";

const ERROR_MESSAGES: Record<string, string> = {
  empty_body: "한 글자 이상 적어 주세요.",
  too_long: "글자 수가 너무 많아요.",
  own_letter: "내 편지에는 할 수 없어요.",
  not_found: "이 편지는 더 이상 볼 수 없어요.",
  not_signed_in: "로그인이 풀렸어요. 다시 로그인해 주세요.",
  no_profile: "프로필을 먼저 만들어 주세요.",
};

export const sendLetter = (category: TCategory, body: string) =>
  callRpc<ILoveResult & { letter_id: string }>("send_letter", { p_category: category, p_body: body });

export const getRandomLetter = (excludeId?: string) =>
  callRpc<ILetterView | null>("get_random_letter", { p_exclude_id: excludeId ?? null });

export const getLetter = (letterId: string, isGuest = false) => callRpc<ILetterView>(isGuest ? "guest_letter" : "get_letter", { p_letter_id: letterId });

interface IGetFeedParams {
  category: TCategory | null;
  sort: TFeedSort;
  offset: number;
  isGuest?: boolean;
  limit?: number;
}

export const getFeed = ({ category, sort, offset, isGuest = false, limit = FEED_PAGE_SIZE }: IGetFeedParams) =>
  callRpc<ILetterView[]>(isGuest ? "guest_feed" : "get_feed", { p_category: category, p_sort: sort, p_limit: limit, p_offset: offset });

export const sendReply = (letterId: string, body: string) =>
  callRpc<ILoveResult & { reply_id: string }>("send_reply", { p_letter_id: letterId, p_body: body });

export const likeLetter = (letterId: string) => callRpc<ILoveResult & { hearts: number }>("like_letter", { p_letter_id: letterId });

export const hideLetter = (letterId: string) => callRpc<{ ok: true }>("hide_letter", { p_letter_id: letterId });
export const unhideAll = () => callRpc<{ ok: true }>("unhide_all");
export const reportLetter = (letterId: string) => callRpc<{ ok: true }>("report_letter", { p_letter_id: letterId });
export const getMyLetters = () => callRpc<ILetterView[]>("get_my_letters");

export function letterErrorText(error: unknown, dailyLimitMessage = DEFAULT_DAILY_LIMIT_MESSAGE): string {
  if (!(error instanceof RpcError)) return NETWORK_ERROR_MESSAGE;
  if (error.code === DAILY_LIMIT_CODE) return dailyLimitMessage;
  return ERROR_MESSAGES[error.code] ?? UNKNOWN_RPC_ERROR_MESSAGE;
}
