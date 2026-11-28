import { createClient } from "./client";

/** RPC가 raise exception으로 돌려준 오류 코드 (예: empty_body, daily_limit) */
export class RpcError extends Error {
  constructor(public code: string) {
    super(code);
  }
}

/** 브라우저에서 Supabase RPC를 불러요. 실패하면 오류 코드를 담은 RpcError를 던져요 */
export async function callRpc<T>(fn: string, args?: Record<string, unknown>): Promise<T> {
  const { data, error } = await createClient().rpc(fn, args);
  if (error) throw new RpcError(error.message);
  return data as T;
}

/** 공통 반환값 LoveResult (PRD 10. RPC) */
export type LoveResult = {
  love_gained: number;
  love_total: number;
  level: number;
  leveled_up: boolean;
  quest_done: string | null;
};
