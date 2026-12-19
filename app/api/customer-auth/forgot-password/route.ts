import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSameOriginRequest } from "@/lib/request-security";
import { enforceRateLimit } from "@/lib/rate-limit";
export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) return NextResponse.json({ error: "Request origin is not allowed." }, { status: 403 });
  try { const limited = await enforceRateLimit(request, "customer-password-recovery", 3, 900000); if (limited) return limited; } catch { return NextResponse.json({ error: "Service is temporarily unavailable. Please try again." }, { status: 503 }); }
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object" || Array.isArray(body)) return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  const base = process.env.APP_PUBLIC_URL?.replace(/\/$/, "");
  if (!base) return NextResponse.json({ error: "Password recovery is not configured." }, { status: 503 });
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${base}/auth/callback?next=/account/reset-password` });
  if (error) return NextResponse.json({ error: "Unable to send a password reset link right now." }, { status: 502 });
  return NextResponse.json({ success: true });
}
