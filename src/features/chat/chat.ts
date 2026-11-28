import { callRpc, RpcError } from "@/shared/supabase/rpc";
import type { SceneId } from "@/features/village/world/constants";

export type ChatRecord = { id: number; nickname: string; body: string; is_mine: boolean };

/** 채팅 기록 남기기. 실시간 전달은 장면 채널이 하고, 여기서는 새로고침 · 늦게 온 사람을 위해 24시간만 보관해요 (0008) */
export const postChat = (scene: SceneId, body: string) => callRpc<{ id: number }>("post_chat", { p_scene: scene, p_body: body });
/** 장면의 최근 채팅 50줄 (오래된 것부터) */
export const getChat = (scene: SceneId) => callRpc<ChatRecord[]>("get_chat", { p_scene: scene });

export const adminListChat = (limit = 100) =>
  callRpc<{ id: number; scene: SceneId; nickname: string; body: string; deleted: boolean }[]>("admin_list_chat", { p_limit: limit });
export const adminDeleteChat = (id: number) => callRpc<{ ok: true }>("admin_delete_chat", { p_id: id });

export function chatError(e: unknown) {
  if (e instanceof RpcError && e.code === "too_fast") return "채팅이 너무 빨라요. 잠시 뒤에 다시 보내 주세요";
  if (e instanceof RpcError && e.code === "not_signed_in") return "로그인이 풀렸어요. 새로고침하거나 다시 로그인해 주세요";
  return null;
}
