"use client";

interface IErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorPage({ reset }: IErrorPageProps) {
  return (
    <main className="flex min-h-dvh items-center justify-center p-4">
      <section role="alert" className="panel items-center text-center" style={{ width: "min(420px, 100%)" }}>
        <h1 className="font-display text-2xl">사랑방 문을 열지 못했어요</h1>
        <p className="text-ink-soft">잠시 뒤에 다시 시도해 주세요.</p>
        <button type="button" className="btn primary w-full" onClick={reset}>
          다시 시도
        </button>
      </section>
    </main>
  );
}
