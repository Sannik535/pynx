import { NextResponse } from "next/server";
import { adminApi } from "@/lib/admin-api";
export async function GET() {
  try { return NextResponse.json(await adminApi("/api/admin/orders")); }
  catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to load orders." }, { status: 502 }); }
}