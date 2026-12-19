import { NextResponse } from "next/server";
import { clearAdminSession } from "@/lib/admin-auth";
import { isSameOriginRequest } from "@/lib/request-security";

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) return NextResponse.json({ error: "Request origin is not allowed." }, { status: 403 });
  await clearAdminSession();

  return NextResponse.json({
    success: true,
  });
}
