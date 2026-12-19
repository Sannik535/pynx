import { NextResponse } from "next/server";

import { adminSessionCookie, createAdminSession } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
import { compare, hashSync } from "bcryptjs";
import { isSameOriginRequest } from "@/lib/request-security";
import { enforceRateLimit } from "@/lib/rate-limit";

// Keep the unknown-email path doing bcrypt work too, so the response time does
// not reveal whether an administrator account exists.
const DUMMY_PASSWORD_HASH = hashSync("pynx-invalid-login-dummy-password", 12);

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) return NextResponse.json({ error: "Request origin is not allowed." }, { status: 403 });
  try { const limited = await enforceRateLimit(request, "admin-login", 5, 900000); if (limited) return limited; } catch { return NextResponse.json({ error: "Service is temporarily unavailable. Please try again." }, { status: 503 }); }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const payload = body && typeof body === "object" && !Array.isArray(body)
    ? body as { email?: unknown; password?: unknown }
    : {};
  const email = typeof payload.email === "string" ? payload.email.trim().toLowerCase() : "";
  const password = typeof payload.password === "string" ? payload.password : "";
  if (!email || !password || email.length > 254 || Buffer.byteLength(password, "utf8") > 72) {
    return NextResponse.json({ error: "Email and password are required." }, { status: 400 });
  }

  try {
    const admin = await prisma.admin.findUnique({ where: { email } });
    const passwordMatches = await compare(password, admin?.passwordHash ?? DUMMY_PASSWORD_HASH);
    if (!admin || !passwordMatches) return NextResponse.json({ error: "Invalid credentials." }, { status: 401 });
    const token = await createAdminSession(admin.id);
    const response = NextResponse.json({ success: true });
    response.cookies.set(adminSessionCookie.name, token, adminSessionCookie);
    return response;
  } catch {
    return NextResponse.json({ error: "Unable to sign in right now. Please try again." }, { status: 503 });
  }
}
