import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/shared/supabase/server";

const SEE_OTHER_STATUS = 303;

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  await supabase.auth.signOut();
  return NextResponse.redirect(`${request.nextUrl.origin}/login`, { status: SEE_OTHER_STATUS });
}
