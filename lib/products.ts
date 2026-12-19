import "server-only";
import { prisma } from "@/lib/prisma";
import type { ProductWithRelations } from "@/types/product";

const productInclude = {
  category: { select: { id: true, name: true, slug: true } },
  images: { where: { variantId: null }, orderBy: { position: "asc" as const } },
  variants: { include: { images: { orderBy: { position: "asc" as const } } } },
};

export async function getAllProducts(): Promise<ProductWithRelations[]> {
  const products = await prisma.product.findMany({ include: productInclude, orderBy: { createdAt: "desc" } }) as ProductWithRelations[];
  return products.map(applyActiveDeal);
}

export function getEffectiveProductPrice(product: Pick<ProductWithRelations, "price" | "dealPrice" | "dealStartsAt" | "dealEndsAt">, now = new Date()) {
  if (product.dealPrice === null) return product.price;
  if (product.dealStartsAt && product.dealStartsAt > now) return product.price;
  if (product.dealEndsAt && product.dealEndsAt < now) return product.price;
  return product.dealPrice;
}

function applyActiveDeal(product: ProductWithRelations) {
  const price = getEffectiveProductPrice(product);
  return price < product.price ? { ...product, price, compareAtPrice: product.price } : product;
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

  const picked = applyActiveDeal(eligible[((weekIndex % eligible.length) + eligible.length) % eligible.length].product);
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
    ...applyActiveDeal(product),
    isNewArrival: product.createdAt.getTime() >= newArrivalCutoff && product.createdAt.getTime() <= now,
  }));
}

export function getLatestProductCount() {
  return prisma.product.count({ where: inStockProductFilter });
}

/** Returns a stable daily window of in-stock catalog products. */
export async function getDailyTrendingProducts(limit = 4): Promise<ProductWithRelations[]> {
  if (limit <= 0) return [];
  const products = await prisma.product.findMany({
    where: inStockProductFilter,
    include: productInclude,
    orderBy: [{ createdAt: "asc" }, { id: "asc" }],
  }) as ProductWithRelations[];
  if (!products.length) return [];
  const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const sales = await prisma.orderItem.findMany({
    where: { productId: { not: null }, order: { createdAt: { gte: since }, status: { not: "CANCELLED" } } },
    select: { productId: true, quantity: true },
  });
  const unitsByProduct = new Map<string, number>();
  for (const sale of sales) if (sale.productId) unitsByProduct.set(sale.productId, (unitsByProduct.get(sale.productId) ?? 0) + sale.quantity);
  const day = Math.floor(Date.now() / 86_400_000);
  const tieRotation = day % products.length;
  const tieOrder = new Map(products.map((product, index) => [product.id, (index - tieRotation + products.length) % products.length]));
  const ranked = [...products].sort((a, b) => (unitsByProduct.get(b.id) ?? 0) - (unitsByProduct.get(a.id) ?? 0) || (tieOrder.get(a.id) ?? 0) - (tieOrder.get(b.id) ?? 0));
  if (!ranked.some((product) => (unitsByProduct.get(product.id) ?? 0) > 0)) {
    const startIndex = day % ranked.length;
    return Array.from({ length: Math.min(limit, ranked.length) }, (_, index) => applyActiveDeal(ranked[(startIndex + index) % ranked.length]));
  }
  return ranked.slice(0, limit).map(applyActiveDeal);
}

export type DailyDeal = ProductWithRelations & { compareAtPrice: number; discountPercent: number };

/** Selects real, in-stock products with a configured compare-at price and rotates them daily. */
export async function getDailyDeals(limit = 4): Promise<DailyDeal[]> {
  if (limit <= 0) return [];
  const now = new Date();
  const candidates = await prisma.product.findMany({
    where: {
      OR: [{ dealPrice: { not: null } }, { compareAtPrice: { not: null } }],
      AND: [
        inStockProductFilter,
        { OR: [{ dealStartsAt: null }, { dealStartsAt: { lte: now } }] },
        { OR: [{ dealEndsAt: null }, { dealEndsAt: { gte: now } }] },
      ],
    },
    include: productInclude,
    orderBy: [{ createdAt: "asc" }, { id: "asc" }],
  }) as ProductWithRelations[];
  const deals = candidates.flatMap((product) => {
    const salePrice = product.dealPrice ?? product.price;
    const referencePrice = product.dealPrice !== null ? product.price : product.compareAtPrice;
    if (referencePrice === null || referencePrice <= salePrice) return [];
    const discountPercent = Math.round((1 - salePrice / referencePrice) * 100);
    return discountPercent > 0 ? [{ ...product, price: salePrice, compareAtPrice: referencePrice, discountPercent }] : [];
  });
  if (!deals.length) return [];
  const utcDay = Math.floor(Date.now() / 86_400_000);
  const startIndex = utcDay % deals.length;
  return Array.from({ length: Math.min(limit, deals.length) }, (_, index) => deals[(startIndex + index) % deals.length]);
}

export async function getNextDealRefreshAt() {
  const nextUtcDay = new Date((Math.floor(Date.now() / 86_400_000) + 1) * 86_400_000);
  const now = new Date();
  const candidates = await prisma.product.findMany({
    where: { OR: [{ dealPrice: { not: null } }, { compareAtPrice: { not: null } }], AND: [inStockProductFilter] },
    select: { dealStartsAt: true, dealEndsAt: true },
  });
  const boundaries = candidates.flatMap(({ dealStartsAt, dealEndsAt }) => [dealStartsAt, dealEndsAt]).filter((date): date is Date => Boolean(date && date > now));
  const next = boundaries.reduce((earliest, date) => date < earliest ? date : earliest, nextUtcDay);
  return next.toISOString();
}

export async function getProductBySlug(slug: string): Promise<ProductWithRelations | null> {
  const product = await prisma.product.findUnique({ where: { slug }, include: productInclude }) as ProductWithRelations | null;
  return product ? applyActiveDeal(product) : null;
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
