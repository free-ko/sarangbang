import type { TSceneId } from "@/entities/scene";
import { callRpc, RpcError } from "@/shared/supabase";

const ADMIN_REPORT_LIMIT = 50;
const ADMIN_CHAT_LIMIT = 100;

export interface IChatRecord {
  id: number;
  nickname: string;
  body: string;
  is_mine: boolean;
}

interface IPostChatParams {
  scene: TSceneId;
  body: string;
  sid: string;
}

// [백엔드]: 실시간 전달은 서버가 srv:<장면> 채널로 하고, 이 기록은 새로고침과 늦게 온 사람을 위해 24시간만 보관해요.
export const postChat = ({ scene, body, sid }: IPostChatParams) => callRpc<{ id: number }>("post_chat", { p_scene: scene, p_body: body, p_sid: sid });

interface IConfessParams {
  scene: TSceneId;
  fromSid: string;
  toSid: string;
  text: string;
}

// [정책]: 고백과 대답은 서버가 이름을 붙여 보내서 다른 사람인 척 보낼 수 없어요.
export const sendConfess = ({ scene, fromSid, toSid, text }: IConfessParams) =>
  callRpc<{ ok: true }>("send_confess", { p_scene: scene, p_from_sid: fromSid, p_to_sid: toSid, p_line: text });
export const replyConfess = ({ scene, fromSid, toSid, text }: IConfessParams) =>
  callRpc<{ ok: true }>("reply_confess", { p_scene: scene, p_from_sid: fromSid, p_to_sid: toSid, p_reply: text });

export const muteSid = (sid: string) => callRpc<{ ok: true; count: number }>("mute_sid", { p_sid: sid });
export const unmuteAll = () => callRpc<{ ok: true; count: number }>("unmute_all");
export const mutedSids = (sids: string[]) => callRpc<{ sids: string[]; count: number }>("muted_sids", { p_sids: sids });
export const reportSid = (sid: string, reason: string) => callRpc<{ ok: true }>("report_sid", { p_sid: sid, p_reason: reason });
export const adminUserReports = (limit = ADMIN_REPORT_LIMIT) =>
  callRpc<{ id: number; nickname: string; reason: string | null; total: number }[]>("admin_user_reports", { p_limit: limit });
export const getChat = (scene: TSceneId, isGuest = false) => callRpc<IChatRecord[]>(isGuest ? "guest_chat" : "get_chat", { p_scene: scene });

export const adminListChat = (limit = ADMIN_CHAT_LIMIT) =>
  callRpc<{ id: number; scene: TSceneId; nickname: string; body: string; is_deleted: boolean }[]>("admin_list_chat", { p_limit: limit });
export const adminDeleteChat = (id: number) => callRpc<{ ok: true }>("admin_delete_chat", { p_id: id });

const CHAT_ERROR_MESSAGES: Record<string, string> = {
  too_fast: "채팅이 너무 빨라요. 잠시 뒤에 다시 보내 주세요",
  too_soon: "조금 있다가 다시 해 주세요",
  not_found: "상대가 자리를 떠났어요",
  not_signed_in: "로그인이 풀렸어요. 새로고침하거나 다시 로그인해 주세요",
};

export function chatError(error: unknown) {
  if (!(error instanceof RpcError)) return null;
  return CHAT_ERROR_MESSAGES[error.code] ?? null;
}
