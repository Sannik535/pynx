// app/admin/page.tsx
import { adminApi } from "@/lib/admin-api";
import Link from "next/link";
import { Package, Layers, Boxes, AlertTriangle } from "lucide-react";

export default async function AdminOverviewPage() {
  const summary = await adminApi<{ productCount: number; categoryCount: number; totalUnits: number; inventoryValue: number; lowStockCount: number; outOfStockCount: number }>("/api/admin/summary");
  const { productCount, categoryCount, totalUnits, inventoryValue, lowStockCount, outOfStockCount } = summary;

  const stats = [
    { label: "Products", value: productCount.toLocaleString(), icon: Package },
    { label: "Categories", value: categoryCount.toLocaleString(), icon: Layers },
    { label: "Units in stock", value: totalUnits.toLocaleString(), icon: Boxes },
    {
      label: "Low stock (< 5)",
      value: lowStockCount.toLocaleString(),
      icon: AlertTriangle,
    },
  ];

  return (
    <main className="px-4 py-5 sm:px-6 sm:py-7 lg:px-8 lg:py-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-semibold text-gray-900">
          Dashboard Overview
        </h1>
        <Link
          href="/admin/products/new"
          className="inline-flex w-full justify-center rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800 sm:w-auto"
        >
          Add Product
        </Link>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map(({ label, value, icon: Icon }) => (
          <div
            key={label}
            className="rounded-xl border border-gray-200 bg-white p-5"
          >
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-medium tracking-wide text-gray-500">
                {label}
              </span>
              <Icon size={16} className="text-gray-400" strokeWidth={1.75} />
            </div>
            <p className="mt-3 text-2xl font-semibold text-gray-900">
              {value}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-6 rounded-xl border border-gray-200 bg-white p-5">
        <p className="text-sm font-medium text-gray-500">
          Estimated inventory value
        </p>
        <p className="mt-2 text-3xl font-semibold text-gray-900">
          ₹{inventoryValue.toLocaleString("en-IN")}
        </p>
        <p className="mt-1 text-xs text-gray-400">
          Sum of price × stock across all products.
        </p>
        {outOfStockCount > 0 && (
          <p className="mt-3 text-xs text-amber-600">
            {outOfStockCount} product{outOfStockCount > 1 ? "s are" : " is"}{" "}
            currently out of stock.
          </p>
        )}
      </div>

      <div className="mt-6 rounded-xl border border-dashed border-gray-300 bg-white p-6">
        <h2 className="text-sm font-semibold text-gray-900">
          Store activity
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          Review your customer accounts and sales performance.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link href="/admin/customers" className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">View customers</Link>
          <Link href="/admin/analytics" className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">View analytics</Link>
        </div>
      </div>
    </main>
  );
}
