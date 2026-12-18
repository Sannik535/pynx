import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
export async function GET(_request: Request, context: { params: Promise<{ token: string }> }) {
  const { token } = await context.params;
  const order = await prisma.order.findUnique({ where: { publicToken: token }, include: { items: { select: { productName: true, sku: true, color: true, size: true, unitPrice: true, quantity: true, lineTotal: true } } } });
  if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });
  const { id, publicToken, customerId, customerName, email, phone, address, city, state, postalCode, country, ...safeOrder } = order;
  return NextResponse.json({ ...safeOrder, currency: "INR" });
}
