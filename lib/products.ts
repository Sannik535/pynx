import "server-only";
import { prisma } from "@/lib/prisma";
import type { ProductWithRelations } from "@/types/product";

const productInclude = {
  category: { select: { id: true, name: true, slug: true } },
  images: { where: { variantId: null }, orderBy: { position: "asc" as const } },
  variants: { include: { images: { orderBy: { position: "asc" as const } } } },
};

export async function getAllProducts(): Promise<ProductWithRelations[]> {
  return prisma.product.findMany({ include: productInclude, orderBy: { createdAt: "desc" } }) as Promise<ProductWithRelations[]>;
}

/** Returns a stable daily window of in-stock catalog products. */
export async function getDailyTrendingProducts(limit = 4): Promise<ProductWithRelations[]> {
  const products = await prisma.product.findMany({
    where: { stock: { gt: 0 } },
    include: productInclude,
    orderBy: [{ createdAt: "asc" }, { id: "asc" }],
  }) as ProductWithRelations[];

  if (!products.length || limit <= 0) return [];

  // Rotate the window once per UTC day. With four products, their order rotates;
  // as the catalog grows, the four featured products change each day as well.
  const day = Math.floor(Date.now() / 86_400_000);
  const start = day % products.length;
  const count = Math.min(limit, products.length);
  return Array.from({ length: count }, (_, index) => products[(start + index) % products.length]);
}

export async function getProductBySlug(slug: string): Promise<ProductWithRelations | null> {
  return prisma.product.findUnique({ where: { slug }, include: productInclude }) as Promise<ProductWithRelations | null>;
}

export async function getCategories() {
  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { products: true } } },
  });
  return categories.map(({ _count, ...category }) => ({ ...category, productCount: _count.products }));
}
