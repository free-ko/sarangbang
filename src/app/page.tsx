import { Suspense } from "react";
import { connection } from "next/server";
import { checkSupabaseHealth } from "@/shared/supabase/health";

const LABEL = {
  ok: "Supabase 연결됨",
  "missing-env": ".env.local에 Supabase 환경 변수가 없어요",
  error: "Supabase 연결 실패",
} as const;

async function SupabaseStatus() {
  await connection();
  const health = await checkSupabaseHealth();

  return (
    <p data-testid="supabase-status" className={health.status === "ok" ? "text-green-600" : "text-red-600"}>
      {LABEL[health.status]}
      {health.status === "error" && ` (${health.message})`}
    </p>
  );
}

export default function Home() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-3 p-4">
      <h1 className="text-2xl font-bold">사랑방</h1>
      <Suspense fallback={<p className="text-gray-500">연결 확인 중…</p>}>
        <SupabaseStatus />
      </Suspense>
    </main>
  );
}
