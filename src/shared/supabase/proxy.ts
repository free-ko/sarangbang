import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseEnv } from "./env";

const LOGIN_PATH = "/login";
const BASE_PUBLIC_PATHS = [LOGIN_PATH, "/auth"];
const DEV_PREVIEW_PATH = "/dev";
// [정책]: 첫 화면(/)은 로그인 없이 구경할 수 있어요. 운영자 화면 같은 나머지 경로는 그대로 로그인이 필요해요.
const GUEST_PATHS = ["/"];
// [정책]: /dev 미리보기는 개발 서버에서만 로그인 없이 열어요.
const PUBLIC_PATHS = process.env.NODE_ENV === "development" ? [...BASE_PUBLIC_PATHS, DEV_PREVIEW_PATH] : BASE_PUBLIC_PATHS;

export async function updateSession(request: NextRequest) {
  const env = getSupabaseEnv();
  if (!env) return NextResponse.next({ request });

  let response = NextResponse.next({ request });

  const supabase = createServerClient(env.url, env.publishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  // [라이브러리]: getClaims()가 토큰을 검증하면서 필요하면 세션을 갱신해요. createServerClient와 이 호출 사이에 다른 코드를 넣으면 세션이 갱신되지 않아 로그인이 풀릴 수 있어요.
  const { data } = await supabase.auth.getClaims();
  const isSignedIn = Boolean(data?.claims);

  const { pathname } = request.nextUrl;
  const isPublic = GUEST_PATHS.includes(pathname) || PUBLIC_PATHS.some((publicPath) => pathname === publicPath || pathname.startsWith(`${publicPath}/`));

  if (isSignedIn || isPublic) return response;

  const loginUrl = request.nextUrl.clone();
  loginUrl.pathname = LOGIN_PATH;
  loginUrl.search = "";
  return NextResponse.redirect(loginUrl);
}
