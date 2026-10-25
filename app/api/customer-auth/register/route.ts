import { NextResponse } from "next/server";
import { apiBaseUrl, CUSTOMER_COOKIE, sessionCookieOptions } from "@/lib/customer-session";

export async function POST(request: Request) {
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }
  try {
    const upstream = await fetch(apiBaseUrl + "/api/auth/customer/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), cache: "no-store" });
    const result = await upstream.json().catch(() => ({}));
    if (!upstream.ok) return NextResponse.json(result, { status: upstream.status });
    if (typeof result.token !== "string" || !result.customer) return NextResponse.json({ error: "The API returned an invalid session." }, { status: 502 });
    const response = NextResponse.json({ customer: result.customer });
    response.cookies.set(CUSTOMER_COOKIE, result.token, sessionCookieOptions);
    return response;
  } catch { return NextResponse.json({ error: "Unable to connect to the PYNX API." }, { status: 503 }); }
}
