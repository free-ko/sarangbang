import Link from "next/link";
import { Suspense } from "react";
import { CharacterSvg } from "@/shared/character";
import { LoginButton } from "./LoginButton";

interface ICallbackErrorProps {
  searchParams: PageProps<"/login">["searchParams"];
}

async function CallbackError({ searchParams }: ICallbackErrorProps) {
  const { error } = await searchParams;
  if (!error) return null;
  return (
    <p role="alert" className="text-sm font-bold text-rose-dark">
      로그인하지 못했어요. 다시 시도해 주세요.
    </p>
  );
}

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <main className="flex min-h-dvh items-center justify-center p-4">
      <section className="panel items-center text-center" style={{ width: "min(420px, 100%)" }}>
        <CharacterSvg level={2} color="#E8607A" width={88} />
        <h1 className="font-display text-3xl">사랑방</h1>
        <p className="leading-relaxed text-ink-soft">
          이름 없이 사랑 고민을 나누는 작은 마을이에요.
          <br />
          마을에서는 무작위 닉네임으로만 보여요.
        </p>
        <Suspense>
          <CallbackError searchParams={searchParams} />
        </Suspense>
        <LoginButton />
        <Link href="/" className="btn w-full">
          로그인 없이 먼저 구경하기
        </Link>
      </section>
    </main>
  );
}
