import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { currentCustomer } from "@/lib/customer-session";
import { Prisma } from "@prisma/client";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (!body || !Array.isArray(body.items) || !body.items.length || body.items.length > 40) return NextResponse.json({ error: "Your cart is empty or invalid." }, { status: 400 });
  const name = String(body.name ?? "").trim(), email = String(body.email ?? "").trim().toLowerCase(), phone = String(body.phone ?? "").trim(), address = String(body.address ?? "").trim(), city = String(body.city ?? "").trim(), state = String(body.state ?? "").trim(), postalCode = String(body.postalCode ?? "").trim();
  if (!name || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || phone.replace(/\D/g, "").length < 10 || phone.replace(/\D/g, "").length > 15 || !address || !city || !state || !postalCode) return NextResponse.json({ error: "Complete your contact and delivery details." }, { status: 400 });
  const quantities = new Map<string, number>();
  for (const item of body.items) { const id = String(item?.itemId ?? "").trim(), qty = Number(item?.quantity); if (!id || !Number.isInteger(qty) || qty < 1 || qty > 20) return NextResponse.json({ error: "A cart item or quantity is invalid." }, { status: 400 }); const sum = (quantities.get(id) ?? 0) + qty; if (sum > 20) return NextResponse.json({ error: "Each item quantity must be at most 20." }, { status: 400 }); quantities.set(id, sum); }
  const customer = await currentCustomer();
  try {
    const result = await prisma.$transaction(async tx => {
      const lines: Array<{ productId: string; variantId: string | null; productName: string; sku: string; color: string | null; size: string | null; unitPrice: Prisma.Decimal; quantity: number; lineTotal: Prisma.Decimal }> = [];
      let subtotal = new Prisma.Decimal(0);
      for (const [itemId, quantity] of quantities) {
        const variant = await tx.productVariant.findUnique({ where: { id: itemId }, include: { product: true } });
        const product = variant ? variant.product : await tx.product.findUnique({ where: { id: itemId } });
        if (!product) throw new Error("A product in your cart is no longer available.");
        const price = new Prisma.Decimal(product.price), lineTotal = price.mul(quantity);
        if (variant) { const changed = await tx.productVariant.updateMany({ where: { id: variant.id, stock: { gte: quantity } }, data: { stock: { decrement: quantity } } }); if (!changed.count) throw new Error(`${product.name} does not have enough stock.`); }
        else { const changed = await tx.product.updateMany({ where: { id: product.id, stock: { gte: quantity } }, data: { stock: { decrement: quantity } } }); if (!changed.count) throw new Error(`${product.name} does not have enough stock.`); }
        subtotal = subtotal.add(lineTotal);
        lines.push({ productId: product.id, variantId: variant?.id ?? null, productName: product.name, sku: variant?.sku ?? product.sku, color: variant?.color ?? product.color, size: variant?.size ?? null, unitPrice: price, quantity, lineTotal });
      }
      const shipping = subtotal.gte(300) ? new Prisma.Decimal(0) : new Prisma.Decimal(50), total = subtotal.add(shipping);
      const order = await tx.order.create({ data: { orderNumber: `PNX-${randomUUID().slice(0, 12).toUpperCase()}`, publicToken: randomUUID(), customerName: name, email, phone, address, city, state, postalCode, country: "India", subtotal, shipping, total, status: "PLACED", paymentMethod: "COD", paymentStatus: "UNPAID", customerId: customer?.id ?? null, items: { create: lines } } });
      return { orderNumber: order.orderNumber, publicToken: order.publicToken, subtotal: subtotal.toFixed(2), shipping: shipping.toFixed(2), total: total.toFixed(2), currency: "INR" };
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    return NextResponse.json(result, { status: 201 });
  } catch (error) { const message = error instanceof Error ? error.message : "Unable to place your order."; return NextResponse.json({ error: message }, { status: message.includes("stock") ? 409 : 400 }); }
}
