import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/shared/supabase/server";
import { getMe } from "@/features/profile/api";
import { AdminBoard } from "@/features/admin/AdminBoard";

async function AdminGate() {
  const me = await getMe(await createClient());
  // 운영자가 아니면 마을로 보내요 (US-09)
  if (!me?.is_admin) redirect("/");
  return <AdminBoard />;
}

export default function AdminPage() {
  return (
    <Suspense fallback={<p className="small">확인하는 중이에요…</p>}>
      <AdminGate />
    </Suspense>
  );
}
