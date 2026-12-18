import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { currentCustomer } from "@/lib/customer-session";
export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const customer = await currentCustomer();
  if (!customer) return NextResponse.json({ error: "Please sign in to continue." }, { status: 401 });
  const { id } = await context.params;
  const order = await prisma.order.findFirst({ where: { id, customerId: customer.id }, include: { items: true } });
  return order ? NextResponse.json({ ...order, subtotal: order.subtotal.toString(), shipping: order.shipping.toString(), total: order.total.toString(), items: order.items.map(item => ({ ...item, unitPrice: item.unitPrice.toString(), lineTotal: item.lineTotal.toString() })) }) : NextResponse.json({ error: "Order not found." }, { status: 404 });
}
