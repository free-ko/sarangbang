import type { ClothColor } from "./names";

/** get_me / ensure_profile 반환값. 사용자 id·이메일은 들어 있지 않아요 (R-02). */
export type Me = {
  nickname: string;
  color: ClothColor;
  love: number;
  level: number;
  is_admin: boolean;
};
