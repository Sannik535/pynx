import { NextResponse } from "next/server";
import { apiBaseUrl, clearCustomerCookie, customerToken } from "@/lib/customer-session";
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const token = await customerToken();
  if (!token) return NextResponse.json({ error: "Please sign in." }, { status: 401 });
  const { id } = await params;
  try {
    const upstream = await fetch(apiBaseUrl + "/api/auth/customer/orders/" + encodeURIComponent(id), { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
    const data = await upstream.json().catch(() => ({}));
    const response = NextResponse.json(data, { status: upstream.status });
    if (upstream.status === 401) clearCustomerCookie(response);
    return response;
  } catch { return NextResponse.json({ error: "Unable to connect to the PYNX API." }, { status: 503 }); }
}
