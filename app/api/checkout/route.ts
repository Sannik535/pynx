import { NextResponse } from "next/server";
import { customerToken } from "@/lib/customer-session";

const apiBaseUrl = (process.env.PYNX_API_URL ?? "http://localhost:8080").replace(/\/$/, "");

export async function POST(request: Request) {
  let body: unknown;
  try { body = await request.json(); }
  catch { return NextResponse.json({ error: "Invalid checkout request." }, { status: 400 }); }
  try {
    const token = await customerToken();
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (token) headers.Authorization = `Bearer ${token}`;
    const response = await fetch(apiBaseUrl + "/api/orders", {
      method: "POST", headers,
      body: JSON.stringify(body), cache: "no-store",
    });
    const result = await response.json().catch(() => ({}));
    return NextResponse.json(result, { status: response.status });
  } catch {
    return NextResponse.json({ error: "Unable to connect to the PYNX API." }, { status: 503 });
  }
}