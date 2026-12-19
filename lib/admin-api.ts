import "server-only";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/admin-auth";
import { randomUUID } from "node:crypto";
import { Prisma } from "@prisma/client";

const includeProduct = { category: { select: { id: true, name: true, slug: true } }, images: { where: { variantId: null }, orderBy: { position: "asc" as const } }, variants: { include: { images: { orderBy: { position: "asc" as const } } } } };
const slugify = (s: string) => s.normalize("NFKD").toLowerCase().replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || randomUUID();
async function uniqueProductSlug(name: string, currentId?: string) {
  const base = slugify(name);
  let slug = base;
  while (true) {
    const existing = await prisma.product.findUnique({ where: { slug }, select: { id: true } });
    if (!existing || existing.id === currentId) return slug;
    slug = `${base}-${randomUUID().slice(0, 8)}`;
  }
}
const plain = (value: unknown): unknown => value instanceof Prisma.Decimal ? value.toString() : Array.isArray(value) ? value.map(plain) : value && typeof value === "object" ? Object.fromEntries(Object.entries(value).map(([key, item]) => [key, plain(item)])) : value;
const stringValue = (value: unknown) => typeof value === "string" ? value : "";

export async function adminApi<T>(path: string, init: RequestInit = {}): Promise<T> {
  const session = await getAdminSession();
  if (!session) throw new Error("Your admin session has expired. Sign in again.");
  const method = init.method ?? "GET";
  const url = new URL(path, "http://pynx.local");
  const segments = url.pathname.split("/").filter(Boolean).slice(2);
  const resource = segments[0];
  const id = segments[1] ? decodeURIComponent(segments[1]) : undefined;
  const body = init.body ? JSON.parse(String(init.body)) as Record<string, unknown> : {};
  if (resource === "summary" && method === "GET") {
    const [productCount, categoryCount, sums, lowStockCount, outOfStockCount] = await Promise.all([
      prisma.product.count(), prisma.category.count(), prisma.product.aggregate({ _sum: { stock: true, price: true } }),
      prisma.product.count({ where: { stock: { gt: 0, lt: 5 } } }), prisma.product.count({ where: { stock: 0 } }),
    ]);
    return { productCount, categoryCount, totalUnits: sums._sum.stock ?? 0, inventoryValue: sums._sum.price ?? 0, lowStockCount, outOfStockCount } as T;
  }
  if (resource === "customers" && method === "GET") {
    const rows = await prisma.customer.findMany({ orderBy: { createdAt: "desc" }, include: { _count: { select: { orders: true } }, orders: { select: { total: true } } } });
    return rows.map(({ _count, orders, ...customer }) => {
      const safeCustomer = Object.fromEntries(Object.entries(customer).filter(([key]) => key !== "passwordHash"));
      return { ...safeCustomer, orderCount: _count.orders, totalSpent: orders.reduce((sum, o) => sum + Number(o.total), 0) };
    }) as T;
  }
  if (resource === "categories") {
    if (method === "GET") { const rows = await prisma.category.findMany({ orderBy: { name: "asc" }, include: { _count: { select: { products: true } } } }); return rows.map(({ _count, ...c }) => ({ ...c, productCount: _count.products })) as T; }
    if (method === "POST") { const name = stringValue(body.name).trim(); if (!name) throw new Error("Category name is required"); const slug = slugify(name); return await prisma.category.create({ data: { name, slug, description: stringValue(body.description).trim() || null } }) as T; }
    if (method === "DELETE" && id) { await prisma.category.delete({ where: { id } }); return undefined as T; }
  }
  if (resource === "products") {
    if (method === "GET" && !id) return await prisma.product.findMany({ include: includeProduct, orderBy: { createdAt: "desc" } }) as T;
    if (method === "GET" && id) return await prisma.product.findUniqueOrThrow({ where: { id }, include: includeProduct }) as T;
    if ((method === "POST" || method === "PUT") && (method === "POST" || id)) {
      const category = await prisma.category.findFirst({ where: { OR: [{ id: String(body.category) }, { name: String(body.category) }, { slug: String(body.category) }] } });
      if (!category) throw new Error("Select a valid category");
      const name = stringValue(body.name).trim();
      const sku = stringValue(body.sku).trim();
      const price = Number(String(body.price ?? ""));
      const compareAtPrice = body.compareAtPrice === null || body.compareAtPrice === undefined || body.compareAtPrice === "" ? null : Number(String(body.compareAtPrice));
      const stock = Number(String(body.stock ?? 0));
      const rating = body.rating === null ? null : Number(String(body.rating ?? 0));
      if (!Number.isFinite(price) || price < 0) throw new Error("Enter a valid non-negative selling price.");
      if (compareAtPrice !== null && (!Number.isFinite(compareAtPrice) || compareAtPrice <= price)) throw new Error("Compare-at price must be greater than the selling price.");
      if (!Number.isSafeInteger(stock) || stock < 0) throw new Error("Stock must be a whole number greater than or equal to zero.");
      if (rating !== null && (!Number.isFinite(rating) || rating < 0 || rating > 5)) throw new Error("Rating must be between zero and five.");
      if (!name || !sku) throw new Error("Product name and SKU are required.");
      const data = { name, slug: slugify(name), description: stringValue(body.description).trim() || null, price, compareAtPrice, brand: stringValue(body.brand).trim() || null, color: stringValue(body.color).trim() || null, sku, stock, rating, categoryId: category.id };
      let slug: string;
      if (method === "PUT" && id) {
        const current = await prisma.product.findUniqueOrThrow({ where: { id }, select: { name: true, slug: true } });
        slug = current.name === name ? current.slug : await uniqueProductSlug(name, id);
      } else {
        slug = await uniqueProductSlug(name);
      }
      const saved = method === "POST" ? await prisma.product.create({ data: { ...data, slug }, include: includeProduct }) : await prisma.product.update({ where: { id }, data: { ...data, slug }, include: includeProduct });
      const images = Array.isArray(body.images) ? body.images.slice(0, 8) : [];
      const validImages = images.filter((image): image is Record<string, unknown> => Boolean(image) && typeof image === "object" && !Array.isArray(image) && typeof image.url === "string" && Boolean(image.url));
      await prisma.$transaction([prisma.productImage.deleteMany({ where: { productId: saved.id, variantId: null } }), ...validImages.map((image, position) => prisma.productImage.create({ data: { productId: saved.id, url: String(image.url), alt: stringValue(image.alt) || saved.name, publicId: stringValue(image.publicId) || null, position } }))]);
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
    const status = stringValue(body.status);
    if (!allowed.includes(status)) throw new Error("Order status is invalid");
    return await prisma.$transaction(async tx => {
      const order = await tx.order.findUniqueOrThrow({ where: { id }, include: { items: true } });
      const transitions: Record<string, string[]> = { PLACED: ["PROCESSING", "CANCELLED"], PROCESSING: ["SHIPPED", "CANCELLED"], SHIPPED: ["DELIVERED"] };
      if (status !== order.status && !transitions[order.status]?.includes(status)) throw new Error(`Order status cannot move from ${order.status} to ${status}`);
      if (status === "CANCELLED" && order.status !== "CANCELLED") for (const item of order.items) { if (item.variantId) await tx.productVariant.update({ where: { id: item.variantId }, data: { stock: { increment: item.quantity } } }); else if (item.productId) await tx.product.update({ where: { id: item.productId }, data: { stock: { increment: item.quantity } } }); }
      return plain(await tx.order.update({ where: { id }, data: { status }, select: { id: true, orderNumber: true, status: true, paymentStatus: true, total: true, createdAt: true } })) as T;
    });
  }
  throw new Error(`Unsupported admin operation: ${method} ${url.pathname}`);
}
