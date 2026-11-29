"use client";

import { useState } from "react";
import { createClient } from "@/shared/supabase";

const AUTH_CALLBACK_PATH = "/auth/callback";

export function LoginButton() {
  const [isPending, setIsPending] = useState<boolean>(false);
  const [hasError, setHasError] = useState<boolean>(false);

  const handleSignInClick = async () => {
    setIsPending(true);
    setHasError(false);
    const { error } = await createClient().auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}${AUTH_CALLBACK_PATH}` },
    });
    // [라이브러리]: signInWithOAuth가 성공하면 구글로 페이지를 옮겨서, 여기서는 실패한 경우만 다뤄요.
    if (!error) return;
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
