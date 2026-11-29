import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { MISSING_SUPABASE_ENV_MESSAGE, getSupabaseEnv } from "./env";

export async function createClient() {
  const env = getSupabaseEnv();
  if (!env) {
    throw new Error(MISSING_SUPABASE_ENV_MESSAGE);
  }

  // [라이브러리]: Supabase 클라이언트가 안에서 Date.now()를 불러서, 요청 시점에만 만들도록 여기서 프리렌더를 멈춰요.
  await connection();
  const cookieStore = await cookies();

  return createServerClient(env.url, env.publishableKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // [라이브러리]: Server Component에서는 쿠키를 쓸 수 없어서 예외가 나요. 세션 갱신은 proxy에서 해요.
        }
      },
    },
  });
}
