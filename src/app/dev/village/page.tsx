import { Suspense } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { World } from "@/features/village/world/World";
import { Toaster } from "@/shared/ui/toast";
import type { Me } from "@/features/profile/types";

async function DevWorld({ searchParams }: { searchParams: PageProps<"/dev/village">["searchParams"] }) {
  const { love, rt, name, color } = await searchParams;
  const n = Number(love ?? 6);
  const me: Me = {
    nickname: typeof name === "string" ? name : "다정한 수달",
    color: (typeof color === "string" ? `#${color}` : "#E8607A") as Me["color"],
    love: n,
    level: [0, 10, 30, 60, 100].filter((x) => n >= x).length,
    is_admin: false,
  };
  return (
    <>
      <div className="confirm dev-note" role="note" style={{ position: "sticky", top: 0, zIndex: 5500, justifyContent: "center", margin: "0 auto 8px", maxWidth: 1280 }}>
        <span>개발용 미리보기예요. 로그인 없이 열려서 편지 · 음악 · 영화관 · 약속처럼 저장하는 기능은 동작하지 않아요.</span>
        <Link className="btn small" href="/">
          진짜 사랑방으로
        </Link>
      </div>
      <World me={me} realtime={rt === "1"} />
    </>
  );
}

/**
 * 개발 서버에서만 열리는 마을 미리보기. 로그인 · DB 없이 화면과 이동을 확인할 때 써요. ?love=30 처럼 사랑을, ?rt=1&name=설레는%20펭귄&color=6C8FD9 로 실시간 접속을 확인할 수 있어요.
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
