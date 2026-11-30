import { createClient } from "./client";

const AUTH_CALLBACK_PATH = "/auth/callback";

export async function signInWithGoogle() {
  const { error } = await createClient().auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: `${window.location.origin}${AUTH_CALLBACK_PATH}` },
  });
  // [라이브러리]: 성공하면 signInWithOAuth가 구글로 페이지를 옮겨서, 돌아온 값으로는 실패만 알 수 있어요.
  return { isFailed: !!error };
}
