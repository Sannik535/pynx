import Link from "next/link";
import Image from "next/image";
import type { ProductWithRelations } from "@/types/product";

type ProductCardProps = {
  product: ProductWithRelations;
  isNew?: boolean;
};

export default function ProductCard({ product, isNew = false }: ProductCardProps) {
  const image = product.images[0];

  return (
    <article className="group">
      <Link href={`/products/${product.slug}`}>
        <div className="relative aspect-square overflow-hidden rounded-xl bg-gray-100">
          {isNew && <span className="absolute left-3 top-3 z-10 rounded-full bg-blue-600 px-3 py-1 text-xs font-bold text-white">NEW</span>}
          {image ? (
            <Image
              src={image.url}
              alt={image.alt ?? product.name}
              fill
              sizes="(min-width: 1024px) 270px, 45vw"
              className="object-contain p-2 transition-transform duration-300 group-hover:scale-[1.02]"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-xs text-gray-400">Photo coming soon</div>
          )}
        </div>

        <div className="mt-4">
          <h2 className="text-base font-medium text-gray-900">
            {product.name}
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            {product.category.name}
          </p>

          <div className="mt-2 flex flex-wrap items-baseline gap-2">
            <p className="text-base font-semibold text-gray-900">₹{product.price.toLocaleString("en-IN")}</p>
            {product.compareAtPrice !== null && product.compareAtPrice > product.price && (
              <>
                <span className="text-sm text-gray-500 line-through">₹{product.compareAtPrice.toLocaleString("en-IN")}</span>
                <span className="text-xs font-semibold text-rose-700">{Math.round((1 - product.price / product.compareAtPrice) * 100)}% off</span>
              </>
            )}
          </div>
        </div>
      </Link>
    </article>
  );
}
