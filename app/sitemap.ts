import type { MetadataRoute } from "next";
import { getAllProducts, getCategories } from "@/lib/products";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://pynx-theta.vercel.app").replace(/\/$/, "");
  const [products, categories] = await Promise.all([getAllProducts(), getCategories()]);
  const now = new Date();
  const staticRoutes = [
    { path: "", priority: 1 },
    { path: "/products", priority: 0.9 },
    { path: "/category", priority: 0.9 },
    { path: "/deals", priority: 0.8 },
    { path: "/new-arrivals", priority: 0.8 },
    { path: "/policies/shipping", priority: 0.3 },
    { path: "/policies/returns", priority: 0.3 },
    { path: "/policies/privacy", priority: 0.2 },
    { path: "/policies/terms", priority: 0.2 },
  ];

  return [
    ...staticRoutes.map(({ path, priority }) => ({
      url: `${siteUrl}${path}`,
      lastModified: now,
      changeFrequency: "daily" as const,
      priority,
    })),
    ...categories.map((category) => {
      const url = new URL("/category", siteUrl);
      url.searchParams.set("category", category.slug);
      return { url: url.toString(), changeFrequency: "weekly" as const, priority: 0.7 };
    }),
    ...products.map((product) => ({
      url: `${siteUrl}/products/${encodeURIComponent(product.slug)}`,
      lastModified: product.createdAt,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
  ];
}
