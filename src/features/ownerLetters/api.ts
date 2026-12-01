import { RpcError, callRpc } from "@/shared/supabase";

export const OWNER_LETTER_MAX_LENGTH = 500;
const ADMIN_LETTER_LIMIT = 50;

export interface IOwnerLetter {
  id: string;
  body: string;
  reply: string | null;
  is_new_reply: boolean;
  created_at: string;
  replied_at: string | null;
}

export interface IAdminOwnerLetter {
  id: string;
  nickname: string;
  body: string;
  reply: string | null;
  created_at: string;
  replied_at: string | null;
}

export const sendOwnerLetter = (body: string) => callRpc<{ id: string }>("send_owner_letter", { p_body: body });
export const getMyOwnerLetters = () => callRpc<IOwnerLetter[]>("my_owner_letters");
export const markOwnerRepliesSeen = () => callRpc<{ ok: true }>("mark_owner_replies_seen");
export const adminOwnerLetters = (limit = ADMIN_LETTER_LIMIT) => callRpc<IAdminOwnerLetter[]>("admin_owner_letters", { p_limit: limit });
export const adminReplyOwnerLetter = (letterId: string, reply: string) => callRpc<{ ok: true }>("admin_reply_owner_letter", { p_id: letterId, p_reply: reply });

const ERROR_MESSAGES: Record<string, string> = {
  empty_body: "한 글자 이상 적어 주세요.",
  too_long: "500자 안으로 적어 주세요.",
  daily_limit: "주인장에게 쓰는 편지는 하루 3통까지예요. 내일 또 써 주세요.",
  no_profile: "프로필을 먼저 만들어 주세요.",
  not_admin: "운영자만 할 수 있어요.",
  not_found: "이 편지를 찾지 못했어요.",
};
const DEFAULT_ERROR_MESSAGE = "잠시 뒤에 다시 시도해 주세요.";

export function ownerLetterErrorText(error: unknown) {
  if (!(error instanceof RpcError)) return DEFAULT_ERROR_MESSAGE;
  return ERROR_MESSAGES[error.code] ?? DEFAULT_ERROR_MESSAGE;
}

const DATE_FORMAT = new Intl.DateTimeFormat("ko-KR", { month: "long", day: "numeric", hour: "numeric", minute: "2-digit", timeZone: "Asia/Seoul" });
export const formatLetterDate = (isoDate: string) => DATE_FORMAT.format(new Date(isoDate));
