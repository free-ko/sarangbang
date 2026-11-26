import { getSupabaseEnv } from "./env";

export type SupabaseHealth =
  | { status: "missing-env" }
  | { status: "ok" }
  | { status: "error"; message: string };

/** Supabase Auth health 엔드포인트로 연결을 확인해요. */
export async function checkSupabaseHealth(): Promise<SupabaseHealth> {
  const env = getSupabaseEnv();
  if (!env) return { status: "missing-env" };

  try {
    const res = await fetch(`${env.url}/auth/v1/health`, {
      headers: { apikey: env.publishableKey },
      cache: "no-store",
    });
    if (!res.ok) return { status: "error", message: `HTTP ${res.status}` };
    return { status: "ok" };
  } catch (e) {
    return { status: "error", message: e instanceof Error ? e.message : String(e) };
  }
}
