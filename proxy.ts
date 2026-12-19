import { createServerClient } from "@supabase/ssr";
import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

function adminSecret() {
  const secret = process.env.ADMIN_SESSION_SECRET;
  return secret && Buffer.byteLength(secret, "utf8") >= 32 ? new TextEncoder().encode(secret) : null;
}

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (supabaseUrl && supabaseKey) {
    const supabase = createServerClient(supabaseUrl, supabaseKey, {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    });
    await supabase.auth.getUser();
  }

  const pathname = request.nextUrl.pathname;
  if (!pathname.startsWith("/admin") || pathname === "/admin/login" || pathname.startsWith("/admin/login/")) return response;
  const token = request.cookies.get("admin_session")?.value;
  const secret = adminSecret();
  if (token && secret) {
    try { await jwtVerify(token, secret, { algorithms: ["HS256"] }); return response; }
    catch { /* Expired or invalid admin token; redirect below. */ }
  }
  const redirectResponse = NextResponse.redirect(new URL("/admin/login", request.url));
  redirectResponse.cookies.delete("admin_session");
  response.cookies.getAll().forEach(cookie => redirectResponse.cookies.set(cookie.name, cookie.value, cookie));
  return redirectResponse;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
