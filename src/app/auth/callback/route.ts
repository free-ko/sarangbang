import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/shared/supabase/server";

const AUTH_FAILED_PATH = "/login?error=auth";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");
  if (!code) return NextResponse.redirect(`${origin}${AUTH_FAILED_PATH}`);

  const supabase = await createClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) return NextResponse.redirect(`${origin}${AUTH_FAILED_PATH}`);

  return NextResponse.redirect(`${origin}/`);
}
