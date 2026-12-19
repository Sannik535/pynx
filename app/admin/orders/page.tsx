import AdminOrdersTable, { type AdminOrder } from "@/components/admin/AdminOrdersTable";
import { adminApi } from "@/lib/admin-api";

export default async function AdminOrdersPage() {
  let orders: AdminOrder[] = [];
  let error = "";
  try { orders = await adminApi<AdminOrder[]>("/api/admin/orders"); }
  catch (reason) { error = reason instanceof Error ? reason.message : "Unable to load orders."; }

  return <main className="px-4 py-5 sm:px-6 sm:py-7 lg:px-8 lg:py-8">
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div><h1 className="text-2xl font-semibold text-gray-900">Orders</h1><p className="mt-1 text-sm text-gray-500">Manage customer orders and delivery status.</p></div>
      <span className="rounded-full bg-gray-100 px-3 py-1 text-sm text-gray-700">{orders.length} orders</span>
    </div>
    {error ? <p role="alert" className="mt-6 rounded-lg bg-red-50 p-4 text-sm text-red-700">{error}</p> : <AdminOrdersTable initialOrders={orders} />}
  </main>;
}
