import { callRpc, RpcError, type ILoveResult } from "@/shared/supabase";

export interface IWish { id: string; body: string; author_nickname: string; color: string; is_mine: boolean; is_reported: boolean }
export interface IWishBoard { wishes: IWish[]; total: number; today_mine: number }
type THangWishResult = ILoveResult & { wish_id: string };
interface IOkResult { ok: true }

export const WISH_COLORS = ["#E8607A", "#6C8FD9", "#7DBB6A", "#F2B640", "#A77BD9"] as const;
export const DAILY_WISHES = 3;
export const MAX_WISH_LENGTH = 60;

export const getWishes = (isGuest = false) => callRpc<IWishBoard>(isGuest ? "guest_wishes" : "get_wishes");
export const hangWish = (body: string, color: string) => callRpc<THangWishResult>("hang_wish", { p_body: body, p_color: color });
export const reportWish = (wishId: string) => callRpc<IOkResult>("report_wish", { p_wish_id: wishId });
export const adminDeleteWish = (wishId: string) => callRpc<IOkResult>("admin_delete_wish", { p_wish_id: wishId });

export const TREE_STAGES = [
  { requiredWishCount: 0, name: "새싹 트리" },
  { requiredWishCount: 5, name: "어린 트리" },
  { requiredWishCount: 15, name: "자라는 트리" },
  { requiredWishCount: 40, name: "큰 트리" },
  { requiredWishCount: 80, name: "반짝이는 소원 트리" },
] as const;

function reachedStageIndex(total: number) {
  for (let i = TREE_STAGES.length - 1; i > 0; i--) {
    if (total >= TREE_STAGES[i].requiredWishCount) return i;
  }
  return 0;
}

export function treeStage(total: number) {
  const stageIndex = reachedStageIndex(total);
  const nextStage = TREE_STAGES[stageIndex + 1];
  return {
    index: stageIndex,
    name: TREE_STAGES[stageIndex].name,
    wishesUntilNextStage: nextStage ? nextStage.requiredWishCount - total : 0,
  };
}

export const EMPTY_WISH_MESSAGE = "소원을 한 글자 이상 적어 주세요.";
const RETRY_LATER_MESSAGE = "잠시 뒤에 다시 시도해 주세요.";
const UNSTABLE_CONNECTION_MESSAGE = "연결이 불안정해요. 잠시 뒤에 다시 시도해 주세요.";

const WISH_ERROR_MESSAGES: Record<string, string> = {
  empty_body: EMPTY_WISH_MESSAGE,
  too_long: `소원은 ${MAX_WISH_LENGTH}자까지 적을 수 있어요.`,
  daily_limit: `소원은 하루에 ${DAILY_WISHES}개까지 걸 수 있어요. 내일 또 걸어 주세요.`,
  own_wish: "내 소원은 신고할 수 없어요.",
  not_found: "이 소원은 더 이상 볼 수 없어요.",
  not_signed_in: "로그인이 풀렸어요. 새로고침하거나 다시 로그인해 주세요.",
};

export function wishErrorText(error: unknown) {
  if (!(error instanceof RpcError)) return UNSTABLE_CONNECTION_MESSAGE;
  return WISH_ERROR_MESSAGES[error.code] ?? RETRY_LATER_MESSAGE;
}
