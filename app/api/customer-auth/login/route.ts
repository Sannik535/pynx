import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSameOriginRequest } from "@/lib/request-security";
import { enforceRateLimit } from "@/lib/rate-limit";

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) return NextResponse.json({ error: "Request origin is not allowed." }, { status: 403 });
  try {
    const limited = await enforceRateLimit(request, "customer-otp-request", 5, 15 * 60 * 1000);
    if (limited) return limited;
  } catch {
    return NextResponse.json({ error: "Service is temporarily unavailable. Please try again." }, { status: 503 });
  }
  const body = await request.json().catch(() => null);
  const email = body && typeof body === "object" && !Array.isArray(body) && typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || email.length > 254) return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  try {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.auth.signInWithOtp({ email, options: { shouldCreateUser: false } });
    // Keep the response generic so the endpoint does not reveal whether an email has an account.
    if (error) console.warn("Customer OTP request failed.", error.code ?? "auth_error");
    return NextResponse.json({ success: true, message: "If an account exists for this email, a sign-in code has been sent." });
  } catch {
    return NextResponse.json({ error: "Unable to send a sign-in code right now. Please try again." }, { status: 503 });
  }
}
