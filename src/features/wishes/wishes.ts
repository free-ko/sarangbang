import { callRpc, RpcError, type ILoveResult } from "@/shared/supabase";

export interface IWish { id: string; body: string; author_nickname: string; color: string; is_mine: boolean; reported: boolean }
export interface IWishBoard { wishes: IWish[]; total: number; today_mine: number }

export const WISH_COLORS = ["#E8607A", "#6C8FD9", "#7DBB6A", "#F2B640", "#A77BD9"] as const;
export const DAILY_WISHES = 3;

export const getWishes = () => callRpc<IWishBoard>("get_wishes");
export const hangWish = (body: string, color: string) => callRpc<ILoveResult & { wish_id: string }>("hang_wish", { p_body: body, p_color: color });
export const reportWish = (id: string) => callRpc<{ ok: true }>("report_wish", { p_wish_id: id });
export const adminDeleteWish = (id: string) => callRpc<{ ok: true }>("admin_delete_wish", { p_wish_id: id });

/** 트리 성장 단계: 모두가 건 소원 수만큼 자라요 */
export const TREE_STAGES = [
  { need: 0, name: "새싹 트리" },
  { need: 5, name: "어린 트리" },
  { need: 15, name: "자라는 트리" },
  { need: 40, name: "큰 트리" },
  { need: 80, name: "반짝이는 소원 트리" },
] as const;

export function treeStage(total: number) {
  let i = 0;
  TREE_STAGES.forEach((s, k) => {
    if (total >= s.need) i = k;
  });
  const next = TREE_STAGES[i + 1];
  return { index: i, name: TREE_STAGES[i].name, left: next ? next.need - total : 0 };
}

export function wishError(e: unknown) {
  if (e instanceof RpcError) {
    const m: Record<string, string> = {
      empty_body: "소원을 한 글자 이상 적어 주세요.",
      too_long: "소원은 60자까지 적을 수 있어요.",
      daily_limit: `소원은 하루에 ${DAILY_WISHES}개까지 걸 수 있어요. 내일 또 걸어 주세요.`,
      own_wish: "내 소원은 신고할 수 없어요.",
      not_found: "이 소원은 더 이상 볼 수 없어요.",
      not_signed_in: "로그인이 풀렸어요. 새로고침하거나 다시 로그인해 주세요.",
    };
    return m[e.code] ?? "잠시 뒤에 다시 시도해 주세요.";
  }
  return "연결이 불안정해요. 잠시 뒤에 다시 시도해 주세요.";
}
