import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { currentCustomer } from "@/lib/customer-session";
export async function GET() {
  const customer = await currentCustomer();
  if (!customer) return NextResponse.json({ error: "Please sign in to continue." }, { status: 401 });
  const orders = await prisma.order.findMany({ where: { customerId: customer.id }, orderBy: { createdAt: "desc" }, include: { items: true } });
  return NextResponse.json(orders.map(order => ({ ...order, subtotal: order.subtotal.toString(), shipping: order.shipping.toString(), total: order.total.toString(), items: order.items.map(item => ({ ...item, unitPrice: item.unitPrice.toString(), lineTotal: item.lineTotal.toString() })) })));
}
