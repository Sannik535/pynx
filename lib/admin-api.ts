import "server-only";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/admin-auth";
import { randomUUID } from "node:crypto";
import { Prisma } from "@prisma/client";

const includeProduct = { category: { select: { id: true, name: true, slug: true } }, images: { where: { variantId: null }, orderBy: { position: "asc" as const } }, variants: { include: { images: { orderBy: { position: "asc" as const } } } } };
const slugify = (s: string) => s.normalize("NFKD").toLowerCase().replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || randomUUID();
const plain = (value: any): any => value instanceof Prisma.Decimal ? value.toString() : Array.isArray(value) ? value.map(plain) : value && typeof value === "object" ? Object.fromEntries(Object.entries(value).map(([key, item]) => [key, plain(item)])) : value;

export async function adminApi<T>(path: string, init: RequestInit = {}): Promise<T> {
  const session = await getAdminSession();
  if (!session) throw new Error("Your admin session has expired. Sign in again.");
  const method = init.method ?? "GET";
  const url = new URL(path, "http://pynx.local");
  const segments = url.pathname.split("/").filter(Boolean).slice(2);
  const resource = segments[0];
  const id = segments[1] ? decodeURIComponent(segments[1]) : undefined;
  const body = init.body ? JSON.parse(String(init.body)) as Record<string, any> : {};
  if (resource === "summary" && method === "GET") {
    const [productCount, categoryCount, sums, lowStockCount, outOfStockCount] = await Promise.all([
      prisma.product.count(), prisma.category.count(), prisma.product.aggregate({ _sum: { stock: true, price: true } }),
      prisma.product.count({ where: { stock: { gt: 0, lt: 5 } } }), prisma.product.count({ where: { stock: 0 } }),
    ]);
    return { productCount, categoryCount, totalUnits: sums._sum.stock ?? 0, inventoryValue: sums._sum.price ?? 0, lowStockCount, outOfStockCount } as T;
  }
  if (resource === "customers" && method === "GET") {
    const rows = await prisma.customer.findMany({ orderBy: { createdAt: "desc" }, include: { _count: { select: { orders: true } }, orders: { select: { total: true } } } });
    return rows.map(({ _count, orders, passwordHash, ...c }) => ({ ...c, orderCount: _count.orders, totalSpent: orders.reduce((sum, o) => sum + Number(o.total), 0) })) as T;
  }
  if (resource === "categories") {
    if (method === "GET") { const rows = await prisma.category.findMany({ orderBy: { name: "asc" }, include: { _count: { select: { products: true } } } }); return rows.map(({ _count, ...c }) => ({ ...c, productCount: _count.products })) as T; }
    if (method === "POST") { const name = String(body.name ?? "").trim(); if (!name) throw new Error("Category name is required"); const slug = slugify(name); return await prisma.category.create({ data: { name, slug, description: body.description || null } }) as T; }
    if (method === "DELETE" && id) { await prisma.category.delete({ where: { id } }); return undefined as T; }
  }
  if (resource === "products") {
    if (method === "GET" && !id) return await prisma.product.findMany({ include: includeProduct, orderBy: { createdAt: "desc" } }) as T;
    if (method === "GET" && id) return await prisma.product.findUniqueOrThrow({ where: { id }, include: includeProduct }) as T;
    if ((method === "POST" || method === "PUT") && (method === "POST" || id)) {
      const category = await prisma.category.findFirst({ where: { OR: [{ id: String(body.category) }, { name: String(body.category) }, { slug: String(body.category) }] } });
      if (!category) throw new Error("Select a valid category");
      const data = { name: String(body.name).trim(), slug: slugify(String(body.name)), description: body.description || null, price: Number(body.price), brand: body.brand || null, color: body.color || null, sku: String(body.sku).trim(), stock: Number(body.stock ?? 0), rating: Number(body.rating ?? 0), categoryId: category.id };
      const saved = method === "POST" ? await prisma.product.create({ data, include: includeProduct }) : await prisma.product.update({ where: { id }, data, include: includeProduct });
      const images = Array.isArray(body.images) ? body.images.slice(0, 8) : [];
      await prisma.$transaction([prisma.productImage.deleteMany({ where: { productId: saved.id, variantId: null } }), ...images.filter((image: any) => typeof image.url === "string" && image.url).map((image: any, position: number) => prisma.productImage.create({ data: { productId: saved.id, url: image.url, alt: image.alt || saved.name, publicId: image.publicId || null, position } }))]);
      return await prisma.product.findUniqueOrThrow({ where: { id: saved.id }, include: includeProduct }) as T;
    }
    if (method === "DELETE" && id) { await prisma.product.delete({ where: { id } }); return undefined as T; }
  }
  if (resource === "orders" && method === "GET") {
    if (!id) return plain(await prisma.order.findMany({ orderBy: { createdAt: "desc" }, include: { items: true } })) as T;
    const order = await prisma.order.findUniqueOrThrow({ where: { id }, include: { items: true } });
    return plain(order) as T;
  }
  if (resource === "orders" && id && segments[2] === "status" && method === "PUT") {
    const allowed = ["PLACED", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED"];
    if (!allowed.includes(body.status)) throw new Error("Order status is invalid");
    return await prisma.$transaction(async tx => {
      const order = await tx.order.findUniqueOrThrow({ where: { id }, include: { items: true } });
      const transitions: Record<string, string[]> = { PLACED: ["PROCESSING", "CANCELLED"], PROCESSING: ["SHIPPED", "CANCELLED"], SHIPPED: ["DELIVERED"] };
      if (body.status !== order.status && !transitions[order.status]?.includes(body.status)) throw new Error(`Order status cannot move from ${order.status} to ${body.status}`);
      if (body.status === "CANCELLED" && order.status !== "CANCELLED") for (const item of order.items) { if (item.variantId) await tx.productVariant.update({ where: { id: item.variantId }, data: { stock: { increment: item.quantity } } }); else if (item.productId) await tx.product.update({ where: { id: item.productId }, data: { stock: { increment: item.quantity } } }); }
      return plain(await tx.order.update({ where: { id }, data: { status: body.status }, select: { id: true, orderNumber: true, status: true, paymentStatus: true, total: true, createdAt: true } })) as T;
    });
  }
  throw new Error(`Unsupported admin operation: ${method} ${url.pathname}`);
}
