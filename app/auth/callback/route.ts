import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const rawNext = request.nextUrl.searchParams.get("next") ?? "/account";
  let redirectTo = new URL("/account", request.url);
  if (rawNext.startsWith("/") && !rawNext.startsWith("//")) {
    try {
      const candidate = new URL(rawNext, request.url);
      if (candidate.origin === request.nextUrl.origin) redirectTo = candidate;
    } catch { /* Keep the safe account destination. */ }
  }
  if (code) {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(redirectTo);
  }
  return NextResponse.redirect(new URL("/account/forgot-password?error=auth", request.url));
}
