import { callRpc, RpcError, type ILoveResult } from "@/shared/supabase";
import type { TSpotId } from "@/entities/scene";
import type { TOutingKind } from "./lines";

export const requestPromise = (toSid: string, spot: TSpotId) => callRpc<{ promise_id: string }>("request_promise", { p_to_sid: toSid, p_spot: spot });
export const answerPromise = (promiseId: string, isAccepted: boolean) =>
  callRpc<{ status: string; deadline: number | null; server_now: number }>("answer_promise", { p_promise_id: promiseId, p_accept: isAccepted });
export const getPromise = (promiseId: string) =>
  callRpc<{ status: string; spot: TSpotId; deadline: number | null; server_now: number; i_requested: boolean }>("get_promise", { p_promise_id: promiseId });
export const arrivePromise = (promiseId: string, isAtSpot: boolean) => callRpc<{ ok: true }>("arrive_promise", { p_promise_id: promiseId, p_at: isAtSpot });
export const meetPromise = (promiseId: string) => callRpc<{ status: string }>("meet_promise", { p_promise_id: promiseId });
export const finishPromise = (promiseId: string, isBlockingPartner: boolean) =>
  callRpc<ILoveResult>("finish_promise", { p_promise_id: promiseId, p_block_partner: isBlockingPartner });
export const expirePromise = (promiseId: string) => callRpc<{ status: string }>("expire_promise", { p_promise_id: promiseId });
export const consoleLove = (promiseId: string) => callRpc<ILoveResult>("console_love", { p_promise_id: promiseId });

export const requestOuting = (toSid: string, kind: TOutingKind) => callRpc<{ outing_id: string }>("request_outing", { p_to_sid: toSid, p_kind: kind });
export const answerOuting = (outingId: string, isAccepted: boolean) =>
  callRpc<{ status: string; kind: TOutingKind; ends_at: number | null; server_now: number }>("answer_outing", { p_outing_id: outingId, p_accept: isAccepted });
export const getOuting = (outingId: string) =>
  callRpc<{ status: string; kind: TOutingKind; ends_at: number | null; server_now: number; i_requested: boolean }>("get_outing", { p_outing_id: outingId });
export const outingToMovie = (outingId: string) => callRpc<{ kind: "movie" }>("outing_to_movie", { p_outing_id: outingId });
export const finishOuting = (outingId: string) => callRpc<ILoveResult>("finish_outing", { p_outing_id: outingId });

const MEETUP_ERROR_MESSAGES: Record<string, string> = {
  already_promised: "지금은 약속을 잡을 수 없어요. 둘 중 한 사람에게 이미 약속이 있어요",
  blocked: "지금은 약속을 잡을 수 없어요",
  self: "나에게는 신청할 수 없어요",
  not_found: "상대를 찾지 못했어요. 잠시 뒤에 다시 해 주세요",
  expired: "시간이 지나서 대답할 수 없어요",
  already_out: "지금은 같이 나갈 수 없어요. 둘 중 한 사람이 이미 누군가와 함께 있어요",
  too_soon: "조금 있다가 다시 해 주세요",
  not_signed_in: "로그인이 풀렸어요. 새로고침하거나 다시 로그인해 주세요",
};
const UNKNOWN_RPC_ERROR_MESSAGE = "잠시 뒤에 다시 시도해 주세요";
const NETWORK_ERROR_MESSAGE = "연결이 불안정해요. 잠시 뒤에 다시 시도해 주세요";

export function meetupErrorText(error: unknown) {
  if (error instanceof RpcError) return MEETUP_ERROR_MESSAGES[error.code] ?? UNKNOWN_RPC_ERROR_MESSAGE;
  return NETWORK_ERROR_MESSAGE;
}
