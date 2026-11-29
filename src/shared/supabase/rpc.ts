import { createClient } from "./client";

const PERMISSION_DENIED_CODE = "42501";
const NOT_SIGNED_IN_CODE = "not_signed_in";

export class RpcError extends Error {
  constructor(public code: string) {
    super(code);
  }
}

export async function callRpc<TResult>(functionName: string, args?: Record<string, unknown>): Promise<TResult> {
  const { data, error } = await createClient().rpc(functionName, args);
  if (!error) return data as TResult;
  // [백엔드]: 로그인이 풀리면 로그인하지 않은 사용자로 요청이 가서 42501(권한 없음)이 와요.
  if (error.code === PERMISSION_DENIED_CODE) throw new RpcError(NOT_SIGNED_IN_CODE);
  throw new RpcError(error.message);
}

export interface ILoveResult {
  love_gained: number;
  love_total: number;
  level: number;
  leveled_up: boolean;
  quest_done: string | null;
}
