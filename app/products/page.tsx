import ProductGrid from "@/components/products/ProductGrid";
import { getAllProducts } from "@/lib/products";
export const dynamic = "force-dynamic";

export default async function ProductsPage() {
  const products = await getAllProducts();

  return (
    <main className="mx-auto max-w-7xl px-4 py-7 sm:px-6 sm:py-10">
      <div className="mb-10">
        <h1 className="text-3xl font-semibold">
          Shop
        </h1>

        <p className="mt-2 text-gray-500">
          Explore all PYNX products.
        </p>
      </div>

      <ProductGrid products={products} />
    </main>
  );
}
