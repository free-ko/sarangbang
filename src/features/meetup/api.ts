import { callRpc, RpcError, type LoveResult } from "@/shared/supabase/rpc";
import type { SpotId } from "@/features/village/world/constants";
import type { OutingKind } from "./lines";

// 카페 약속 (T20 · T21)
export const requestPromise = (toSid: string, spot: SpotId) => callRpc<{ promise_id: string }>("request_promise", { p_to_sid: toSid, p_spot: spot });
export const answerPromise = (id: string, accept: boolean) =>
  callRpc<{ status: string; deadline: number | null; server_now: number }>("answer_promise", { p_promise_id: id, p_accept: accept });
export const getPromise = (id: string) =>
  callRpc<{ status: string; spot: SpotId; deadline: number | null; server_now: number; i_requested: boolean }>("get_promise", { p_promise_id: id });
export const arrivePromise = (id: string, at: boolean) => callRpc<{ ok: true }>("arrive_promise", { p_promise_id: id, p_at: at });
export const meetPromise = (id: string) => callRpc<{ status: string }>("meet_promise", { p_promise_id: id });
export const finishPromise = (id: string, block: boolean) => callRpc<LoveResult>("finish_promise", { p_promise_id: id, p_block_partner: block });
export const expirePromise = (id: string) => callRpc<{ status: string }>("expire_promise", { p_promise_id: id });
export const consoleLove = (id: string) => callRpc<LoveResult>("console_love", { p_promise_id: id });

// 같이 나가기 (T24)
export const requestOuting = (toSid: string, kind: OutingKind) => callRpc<{ outing_id: string }>("request_outing", { p_to_sid: toSid, p_kind: kind });
export const answerOuting = (id: string, accept: boolean) =>
  callRpc<{ status: string; kind: OutingKind; ends_at: number | null; server_now: number }>("answer_outing", { p_outing_id: id, p_accept: accept });
export const getOuting = (id: string) =>
  callRpc<{ status: string; kind: OutingKind; ends_at: number | null; server_now: number; i_requested: boolean }>("get_outing", { p_outing_id: id });
export const outingToMovie = (id: string) => callRpc<{ kind: "movie" }>("outing_to_movie", { p_outing_id: id });
export const finishOuting = (id: string) => callRpc<LoveResult>("finish_outing", { p_outing_id: id });

const MESSAGES: Record<string, string> = {
  already_promised: "지금은 약속을 잡을 수 없어요. 둘 중 한 사람에게 이미 약속이 있어요",
  blocked: "지금은 약속을 잡을 수 없어요",
  self: "나에게는 신청할 수 없어요",
  not_found: "상대를 찾지 못했어요. 잠시 뒤에 다시 해 주세요",
  expired: "시간이 지나서 대답할 수 없어요",
  already_out: "지금은 같이 나갈 수 없어요. 둘 중 한 사람이 이미 누군가와 함께 있어요",
  too_soon: "조금 있다가 다시 해 주세요",
  not_signed_in: "로그인이 풀렸어요. 새로고침하거나 다시 로그인해 주세요",
};

export function meetupError(e: unknown) {
  if (e instanceof RpcError) return MESSAGES[e.code] ?? "잠시 뒤에 다시 시도해 주세요";
  return "연결이 불안정해요. 잠시 뒤에 다시 시도해 주세요";
}
