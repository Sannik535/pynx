// app/admin/products/new/page.tsx
import { adminApi } from "@/lib/admin-api";
import Link from "next/link";
import { createProduct } from "@/lib/actions/create-product";
import ProductImageUpload from "@/components/admin/ProductImageUpload";

export default async function NewProductPage({
  searchParams,
}: {
  searchParams: Promise<{ success?: string }>;
}) {
  const params = await searchParams;
  const showSuccess = params?.success === "1";
  const categories = await adminApi<Array<{ id: string; name: string }>>("/api/admin/categories");

  return (
    <main className="mx-auto max-w-2xl px-6 py-10">
      <h1 className="text-2xl font-semibold">Add New Product</h1>
      <p className="mt-1 text-sm text-gray-500">
        This saves to your store catalog and will appear on{" "}
        <code>/products</code> immediately after saving.
      </p>

      {showSuccess && (
        <div className="mt-4 rounded-lg bg-green-50 px-4 py-3 text-sm text-green-700">
          Product added successfully. Add another below.
        </div>
      )}

      <form action={createProduct} className="mt-8 space-y-5">
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Name *
          </label>
          <input
            name="name"
            required
            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
            placeholder="Sony WH-1000XM6"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">
            Description
          </label>
          <textarea
            name="description"
            rows={3}
            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
            placeholder="Premium wireless noise-cancelling headphones."
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Price (₹) *
            </label>
            <input
              name="price"
              type="number"
              step="0.01"
              min="0"
              required
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
              placeholder="39999"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Brand
            </label>
            <input
              name="brand"
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
              placeholder="Sony"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">
            Compare-at price (₹, optional)
          </label>
          <input
            name="compareAtPrice"
            type="number"
            step="0.01"
            min="0"
            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
            placeholder="Regular price before discount"
          />
          <p className="mt-1 text-xs text-gray-500">Set this higher than the selling price to feature the product in Deals.</p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">
              SKU *
            </label>
            <input
              name="sku"
              required
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
              placeholder="SONY-XM6-001"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Stock
            </label>
            <input
              name="stock"
              type="number"
              min="0"
              step="1"
              defaultValue={0}
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Rating (0–5)
            </label>
            <input
              name="rating"
              type="number"
              step="0.1"
              min={0}
              max={5}
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
              placeholder="4.7"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Category *
            </label>
            {categories.length === 0 ? (
              <p className="mt-1 text-xs text-amber-600">
                No categories yet.{" "}
                <Link href="/admin/categories" className="underline">
                  Add one first
                </Link>
                .
              </p>
            ) : (
              <select
                name="category"
                required
                defaultValue=""
                className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-black"
              >
                <option value="" disabled>
                  Select a category
                </option>
                {categories.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>

        <ProductImageUpload />

        <div>
          <label className="block text-sm font-medium text-gray-700">
            Image Alt Text
          </label>
          <input
            name="imageAlt"
            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
            placeholder="Sony WH-1000XM6"
          />
        </div>

        <button
          type="submit"
          className="w-full rounded-lg bg-black py-2.5 text-sm font-medium text-white hover:bg-gray-800"
        >
          Add Product
        </button>
      </form>
    </main>
  );
}
