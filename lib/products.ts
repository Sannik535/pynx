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
