import { Suspense } from "react";
import { ProfileModal, getMe, randomColor, randomNickname, type IMe } from "@/features/profile";
import { World } from "@/features/village";
import { SessionProvider } from "@/shared/session";
import { createClient } from "@/shared/supabase/server";
import { Toaster } from "@/shared/ui";

const GUEST_ME: IMe = { nickname: "구경 중인 손님", color: "#E8607A", love: 0, level: 1, is_admin: false };

async function Village() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const isGuest = !data?.claims;
  const me = isGuest ? GUEST_ME : await getMe(supabase);

  // [정책]: 처음 로그인했으면 프로필 창부터 열어요. (US-01)
  if (!me) return <ProfileModal me={null} initial={{ nickname: randomNickname(), color: randomColor() }} />;

  return (
    <SessionProvider isGuest={isGuest}>
      <World me={me} />
      <Toaster />
    </SessionProvider>
  );
}

export default function Home() {
  return (
    <Suspense fallback={<main className="grid min-h-dvh place-items-center font-display text-xl">사랑방에 들어가는 중…</main>}>
      <Village />
    </Suspense>
  );
}
