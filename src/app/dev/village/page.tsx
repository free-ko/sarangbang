import { Suspense } from "react";
import { notFound } from "next/navigation";
import { World } from "@/features/village/world/World";
import { Toaster } from "@/shared/ui/toast";
import type { Me } from "@/features/profile/types";

async function DevWorld({ searchParams }: { searchParams: PageProps<"/dev/village">["searchParams"] }) {
  const { love } = await searchParams;
  const n = Number(love ?? 6);
  const me: Me = {
    nickname: "다정한 수달",
    color: "#E8607A",
    love: n,
    level: [0, 10, 30, 60, 100].filter((x) => n >= x).length,
    is_admin: false,
  };
  return <World me={me} />;
}

/**
 * 개발 서버에서만 열리는 마을 미리보기. 로그인 · DB 없이 화면과 이동을 확인할 때 써요. ?love=30 처럼 사랑을 바꿔 볼 수 있어요.
 * 배포 빌드(production)에서는 404예요.
 */
export default function DevVillagePage({ searchParams }: PageProps<"/dev/village">) {
  if (process.env.NODE_ENV !== "development") notFound();
  return (
    <>
      <Suspense>
        <DevWorld searchParams={searchParams} />
      </Suspense>
      <Toaster />
    </>
  );
}
