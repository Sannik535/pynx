import Link from "next/link";
import Image from "next/image";
import type { ProductWithRelations } from "@/types/product";

export default function Trending({ products }: { products: ProductWithRelations[] }) {
  if (products.length === 0) return null;

  return (
    <section className="w-full bg-gradient-to-b from-white to-gray-50 px-4 py-12 sm:px-8 sm:py-16 lg:px-12">
      <div className="mx-auto max-w-7xl">
        <div className="mb-7 flex items-center justify-between gap-3 sm:mb-12">
          <h2 className="text-2xl font-bold text-blue-600 sm:text-5xl">TRENDING NOW</h2>
          <Link href="/products" className="shrink-0 text-xs font-semibold text-blue-500 hover:text-blue-700 sm:text-sm">
            VIEW ALL
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
          {products.map((product) => {
            const rating = Math.max(0, Math.min(5, product.rating ?? 0));
            const image = product.images[0];

            return (
              <Link
                key={product.id}
                href={`/products/${product.slug}`}
                className="group overflow-hidden rounded-2xl bg-white shadow-md transition hover:shadow-xl"
              >
                <div className="relative aspect-square overflow-hidden bg-gray-100 sm:h-64 sm:aspect-auto">
                  {image ? (
                    <Image
                      src={image.url}
                      alt={image.alt ?? product.name}
                      fill
                      sizes="(min-width: 1024px) 270px, 45vw"
                      className="object-contain p-3 transition duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="h-full w-full bg-gradient-to-br from-gray-100 to-gray-200" />
                  )}
                </div>
                <div className="p-3 sm:p-4">
                  <h3 className="mb-2 line-clamp-2 text-sm font-semibold text-gray-800">{product.name}</h3>
                  <div className="mb-3 flex items-center gap-2" aria-label={`Rated ${rating} out of 5`}>
                    <span className="text-lg tracking-wide text-red-500" aria-hidden="true">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <span key={star} className={star <= Math.round(rating) ? "text-red-500" : "text-gray-300"}>★</span>
                      ))}
                    </span>
                    <span className="text-xs text-gray-600">{rating > 0 ? rating.toFixed(1) : "New"}</span>
                  </div>
                  <div className="flex flex-wrap items-baseline gap-2">
                    <p className="text-sm font-bold text-blue-600 sm:text-lg">₹{product.price.toLocaleString("en-IN")}</p>
                    {product.compareAtPrice !== null && product.compareAtPrice > product.price && <span className="text-sm text-gray-500 line-through">₹{product.compareAtPrice.toLocaleString("en-IN")}</span>}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
