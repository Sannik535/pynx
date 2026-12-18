import Link from "next/link";
import ProductCard from "@/components/products/ProductCard";
import type { LatestProduct } from "@/lib/products";

export default function NewArrivals({ products }: { products: LatestProduct[] }) {
  if (products.length === 0) return null;

  return (
    <section className="w-full bg-white px-4 py-12 sm:px-8 sm:py-16 lg:px-12">
      <div className="mx-auto max-w-7xl">
        <div className="mb-7 flex items-end justify-between gap-3 sm:mb-10 sm:gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-blue-600">Just added</p>
            <h2 className="mt-2 text-2xl font-bold text-slate-950 sm:text-5xl">NEW ARRIVALS</h2>
            <p className="mt-2 text-sm text-slate-600">The latest in-stock products added to PYNX.</p>
          </div>
          <Link href="/new-arrivals" className="shrink-0 text-sm font-semibold text-blue-600 hover:text-blue-800">
            SHOP ALL
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
          {products.map((product) => <ProductCard key={product.id} product={product} isNew={product.isNewArrival} />)}
        </div>
      </div>
    </section>
  );
}
