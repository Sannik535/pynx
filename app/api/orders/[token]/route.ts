import { NextResponse } from "next/server";

const apiBaseUrl = (process.env.PYNX_API_URL ?? "http://localhost:8080").replace(/\/$/, "");

export async function GET(_request: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  try {
    const response = await fetch(apiBaseUrl + "/api/orders/" + encodeURIComponent(token), { cache: "no-store" });
    const result = await response.json().catch(() => ({}));
    return NextResponse.json(result, { status: response.status });
  } catch {
    return NextResponse.json({ error: "Unable to connect to the PYNX API." }, { status: 503 });
  }
}