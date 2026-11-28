"use client";

import { useState } from "react";
import { createClient } from "@/shared/supabase/client";

export function LoginButton() {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(false);

  const signIn = async () => {
    setPending(true);
    setError(false);
    const { error } = await createClient().auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
    // 성공하면 구글로 이동하므로 여기로 돌아오지 않아요.
    if (error) {
      setPending(false);
      setError(true);
    }
  };

  return (
    <>
      <button type="button" className="btn btn-primary w-full" onClick={signIn} disabled={pending}>
        {pending ? "구글로 이동하는 중…" : "구글 계정으로 들어가기"}
      </button>
      {error && (
        <p role="alert" className="text-sm font-bold text-rose-dark">
          로그인을 시작하지 못했어요. 잠시 뒤에 다시 시도해 주세요.
        </p>
      )}
    </>
  );
}
