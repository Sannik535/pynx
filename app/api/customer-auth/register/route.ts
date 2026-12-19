import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSameOriginRequest } from "@/lib/request-security";
import { enforceRateLimit } from "@/lib/rate-limit";

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) return NextResponse.json({ error: "Request origin is not allowed." }, { status: 403 });
  try {
    const limited = await enforceRateLimit(request, "customer-otp-register", 4, 60 * 60 * 1000);
    if (limited) return limited;
  } catch {
    return NextResponse.json({ error: "Service is temporarily unavailable. Please try again." }, { status: 503 });
  }
  const body = await request.json().catch(() => null);
  const name = body && typeof body === "object" && !Array.isArray(body) && typeof body.name === "string" ? body.name.trim() : "";
  const email = body && typeof body === "object" && !Array.isArray(body) && typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  if (name.length < 2 || name.length > 100 || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || email.length > 254) return NextResponse.json({ error: "Enter a valid name and email address." }, { status: 400 });
  try {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.auth.signInWithOtp({ email, options: { shouldCreateUser: true, data: { full_name: name } } });
    if (error) console.warn("Customer registration OTP request failed.", error.code ?? "auth_error");
    return NextResponse.json({ success: true, message: "If this email can be registered, a confirmation code has been sent." });
  } catch {
    return NextResponse.json({ error: "Unable to send a confirmation code right now. Please try again." }, { status: 503 });
  }
}
