// app/admin/products/[id]/edit/page.tsx
import { adminApi } from "@/lib/admin-api";
import type { ProductWithRelations } from "@/types/product";
import Link from "next/link";
import { notFound } from "next/navigation";
import { updateProduct } from "@/lib/actions/update-product";
import ProductImageUpload from "@/components/admin/ProductImageUpload";

function formatIndiaDate(value: Date | null) {
  return value ? new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).format(value) : "";
}

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const [product, categories] = await Promise.all([
    adminApi<ProductWithRelations>(`/api/admin/products/${encodeURIComponent(id)}`),
    adminApi<Array<{ id: string; name: string }>>("/api/admin/categories"),
  ]);

  if (!product) {
    notFound();
  }

  const currentImage = product.images[0];

  return (
    <main className="mx-auto max-w-2xl px-4 py-7 sm:px-6 sm:py-10">
      <h1 className="text-2xl font-semibold">Edit Product</h1>
      <p className="mt-1 text-sm text-gray-500">
        Updating <code>{product.name}</code> in your store catalog. Changes appear on{" "}
        <code>/products</code> immediately after saving.
      </p>

      <form action={updateProduct} className="mt-8 space-y-5">
        <input type="hidden" name="id" value={product.id} />

        <div>
          <label className="block text-sm font-medium text-gray-700">
            Name *
          </label>
          <input
            name="name"
            required
            defaultValue={product.name}
            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">
            Description
          </label>
          <textarea
            name="description"
            rows={3}
            defaultValue={product.description ?? ""}
            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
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
              defaultValue={product.price}
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Brand
            </label>
            <input
              name="brand"
              defaultValue={product.brand ?? ""}
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-gray-700">Deal price (₹, optional)</label>
            <input name="dealPrice" type="number" step="0.01" min="0" defaultValue={product.dealPrice ?? ""} className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black" placeholder="Discounted price" />
            <p className="mt-1 text-xs text-gray-500">Must be below the regular price. Used during the deal dates.</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Compare-at price (₹, optional)</label>
            <input name="compareAtPrice" type="number" step="0.01" min="0" defaultValue={product.compareAtPrice ?? ""} className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black" placeholder="Reference price before discount" />
            <p className="mt-1 text-xs text-gray-500">For always-on markdowns. Scheduled deals use the deal price.</p>
          </div>
        </div>

        <div className="grid gap-4 rounded-xl border border-blue-100 bg-blue-50/60 p-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-gray-700">Deal starts (India time)</label>
            <input name="dealStartsOn" type="date" defaultValue={formatIndiaDate(product.dealStartsAt)} className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-black" />
            <p className="mt-1 text-xs text-gray-500">Leave blank to start immediately.</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Deal ends (inclusive, India time)</label>
            <input name="dealEndsOn" type="date" defaultValue={formatIndiaDate(product.dealEndsAt)} className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-black" />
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
              defaultValue={product.sku}
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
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
              defaultValue={product.stock}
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
              defaultValue={product.rating ?? ""}
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Category *
            </label>
            <select
              name="category"
              required
              defaultValue={product.category.name}
              className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-black"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <ProductImageUpload initialImages={product.images} />

        <div>
          <label className="block text-sm font-medium text-gray-700">
            Image Alt Text
          </label>
          <input
            name="imageAlt"
            defaultValue={currentImage?.alt ?? ""}
            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
          />
        </div>

        <div className="flex gap-3">
          <button
            type="submit"
            className="flex-1 rounded-lg bg-black py-2.5 text-sm font-medium text-white hover:bg-gray-800"
          >
            Save Changes
          </button>
          <Link
            href="/admin/products"
            className="flex items-center justify-center rounded-lg border border-gray-300 px-5 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </Link>
        </div>
      </form>
    </main>
  );
}
