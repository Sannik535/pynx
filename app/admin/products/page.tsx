import { adminApi } from "@/lib/admin-api";
import type { ProductWithRelations } from "@/types/product";
import Link from "next/link";
import AdminProductsManager from "@/components/admin/AdminProductsManager";

export default async function AdminProductsPage() {
  const products = await adminApi<ProductWithRelations[]>("/api/admin/products");
  const incompleteProducts = products.filter((product) => !product.description?.trim() || !product.images[0]?.url);

  return (
    <main className="px-4 py-5 sm:px-6 sm:py-7 lg:px-8 lg:py-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Products</h1>
          <p className="mt-1 text-sm text-gray-500">{products.length} product{products.length === 1 ? "" : "s"} total</p>
        </div>
        <Link href="/admin/products/new" className="inline-flex w-full justify-center rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800 sm:w-auto">Add Product</Link>
      </div>

      {incompleteProducts.length > 0 && <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950"><p className="font-semibold">{incompleteProducts.length} listing{incompleteProducts.length === 1 ? " needs" : "s need"} a quality check</p><p className="mt-1 text-amber-800">Add a product photo and a useful description so shoppers can make an informed choice.</p><ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1">{incompleteProducts.slice(0, 6).map((product) => <li key={product.id}><Link className="font-medium underline underline-offset-2" href={`/admin/products/${product.id}/edit`}>{product.name}</Link></li>)}</ul></div>}

      <AdminProductsManager products={products} />
    </main>
  );
}
