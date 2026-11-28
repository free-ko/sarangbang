import type { NextRequest } from "next/server";
import { updateSession } from "@/shared/supabase/proxy";

export async function proxy(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  // 아이콘 · 매니페스트 · 정적 파일은 로그인 없이 받아야 해서 빼요
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon|apple-icon|manifest.webmanifest|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)"],
};
