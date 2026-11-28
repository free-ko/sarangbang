import { Suspense } from "react";
import { createClient } from "@/shared/supabase/server";
import { getMe } from "@/features/profile/api";
import { ProfileModal } from "@/features/profile/ProfileModal";
import { randomColor, randomNickname } from "@/features/profile/names";
import { World } from "@/features/village/world/World";
import { Toaster } from "@/shared/ui/toast";

async function Village() {
  const supabase = await createClient();
  const me = await getMe(supabase);

  // 처음 로그인했으면 프로필 창부터 열어요 (US-01).
  if (!me) return <ProfileModal me={null} initial={{ nickname: randomNickname(), color: randomColor() }} />;

  return (
    <>
      <World me={me} />
      <Toaster />
    </>
  );
}

export default function Home() {
  return (
    <Suspense fallback={<main className="grid min-h-dvh place-items-center font-display text-xl">사랑방에 들어가는 중…</main>}>
      <Village />
    </Suspense>
  );
}
