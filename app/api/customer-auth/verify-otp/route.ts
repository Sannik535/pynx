import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSameOriginRequest } from "@/lib/request-security";
import { enforceRateLimit } from "@/lib/rate-limit";

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) return NextResponse.json({ error: "Request origin is not allowed." }, { status: 403 });
  try {
    const limited = await enforceRateLimit(request, "customer-otp-verify", 8, 15 * 60 * 1000);
    if (limited) return limited;
  } catch {
    return NextResponse.json({ error: "Service is temporarily unavailable. Please try again." }, { status: 503 });
  }
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object" || Array.isArray(body)) return NextResponse.json({ error: "Enter the code from your email." }, { status: 400 });
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const token = typeof body.token === "string" ? body.token.trim().replace(/\s/g, "") : "";
  const mode = body.mode === "register" ? "register" : body.mode === "login" ? "login" : "";
  const name = typeof body.name === "string" ? body.name.trim() : "";
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || email.length > 254 || !/^\d{6}$/.test(token) || !mode || (mode === "register" && (name.length < 2 || name.length > 100))) {
    return NextResponse.json({ error: "The email or six-digit code is invalid." }, { status: 400 });
  }
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.verifyOtp({ email, token, type: "email" });
  if (error || !data.user) return NextResponse.json({ error: "That code is invalid or expired. Request a new one and try again." }, { status: 401 });
  const user = data.user;
  try {
    let customer = await prisma.customer.findUnique({ where: { authUserId: user.id } });
    if (!customer) {
      const existing = await prisma.customer.findUnique({ where: { email } });
      if (existing) {
        if (existing.authUserId && existing.authUserId !== user.id) {
          await supabase.auth.signOut();
          return NextResponse.json({ error: "This email is linked to a different sign-in profile. Contact support." }, { status: 409 });
        }
        customer = await prisma.customer.update({ where: { id: existing.id }, data: { authUserId: user.id } });
      } else if (mode === "register") {
        const fullName = typeof user.user_metadata?.full_name === "string" && user.user_metadata.full_name.trim().length >= 2
          ? user.user_metadata.full_name.trim().slice(0, 100)
          : name;
        customer = await prisma.customer.create({ data: { authUserId: user.id, email, fullName } });
      } else {
        await supabase.auth.signOut();
        return NextResponse.json({ error: "No customer account is linked to this email. Choose Create account to register." }, { status: 403 });
      }
    }
    return NextResponse.json({ customer: { id: customer.id, name: customer.fullName, email: customer.email } });
  } catch (cause) {
    await supabase.auth.signOut();
    console.error("Customer OTP profile linking failed.", cause instanceof Error ? cause.message : "unknown_error");
    return NextResponse.json({ error: "Your email was verified, but we could not finish loading your customer profile. Please contact support." }, { status: 503 });
  }
}
