import { RpcError, callRpc } from "@/shared/supabase";
import type { IBingoRoom, IBingoRoomSummary } from "./types";

export const createBingoRoom = () => callRpc<IBingoRoom>("bingo_create");
export const joinBingoRoom = (code: string) => callRpc<IBingoRoom>("bingo_join", { p_code: code });
export const getMyBingoRooms = () => callRpc<IBingoRoomSummary[]>("bingo_my_rooms");
export const getBingoRoom = (roomId: string) => callRpc<IBingoRoom>("bingo_get", { p_room_id: roomId });
export const setBingoItems = (roomId: string, items: string[]) => callRpc<IBingoRoom>("bingo_set_items", { p_room_id: roomId, p_items: items });
export const saveBingoBoard = (roomId: string, layout: number[]) => callRpc<IBingoRoom>("bingo_save_board", { p_room_id: roomId, p_layout: layout });
export const lockBingoBoard = (roomId: string) => callRpc<IBingoRoom>("bingo_lock_board", { p_room_id: roomId });
export const toggleBingoItem = (roomId: string, itemNo: number) => callRpc<IBingoRoom>("bingo_toggle", { p_room_id: roomId, p_item_no: itemNo });
export const setBingoWish = (roomId: string, wish: string) => callRpc<IBingoRoom>("bingo_set_wish", { p_room_id: roomId, p_wish: wish });
export const closeBingoRoom = (roomId: string) => callRpc<{ ok: true }>("bingo_close", { p_room_id: roomId });

const ERROR_MESSAGES: Record<string, string> = {
  not_found: "그 초대 코드로 된 빙고방이 없어요. 코드를 다시 확인해 주세요.",
  room_full: "이미 두 사람이 모인 빙고방이에요.",
  too_many_rooms: "진행 중인 빙고방은 3개까지 만들 수 있어요. 끝난 방을 정리해 주세요.",
  no_profile: "프로필을 먼저 만들어 주세요.",
  not_member: "이 빙고방에 들어갈 수 없어요.",
  bad_items: "데이트 25개를 모두 1~30자로 적어 주세요.",
  bad_layout: "1~25 숫자를 한 번씩 배치해 주세요.",
  no_board: "빙고판을 먼저 배치해 주세요.",
  locked: "이미 잠겨서 바꿀 수 없어요.",
  not_playing: "지금은 체크할 수 없어요.",
  not_winner: "이긴 사람만 소원을 적을 수 있어요.",
  bad_wish: "소원을 1~100자로 적어 주세요.",
  not_signed_in: "로그인이 풀렸어요. 새로고침하거나 다시 로그인해 주세요.",
};
const DEFAULT_ERROR_MESSAGE = "잠시 뒤에 다시 시도해 주세요.";

export function bingoErrorText(error: unknown) {
  if (!(error instanceof RpcError)) return DEFAULT_ERROR_MESSAGE;
  return ERROR_MESSAGES[error.code] ?? DEFAULT_ERROR_MESSAGE;
}
