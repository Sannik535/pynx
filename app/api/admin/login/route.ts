import { NextResponse } from "next/server";

import { adminSessionCookie, createAdminSession } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
import { compare } from "bcryptjs";

export async function POST(request: Request) {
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
  if (!email || !password) {
    return NextResponse.json({ error: "Email and password are required." }, { status: 400 });
  }

  const admin = await prisma.admin.findUnique({ where: { email } });
  if (!admin || !(await compare(password, admin.passwordHash))) return NextResponse.json({ error: "Invalid credentials." }, { status: 401 });
  const token = await createAdminSession(admin.id);
  const response = NextResponse.json({ success: true });
  response.cookies.set(adminSessionCookie.name, token, adminSessionCookie);
  return response;
}
