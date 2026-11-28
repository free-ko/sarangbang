import { callRpc, RpcError } from "@/shared/supabase/rpc";
import type { SceneId } from "@/features/village/world/constants";

export type ChatRecord = { id: number; nickname: string; body: string; is_mine: boolean };

/** 채팅 기록 남기기. 실시간 전달은 장면 채널이 하고, 여기서는 새로고침 · 늦게 온 사람을 위해 24시간만 보관해요 (0008) */
export const postChat = (scene: SceneId, body: string, sid: string) => callRpc<{ id: number }>("post_chat", { p_scene: scene, p_body: body, p_sid: sid });

// 고백 · 대답도 서버가 이름을 붙여 srv:<장면> 채널로 보내요 (다른 사람인 척 보낼 수 없어요, 0009)
export const sendConfess = (scene: SceneId, fromSid: string, toSid: string, line: string) =>
  callRpc<{ ok: true }>("send_confess", { p_scene: scene, p_from_sid: fromSid, p_to_sid: toSid, p_line: line });
export const replyConfess = (scene: SceneId, fromSid: string, toSid: string, reply: string) =>
  callRpc<{ ok: true }>("reply_confess", { p_scene: scene, p_from_sid: fromSid, p_to_sid: toSid, p_reply: reply });

// 안 보기 · 신고
export const muteSid = (sid: string) => callRpc<{ ok: true; count: number }>("mute_sid", { p_sid: sid });
export const unmuteAll = () => callRpc<{ ok: true; count: number }>("unmute_all");
export const mutedSids = (sids: string[]) => callRpc<{ sids: string[]; count: number }>("muted_sids", { p_sids: sids });
export const reportSid = (sid: string, reason: string) => callRpc<{ ok: true }>("report_sid", { p_sid: sid, p_reason: reason });
export const adminUserReports = (limit = 50) =>
  callRpc<{ id: number; nickname: string; reason: string | null; total: number }[]>("admin_user_reports", { p_limit: limit });
/** 장면의 최근 채팅 50줄 (오래된 것부터) */
export const getChat = (scene: SceneId) => callRpc<ChatRecord[]>("get_chat", { p_scene: scene });

export const adminListChat = (limit = 100) =>
  callRpc<{ id: number; scene: SceneId; nickname: string; body: string; deleted: boolean }[]>("admin_list_chat", { p_limit: limit });
export const adminDeleteChat = (id: number) => callRpc<{ ok: true }>("admin_delete_chat", { p_id: id });

export function chatError(e: unknown) {
  if (e instanceof RpcError && e.code === "too_fast") return "채팅이 너무 빨라요. 잠시 뒤에 다시 보내 주세요";
  if (e instanceof RpcError && e.code === "too_soon") return "조금 있다가 다시 해 주세요";
  if (e instanceof RpcError && e.code === "not_found") return "상대가 자리를 떠났어요";
  if (e instanceof RpcError && e.code === "not_signed_in") return "로그인이 풀렸어요. 새로고침하거나 다시 로그인해 주세요";
  return null;
}
