import type { NextRequest } from "next/server";
import { updateSession } from "@/shared/supabase/proxy";

export async function proxy(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  // [주의]: 아이콘 · 매니페스트 · 정적 파일은 로그인 없이 받아야 해요. 여기서 빼지 않으면 홈 화면 아이콘과 매니페스트 요청이 로그인 페이지로 넘어가요.
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon|apple-icon|manifest.webmanifest|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)"],
};
