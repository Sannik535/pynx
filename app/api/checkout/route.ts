import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { currentCustomer } from "@/lib/customer-session";
import { Prisma } from "@prisma/client";
import { isSameOriginRequest } from "@/lib/request-security";
import { enforceRateLimit } from "@/lib/rate-limit";
import { sendOrderConfirmationEmail } from "@/lib/order-email";

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) return NextResponse.json({ error: "Request origin is not allowed." }, { status: 403 });
  try { const limited = await enforceRateLimit(request, "checkout", 5, 600000); if (limited) return limited; } catch { return NextResponse.json({ error: "Service is temporarily unavailable. Please try again." }, { status: 503 }); }
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object" || Array.isArray(body) || !Array.isArray(body.items) || !body.items.length || body.items.length > 40) return NextResponse.json({ error: "Your cart is empty or invalid." }, { status: 400 });
  const field = (key: string, max: number) => typeof body[key] === "string" && body[key].trim().length <= max ? body[key].trim() : "";
  const name = field("name", 100), email = field("email", 254).toLowerCase(), phone = field("phone", 40), address = field("address", 300), city = field("city", 100), state = field("state", 100), postalCode = field("postalCode", 20);
  if (name.length < 2 || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || phone.replace(/\D/g, "").length < 10 || phone.replace(/\D/g, "").length > 15 || !address || !city || !state || !postalCode) return NextResponse.json({ error: "Complete your contact and delivery details." }, { status: 400 });
  const quantities = new Map<string, number>();
  for (const item of body.items) { const id = item && typeof item === "object" && typeof item.itemId === "string" ? item.itemId.trim() : "", qty = item && typeof item === "object" ? item.quantity : undefined; if (!id || id.length > 128 || !Number.isInteger(qty) || (qty as number) < 1 || (qty as number) > 20) return NextResponse.json({ error: "A cart item or quantity is invalid." }, { status: 400 }); const sum = (quantities.get(id) ?? 0) + (qty as number); if (sum > 20) return NextResponse.json({ error: "Each item quantity must be at most 20." }, { status: 400 }); quantities.set(id, sum); }
  try {
    const customer = await currentCustomer();
    const result = await prisma.$transaction(async tx => {
      const lines: Array<{ productId: string; variantId: string | null; productName: string; sku: string; color: string | null; size: string | null; unitPrice: Prisma.Decimal; quantity: number; lineTotal: Prisma.Decimal }> = [];
      let subtotal = new Prisma.Decimal(0);
      for (const [itemId, quantity] of quantities) {
        const variant = await tx.productVariant.findUnique({ where: { id: itemId }, include: { product: true } });
        const product = variant ? variant.product : await tx.product.findUnique({ where: { id: itemId } });
        if (!product) throw new Error("A product in your cart is no longer available.");
        const now = new Date();
        const scheduledDealActive = product.dealPrice !== null && (!product.dealStartsAt || product.dealStartsAt <= now) && (!product.dealEndsAt || product.dealEndsAt >= now);
        const price = new Prisma.Decimal(scheduledDealActive ? product.dealPrice! : product.price), lineTotal = price.mul(quantity);
        if (variant) { const changed = await tx.productVariant.updateMany({ where: { id: variant.id, stock: { gte: quantity } }, data: { stock: { decrement: quantity } } }); if (!changed.count) throw new Error(`${product.name} does not have enough stock.`); }
        else { const changed = await tx.product.updateMany({ where: { id: product.id, stock: { gte: quantity } }, data: { stock: { decrement: quantity } } }); if (!changed.count) throw new Error(`${product.name} does not have enough stock.`); }
        subtotal = subtotal.add(lineTotal);
        lines.push({ productId: product.id, variantId: variant?.id ?? null, productName: product.name, sku: variant?.sku ?? product.sku, color: variant?.color ?? product.color, size: variant?.size ?? null, unitPrice: price, quantity, lineTotal });
      }
      const shipping = subtotal.gte(300) ? new Prisma.Decimal(0) : new Prisma.Decimal(50), total = subtotal.add(shipping);
      const order = await tx.order.create({ data: { orderNumber: `PNX-${randomUUID().slice(0, 12).toUpperCase()}`, publicToken: randomUUID(), customerName: name, email, phone, address, city, state, postalCode, country: "India", subtotal, shipping, total, status: "PLACED", paymentMethod: "COD", paymentStatus: "UNPAID", customerId: customer?.id ?? null, items: { create: lines } } });
      return { confirmation: { orderNumber: order.orderNumber, publicToken: order.publicToken, subtotal: subtotal.toFixed(2), shipping: shipping.toFixed(2), total: total.toFixed(2), currency: "INR" }, email: { to: order.email, customerName: order.customerName, orderNumber: order.orderNumber, publicToken: order.publicToken, total: total.toFixed(2), items: lines.map((line) => ({ productName: line.productName, quantity: line.quantity, lineTotal: line.lineTotal.toFixed(2) })) } };
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    if (!await sendOrderConfirmationEmail(result.email)) console.warn("Order confirmation email was not delivered for order", result.confirmation.orderNumber);
    return NextResponse.json(result.confirmation, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    const expected = message === "A product in your cart is no longer available." || message.endsWith("does not have enough stock.");
    const serializationConflict = error && typeof error === "object" && "code" in error && error.code === "P2034";
    if (serializationConflict) return NextResponse.json({ error: "Inventory changed while placing your order. Please try again." }, { status: 409 });
    return NextResponse.json({ error: expected ? message : "Unable to place your order right now. Please try again." }, { status: expected && message.includes("stock") ? 409 : expected ? 404 : 500 });
  }
}
