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
    <main className="mx-auto max-w-2xl px-4 py-7 sm:px-6 sm:py-10">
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

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-gray-700">Deal price (₹, optional)</label>
            <input name="dealPrice" type="number" step="0.01" min="0"  className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black" placeholder="Discounted price" />
            <p className="mt-1 text-xs text-gray-500">Must be below the regular price. Used during the deal dates.</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Compare-at price (₹, optional)</label>
            <input name="compareAtPrice" type="number" step="0.01" min="0"  className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black" placeholder="Reference price before discount" />
            <p className="mt-1 text-xs text-gray-500">For always-on markdowns. Scheduled deals use the deal price.</p>
          </div>
        </div>

        <div className="grid gap-4 rounded-xl border border-blue-100 bg-blue-50/60 p-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-gray-700">Deal starts (India time)</label>
            <input name="dealStartsOn" type="date"  className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-black" />
            <p className="mt-1 text-xs text-gray-500">Leave blank to start immediately.</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Deal ends (inclusive, India time)</label>
            <input name="dealEndsOn" type="date"  className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-black" />
            <p className="mt-1 text-xs text-gray-500">Leave blank for no end date.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
