"use client";

import { useState } from "react";
import { signInWithGoogle } from "@/shared/supabase";

export function LoginButton() {
  const [isPending, setIsPending] = useState<boolean>(false);
  const [hasError, setHasError] = useState<boolean>(false);

  const handleSignInClick = async () => {
    setIsPending(true);
    setHasError(false);
    const { isFailed } = await signInWithGoogle();
    if (!isFailed) return;
    setIsPending(false);
    setHasError(true);
  };

  return (
    <>
      <button type="button" className="btn primary w-full" onClick={handleSignInClick} disabled={isPending}>
        {isPending ? "구글로 이동하는 중…" : "구글 계정으로 들어가기"}
      </button>
      {hasError && (
        <p role="alert" className="text-sm font-bold text-rose-dark">
          로그인을 시작하지 못했어요. 잠시 뒤에 다시 시도해 주세요.
        </p>
      )}
    </>
  );
}
