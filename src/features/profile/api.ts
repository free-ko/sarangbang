import type { SupabaseClient } from "@supabase/supabase-js";
import type { ClothColor } from "./names";
import type { Me } from "./types";

export async function getMe(supabase: SupabaseClient): Promise<Me | null> {
  const { data, error } = await supabase.rpc("get_me");
  if (error) throw error;
  return data as Me | null;
}

export async function ensureProfile(supabase: SupabaseClient, nickname: string, color: ClothColor): Promise<Me> {
  const { data, error } = await supabase.rpc("ensure_profile", { p_nickname: nickname, p_color: color });
  if (error) throw error;
  return data as Me;
}
