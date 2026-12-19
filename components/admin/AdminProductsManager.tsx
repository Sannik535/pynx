"use client";

import Image from "next/image";
import Link from "next/link";
import { Search, X } from "lucide-react";
import { useMemo, useState } from "react";
import { deleteProduct } from "@/lib/actions/delete-product";
import type { ProductWithRelations } from "@/types/product";

export default function AdminProductsManager({ products }: { products: ProductWithRelations[] }) {
  const [query, setQuery] = useState("");
  const normalizedQuery = query.trim().toLocaleLowerCase();
  const filteredProducts = useMemo(() => {
    if (!normalizedQuery) return products;
    return products.filter((product) => {
      const searchable = [product.name, product.sku, product.brand ?? "", product.category.name, product.category.slug, ...product.variants.map((variant) => variant.sku)].join(" ").toLocaleLowerCase();
      return searchable.includes(normalizedQuery);
    });
  }, [normalizedQuery, products]);

  return (
    <>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <label className="relative block w-full sm:max-w-md">
          <span className="sr-only">Search products</span>
          <Search aria-hidden="true" size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search name, SKU, brand, or category" className="min-h-11 w-full rounded-lg border border-gray-300 bg-white py-2 pl-10 pr-10 text-sm text-gray-900 outline-none placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
          {query && <button type="button" onClick={() => setQuery("")} aria-label="Clear product search" className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-gray-500 hover:bg-gray-100"><X size={16} /></button>}
        </label>
        <p aria-live="polite" className="text-sm text-gray-500">{normalizedQuery ? `${filteredProducts.length} of ${products.length} products` : `${products.length} products`}</p>
      </div>

      <div className="mt-4 overflow-x-auto rounded-xl border border-gray-200 bg-white">
        {filteredProducts.length === 0 ? (
          <div className="p-8 text-center sm:p-10">
            <p className="text-sm font-medium text-gray-700">{products.length ? "No matching products" : "No products yet"}</p>
            <p className="mt-1 text-sm text-gray-500">{products.length ? "Try another name, SKU, brand, or category." : "Add your first product to get started."}</p>
            {query && <button type="button" onClick={() => setQuery("")} className="mt-4 text-sm font-semibold text-blue-700 hover:underline">Clear search</button>}
          </div>
        ) : (
          <table className="w-full min-w-[760px] text-sm">
            <thead><tr className="border-b border-gray-100 text-left text-xs font-medium tracking-wide text-gray-500"><th className="px-5 py-3">Product</th><th className="px-5 py-3">Category</th><th className="px-5 py-3">Price</th><th className="px-5 py-3">Stock</th><th className="px-5 py-3">SKU</th><th className="px-5 py-3"></th></tr></thead>
            <tbody>
              {filteredProducts.map((product) => (
                <tr key={product.id} className="border-b border-gray-50 last:border-0">
                  <td className="flex items-center gap-3 px-5 py-3">
                    <div className="relative h-10 w-10 flex-shrink-0 overflow-hidden rounded-lg bg-gray-100">{product.images[0]?.url && <Image src={product.images[0].url} alt={product.images[0].alt ?? product.name} fill sizes="40px" className="object-contain p-1" />}</div>
                    <span className="font-medium text-gray-900">{product.name}</span>
                  </td>
                  <td className="px-5 py-3 text-gray-500">{product.category.name}</td>
                  <td className="px-5 py-3 text-gray-900">₹{product.price.toLocaleString("en-IN")}{product.compareAtPrice !== null && product.compareAtPrice > product.price && <span className="ml-2 text-xs text-gray-500 line-through">₹{product.compareAtPrice.toLocaleString("en-IN")}</span>}</td>
                  <td className="px-5 py-3"><span className={product.stock === 0 ? "text-red-600" : product.stock < 5 ? "text-amber-600" : "text-gray-900"}>{product.stock}</span></td>
                  <td className="px-5 py-3 text-gray-400">{product.sku}</td>
                  <td className="px-5 py-3 text-right"><div className="flex items-center justify-end gap-4"><Link href={`/admin/products/${product.id}/edit`} className="text-xs font-medium text-gray-500 hover:text-gray-900">Edit</Link><form action={deleteProduct}><input type="hidden" name="id" value={product.id} /><button type="submit" className="text-xs font-medium text-gray-500 hover:text-red-600">Delete</button></form></div></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
