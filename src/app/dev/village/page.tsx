import { Suspense } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { World } from "@/features/village";
import { getLevelInfo } from "@/features/growth";
import { Toaster } from "@/shared/ui";
import type { IMe } from "@/features/profile";

const DEFAULT_LOVE = 6;
const DEFAULT_NICKNAME = "다정한 수달";
const DEFAULT_COLOR = "#E8607A";
const REALTIME_ON = "1";

interface IDevWorldProps {
  searchParams: PageProps<"/dev/village">["searchParams"];
}

async function DevWorld({ searchParams }: IDevWorldProps) {
  const { love: loveParam, rt: realtimeParam, name, color } = await searchParams;
  const love = Number(loveParam ?? DEFAULT_LOVE);
  const me: IMe = {
    nickname: typeof name === "string" ? name : DEFAULT_NICKNAME,
    color: (typeof color === "string" ? `#${color}` : DEFAULT_COLOR) as IMe["color"],
    love,
    level: getLevelInfo(love).level,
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
      <World me={me} isRealtime={realtimeParam === REALTIME_ON} />
    </>
  );
}

export default function DevVillagePage({ searchParams }: PageProps<"/dev/village">) {
  // [정책]: 개발 서버에서만 여는 미리보기라 배포 빌드에서는 404를 보여 줘요.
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
