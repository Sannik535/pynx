import { NextResponse } from "next/server";
import { adminApi } from "@/lib/admin-api";
import { isSameOriginRequest } from "@/lib/request-security";
export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!isSameOriginRequest(request)) return NextResponse.json({ error: "Request origin is not allowed." }, { status: 403 });
  const { id } = await params;
  let body: unknown;
  try { body = await request.json(); }
  catch { return NextResponse.json({ error: "Invalid status request." }, { status: 400 }); }
  try {
    const result = await adminApi("/api/admin/orders/" + encodeURIComponent(id) + "/status", { method: "PUT", body: JSON.stringify(body) });
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to update order." }, { status: 502 });
  }
}
