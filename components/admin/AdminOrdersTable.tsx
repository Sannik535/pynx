"use client";

import { useState } from "react";

type OrderItem = { productName: string; sku: string; color: string | null; size: string | null; unitPrice: number | string; quantity: number; lineTotal: number | string };
export type AdminOrder = {
  id: string; orderNumber: string; customerName: string; email: string; phone: string;
  address: string; city: string; state: string; postalCode: string; status: string;
  paymentMethod: string; paymentStatus: string; subtotal: number | string; shipping: number | string;
  total: number | string; createdAt: string; items: OrderItem[];
};
const statusTransitions: Record<string, string[]> = {
  PLACED: ["PROCESSING", "CANCELLED"],
  PROCESSING: ["SHIPPED", "CANCELLED"],
  SHIPPED: ["DELIVERED"],
  DELIVERED: [],
  CANCELLED: [],
};
const formatINR = (amount: number | string) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 }).format(Number(amount));

export default function AdminOrdersTable({ initialOrders }: { initialOrders: AdminOrder[] }) {
  const [orders, setOrders] = useState(initialOrders);
  const [saving, setSaving] = useState("");
  const [error, setError] = useState("");

  async function changeStatus(orderId: string, status: string) {
    setSaving(orderId);
    setError("");
    try {
      const response = await fetch("/api/admin/orders/" + encodeURIComponent(orderId) + "/status", {
        method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? result.detail ?? "Unable to update order.");
      setOrders((current) => current.map((order) => order.id === orderId ? { ...order, status: result.status } : order));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to update order.");
    } finally { setSaving(""); }
  }

  if (!orders.length) return <div className="mt-6 rounded-xl border border-dashed border-gray-300 bg-white p-10 text-center">
    <p className="text-sm font-medium text-gray-700">No orders yet</p>
    <p className="mt-1 text-sm text-gray-500">Customer orders will appear here after checkout.</p>
  </div>;

  return <div className="mt-6 space-y-4">
    {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    {orders.map((order) => <article key={order.id} className="rounded-xl border border-gray-200 bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div><h2 className="font-semibold text-gray-900">{order.orderNumber}</h2><p className="mt-1 text-sm text-gray-500">{new Date(order.createdAt).toLocaleString("en-IN")}</p></div>
        <div className="flex items-center gap-3">
          <span className="text-sm font-semibold">{formatINR(order.total)}</span>
          <select aria-label={"Status for " + order.orderNumber} value={order.status} disabled={saving === order.id || statusTransitions[order.status]?.length === 0} onChange={(event) => changeStatus(order.id, event.target.value)} className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm">
            {[order.status, ...(statusTransitions[order.status] ?? [])].map((status) => <option key={status} value={status}>{status}</option>)}
          </select>
        </div>
      </div>
      <div className="mt-4 grid gap-4 border-t border-gray-100 pt-4 md:grid-cols-2">
        <div><p className="font-medium text-gray-900">{order.customerName}</p><p className="text-sm text-gray-600">{order.email} · {order.phone}</p><p className="mt-1 text-sm text-gray-600">{order.address}, {order.city}, {order.state} {order.postalCode}</p></div>
        <div className="space-y-1 text-sm">
          {order.items.map((item, index) => <p key={item.sku + "-" + index} className="flex justify-between gap-4"><span>{item.productName} × {item.quantity}</span><span>{formatINR(item.lineTotal)}</span></p>)}
          <p className="flex justify-between border-t border-gray-100 pt-2 text-gray-600"><span>Payment: {order.paymentMethod} ({order.paymentStatus})</span><span>Shipping: {order.shipping ? formatINR(order.shipping) : "Free"}</span></p>
        </div>
      </div>
    </article>)}
  </div>;
}
