import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { currentCustomer } from "@/lib/customer-session";
import { prisma } from "@/lib/prisma";
import { isSameOriginRequest } from "@/lib/request-security";
import { enforceRateLimit } from "@/lib/rate-limit";
import { sendOrderStatusEmail } from "@/lib/order-email";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  if (!isSameOriginRequest(request)) return NextResponse.json({ error: "Request origin is not allowed." }, { status: 403 });
  const customer = await currentCustomer();
  if (!customer) return NextResponse.json({ error: "Please sign in to continue." }, { status: 401 });
  try {
    const limited = await enforceRateLimit(request, "order-cancel", 10, 15 * 60 * 1000);
    if (limited) return limited;
  } catch {
    return NextResponse.json({ error: "Service is temporarily unavailable. Please try again." }, { status: 503 });
  }
  const { id } = await context.params;
  try {
    const order = await prisma.$transaction(async (tx) => {
      const current = await tx.order.findFirst({ where: { id, customerId: customer.id }, include: { items: true } });
      if (!current) return null;
      if (current.status !== "PLACED") throw new Error("ORDER_NOT_CANCELLABLE");
      const changed = await tx.order.updateMany({ where: { id, customerId: customer.id, status: "PLACED" }, data: { status: "CANCELLED" } });
      if (changed.count !== 1) throw new Error("ORDER_NOT_CANCELLABLE");
      for (const item of current.items) {
        if (item.variantId) await tx.productVariant.updateMany({ where: { id: item.variantId }, data: { stock: { increment: item.quantity } } });
        else if (item.productId) await tx.product.updateMany({ where: { id: item.productId }, data: { stock: { increment: item.quantity } } });
      }
      return { email: current.email, customerName: current.customerName, orderNumber: current.orderNumber };
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });
    await sendOrderStatusEmail({ to: order.email, customerName: order.customerName, orderNumber: order.orderNumber, status: "CANCELLED" });
    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof Error && error.message === "ORDER_NOT_CANCELLABLE") return NextResponse.json({ error: "This order can no longer be cancelled online. Contact support for help." }, { status: 409 });
    if (error && typeof error === "object" && "code" in error && error.code === "P2034") return NextResponse.json({ error: "The order changed while you were cancelling it. Refresh and try again." }, { status: 409 });
    console.error("Customer order cancellation failed.");
    return NextResponse.json({ error: "Unable to cancel this order right now. Please try again." }, { status: 500 });
  }
}
