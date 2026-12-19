import { NextResponse } from "next/server";
import { adminApi } from "@/lib/admin-api";
import { isSameOriginRequest } from "@/lib/request-security";
import { prisma } from "@/lib/prisma";
import { sendOrderStatusEmail } from "@/lib/order-email";
export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!isSameOriginRequest(request)) return NextResponse.json({ error: "Request origin is not allowed." }, { status: 403 });
  const { id } = await params;
  let body: unknown;
  try { body = await request.json(); }
  catch { return NextResponse.json({ error: "Invalid status request." }, { status: 400 }); }
  try {
    const result = await adminApi<{ status: string; orderNumber: string; statusChanged: boolean }>("/api/admin/orders/" + encodeURIComponent(id) + "/status", { method: "PUT", body: JSON.stringify(body) });
    if (result.statusChanged) {
      const order = await prisma.order.findUnique({ where: { id }, select: { email: true, customerName: true } });
      if (order) await sendOrderStatusEmail({ to: order.email, customerName: order.customerName, orderNumber: result.orderNumber, status: result.status });
    }
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to update order." }, { status: 502 });
  }
}
