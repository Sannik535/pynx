import { NextResponse } from "next/server";

import { createAdminSession } from "@/lib/admin-auth";

const apiBaseUrl = (process.env.PYNX_API_URL ?? "http://localhost:8080").replace(/\/$/, "");

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const payload = body as { email?: unknown; password?: unknown };
  const email = typeof payload.email === "string" ? payload.email.trim().toLowerCase() : "";
  const password = typeof payload.password === "string" ? payload.password : "";
  if (!email || !password) {
    return NextResponse.json({ error: "Email and password are required." }, { status: 400 });
  }

  try {
    const response = await fetch(`${apiBaseUrl}/api/auth/admin/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
      cache: "no-store",
    });
    const result = await response.json().catch(() => ({}));

    if (!response.ok) {
      const message = response.status === 401
        ? "Invalid credentials."
        : typeof result.detail === "string"
          ? result.detail
          : "Unable to sign in right now.";
      return NextResponse.json({ error: message }, { status: response.status });
    }

    if (typeof result.adminId !== "string" || !result.adminId) {
      return NextResponse.json({ error: "The API returned an invalid login response." }, { status: 502 });
    }

    await createAdminSession(result.adminId);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Admin login API request failed:", error);
    return NextResponse.json({ error: "Unable to connect to the PYNX API." }, { status: 503 });
  }
}
