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

/** Most recently added products that can currently be purchased. */
const inStockProductFilter = {
  OR: [{ stock: { gt: 0 } }, { variants: { some: { stock: { gt: 0 } } } }],
};

const CREATOR_GEAR_SIGNALS = [
  /\bcameras?\b|\bdslr\b|\bmirrorless\b|\bcamcorders?\b|\bwebcams?\b|\blenses?\b|\bphotograph(?:y|ic)\b/,
  /\btripods?\b|\bmonopods?\b|\bgimbals?\b|\bstabilizers?\b/,
  /\bmicrophones?\b|\bmics?\b|\bpodcasts?\b|\baudio recorders?\b/,
  /\blighting\b|\bring lights?\b|\bkey lights?\b|\bsoftboxes?\b/,
  /\bcapture cards?\b|\bstream decks?\b|\bteleprompters?\b|\bstreaming\b|\bcontent creators?\b|\bcreator gear\b/,
];

function creatorGearScore(product: ProductWithRelations) {
  const categoryText = `${product.category.name} ${product.category.slug}`.toLowerCase();
  const productText = `${product.name} ${product.description ?? ""} ${product.brand ?? ""}`.toLowerCase();
  return CREATOR_GEAR_SIGNALS.reduce((score, signal) =>
    score + (signal.test(categoryText) ? 8 : 0) + (signal.test(productText) ? 4 : 0), 0);
}

/** Picks one in-stock creator product per week, rotating at Saturday 00:00 UTC. */
export async function getWeeklyCreatorCollection() {
  const products = await prisma.product.findMany({
    where: inStockProductFilter,
    include: productInclude,
    orderBy: [{ createdAt: "asc" }, { id: "asc" }],
  }) as ProductWithRelations[];

  const eligible = products
    .map((product) => ({ product, score: creatorGearScore(product) }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || a.product.createdAt.getTime() - b.product.createdAt.getTime() || a.product.id.localeCompare(b.product.id));

  const now = new Date();
  const utcDay = Math.floor(now.getTime() / 86_400_000);
  const daysSinceSaturday = (now.getUTCDay() + 1) % 7;
  const latestSaturday = utcDay - daysSinceSaturday;
  const weekIndex = Math.floor(latestSaturday / 7);
  if (!eligible.length) return { featured: null, categories: [], weekStartsAt: new Date(latestSaturday * 86_400_000).toISOString() };

  const picked = eligible[((weekIndex % eligible.length) + eligible.length) % eligible.length].product;
  const pickedImages = [...picked.images, ...picked.variants.flatMap((variant) => variant.images)];
  const weeklyImage = pickedImages.length ? pickedImages[weekIndex % pickedImages.length] : null;
  const categoryCounts = new Map<string, { id: string; name: string; slug: string; count: number }>();
  for (const { product } of eligible) {
    const current = categoryCounts.get(product.category.id);
    if (current) current.count += 1;
    else categoryCounts.set(product.category.id, { id: product.category.id, name: product.category.name, slug: product.category.slug, count: 1 });
  }

  return {
    featured: {
      id: picked.id,
      slug: picked.slug,
      name: picked.name,
      description: picked.description,
      price: picked.price,
      category: picked.category,
      image: weeklyImage,
    },
    categories: Array.from(categoryCounts.values()).sort((a, b) => a.name.localeCompare(b.name)),
    weekStartsAt: new Date(latestSaturday * 86_400_000).toISOString(),
  };
}

export type LatestProduct = ProductWithRelations & { isNewArrival: boolean };

export async function getLatestProducts(limit = 12, skip = 0): Promise<LatestProduct[]> {
  if (limit <= 0) return [];
  const products = await prisma.product.findMany({
    where: inStockProductFilter,
    include: productInclude,
    orderBy: [{ createdAt: "desc" }, { id: "asc" }],
    take: limit,
    skip: Math.max(0, skip),
  }) as ProductWithRelations[];
  const now = Date.now();
  const newArrivalCutoff = now - 14 * 24 * 60 * 60 * 1000;
  return products.map((product) => ({
    ...product,
    isNewArrival: product.createdAt.getTime() >= newArrivalCutoff && product.createdAt.getTime() <= now,
  }));
}

export function getLatestProductCount() {
  return prisma.product.count({ where: inStockProductFilter });
}

/** Returns a stable daily window of in-stock catalog products. */
export async function getDailyTrendingProducts(limit = 4): Promise<ProductWithRelations[]> {
  const products = await prisma.product.findMany({
    where: { OR: [{ stock: { gt: 0 } }, { variants: { some: { stock: { gt: 0 } } } }] },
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

export type DailyDeal = ProductWithRelations & { compareAtPrice: number; discountPercent: number };

/** Selects real, in-stock products with a configured compare-at price and rotates them daily. */
export async function getDailyDeals(limit = 4): Promise<DailyDeal[]> {
  if (limit <= 0) return [];

  const candidates = await prisma.product.findMany({
    where: {
      compareAtPrice: { not: null },
      OR: [{ stock: { gt: 0 } }, { variants: { some: { stock: { gt: 0 } } } }],
    },
    include: productInclude,
    orderBy: [{ createdAt: "asc" }, { id: "asc" }],
  }) as ProductWithRelations[];

  const deals = candidates.flatMap((product) => {
    const compareAtPrice = product.compareAtPrice;
    if (compareAtPrice === null || compareAtPrice <= product.price) return [];
    const discountPercent = Math.round((1 - product.price / compareAtPrice) * 100);
    return discountPercent > 0 ? [{ ...product, compareAtPrice, discountPercent }] : [];
  });

  if (!deals.length) return [];

  const utcDay = Math.floor(Date.now() / 86_400_000);
  const start = utcDay % deals.length;
  const count = Math.min(limit, deals.length);
  return Array.from({ length: count }, (_, index) => deals[(start + index) % deals.length]);
}

export function getNextDailyDealRefresh() {
  const nextUtcDay = Math.floor(Date.now() / 86_400_000) + 1;
  return new Date(nextUtcDay * 86_400_000).toISOString();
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

/** Categories with a stable product-photo choice that advances each Saturday (UTC). */
export async function getHomepageCategories() {
  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
    include: {
      _count: { select: { products: true } },
      products: {
        where: { OR: [{ stock: { gt: 0 } }, { variants: { some: { stock: { gt: 0 } } } }] },
        orderBy: [{ createdAt: "asc" }, { id: "asc" }],
        select: {
          images: { where: { variantId: null }, orderBy: { position: "asc" }, select: { url: true } },
          variants: {
            where: { stock: { gt: 0 } },
            select: { images: { orderBy: { position: "asc" }, select: { url: true } } },
          },
        },
      },
    },
  });

  const now = new Date();
  const utcDay = Math.floor(now.getTime() / 86_400_000);
  const saturdayOffset = (now.getUTCDay() + 1) % 7;
  const latestSaturday = utcDay - saturdayOffset;
  const weekendIndex = Math.floor(latestSaturday / 7);

  return categories.map(({ _count, products, ...category }) => {
    const imageCandidates = Array.from(new Set([
      category.image,
      ...products.flatMap((product) => [
        ...product.images.map((image) => image.url),
        ...product.variants.flatMap((variant) => variant.images.map((image) => image.url)),
      ]),
    ].filter((image): image is string => Boolean(image))));

    return {
      ...category,
      image: imageCandidates.length ? imageCandidates[weekendIndex % imageCandidates.length] : null,
      productCount: _count.products,
      availableProductCount: products.length,
    };
  });
}
