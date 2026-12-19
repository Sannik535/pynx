import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSameOriginRequest } from "@/lib/request-security";
import { enforceRateLimit } from "@/lib/rate-limit";
export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) return NextResponse.json({ error: "Request origin is not allowed." }, { status: 403 });
  try { const limited = await enforceRateLimit(request, "customer-login", 10, 900000); if (limited) return limited; } catch { return NextResponse.json({ error: "Service is temporarily unavailable. Please try again." }, { status: 503 }); }
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object" || Array.isArray(body)) return NextResponse.json({ error: "Email and password are required." }, { status: 400 });
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";
  if (!email || !password || email.length > 254 || Buffer.byteLength(password, "utf8") > 72) return NextResponse.json({ error: "Email or password is invalid." }, { status: 400 });
  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error || !data.user) return NextResponse.json({ error: "Email or password is incorrect." }, { status: 401 });
    const customer = await prisma.customer.findUnique({ where: { authUserId: data.user.id } });
    if (!customer) {
      await supabase.auth.signOut();
      return NextResponse.json({ error: "Customer profile is missing. Contact support." }, { status: 403 });
    }
    return NextResponse.json({ customer: { id: customer.id, name: customer.fullName, email: customer.email } });
  } catch {
    return NextResponse.json({ error: "Unable to sign in right now. Please try again." }, { status: 503 });
  }
}
