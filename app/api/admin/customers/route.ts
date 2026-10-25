import { NextResponse } from "next/server";
import { adminApi } from "@/lib/admin-api";
export async function GET() {
  try { return NextResponse.json(await adminApi("/api/admin/customers")); }
  catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to load customers." }, { status: 502 }); }
}
