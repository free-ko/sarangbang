import type { SupabaseClient } from "@supabase/supabase-js";
import type { TClothColor } from "./names";
import type { IMe } from "./types";

export async function getMe(supabase: SupabaseClient): Promise<IMe | null> {
  const { data, error } = await supabase.rpc("get_me");
  if (error) throw error;
  return data as IMe | null;
}

export async function ensureProfile(supabase: SupabaseClient, nickname: string, color: TClothColor): Promise<IMe> {
  const { data, error } = await supabase.rpc("ensure_profile", { p_nickname: nickname, p_color: color });
  if (error) throw error;
  return data as IMe;
}
