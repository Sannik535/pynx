import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";

import { getProductBySlug } from "@/lib/products";
import { ProductDetailClient } from "./ProductDetailClient";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://pynx-theta.vercel.app";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Product not found" };

  const description = (product.description?.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim() || `Shop ${product.name} from ${product.category.name} at PYNX.`).slice(0, 160);
  const url = new URL(`/products/${encodeURIComponent(product.slug)}`, siteUrl).toString();
  const images = product.images.map((image) => image.url);

  return {
    title: product.name,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      title: `${product.name} | PYNX`,
      description,
      url,
      images,
    },
    twitter: { card: "summary_large_image", title: `${product.name} | PYNX`, description, images },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) notFound();

  const productJsonLd = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description?.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim() || undefined,
    image: product.images.map((image) => image.url),
    sku: product.sku,
    category: product.category.name,
    ...(product.brand ? { brand: { "@type": "Brand", name: product.brand } } : {}),
    offers: {
      "@type": "Offer",
      url: new URL(`/products/${encodeURIComponent(product.slug)}`, siteUrl).toString(),
      priceCurrency: "INR",
      price: product.price,
      availability: product.stock > 0 || product.variants.some((variant) => variant.stock > 0)
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
      seller: { "@type": "Organization", name: "PYNX" },
    },
  }).replace(/</g, "\\u003c");

  return (
    <main className="mx-auto max-w-7xl bg-background px-4 py-6 text-foreground sm:px-6 sm:py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: productJsonLd }} />
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 overflow-x-auto whitespace-nowrap text-xs text-foreground/60 sm:text-sm">
        <Link href="/" className="hover:text-foreground">Home</Link>
        <span>&gt;</span>
        <Link href="/shop" className="hover:text-foreground">Shop</Link>
        <span>&gt;</span>
        <Link href={`/category?category=${encodeURIComponent(product.category.slug)}`} className="hover:text-foreground">{product.category.name}</Link>
        <span>&gt;</span>
        <span aria-current="page" className="max-w-[42vw] truncate font-medium text-foreground sm:max-w-none">{product.name}</span>
      </nav>
      <div className="mt-6">
        <ProductDetailClient product={product} />
      </div>
    </main>
  );
}
