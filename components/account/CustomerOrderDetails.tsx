import Link from "next/link";
import CancelOrderButton from "@/components/account/CancelOrderButton";

type Item = { productName: string; sku: string; color: string | null; size: string | null; quantity: number; unitPrice: number | string; lineTotal: number | string };
type Order = { id: string; orderNumber: string; status: string; paymentMethod: string; paymentStatus: string; subtotal: number | string; shipping: number | string; total: number | string; createdAt: string; customerName: string; email: string; phone: string; address: string; city: string; state: string; postalCode: string; country: string; items: Item[] };
const inr = (value: number | string) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(Number(value));
const steps = ["PLACED", "PROCESSING", "SHIPPED", "DELIVERED"];
const labels: Record<string, string> = { PLACED: "Order placed", PROCESSING: "Being prepared", SHIPPED: "Shipped", DELIVERED: "Delivered", CANCELLED: "Cancelled" };

export default function CustomerOrderDetails({ order }: { order: Order }) {
  const position = steps.indexOf(order.status);
  return <main className="mx-auto min-h-[70vh] max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
    <Link href="/account" className="text-sm text-slate-600 hover:text-blue-700">← Back to account</Link>
    <div className="mt-5 flex flex-wrap items-start justify-between gap-4">
      <div><p className="text-sm text-slate-500">Order details</p><h1 className="mt-1 text-2xl font-bold sm:text-3xl">{order.orderNumber}</h1><p className="mt-2 text-sm text-slate-600">Placed {new Date(order.createdAt).toLocaleDateString("en-IN", { dateStyle: "long" })}</p></div>
      <span className="rounded-full bg-slate-100 px-3 py-1.5 text-sm font-semibold text-slate-700">{labels[order.status] ?? order.status}</span>
    </div>
    {order.status === "PLACED" && <CancelOrderButton orderId={order.id} />}
    <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"><h2 className="text-lg font-semibold">Delivery status</h2>{order.status === "CANCELLED" ? <p className="mt-4 rounded-lg bg-rose-50 p-4 font-medium text-rose-800">This order was cancelled.</p> : <ol className="mt-6 grid gap-4 sm:grid-cols-4">{steps.map((step, index) => { const complete = position >= index; return <li key={step} className="flex items-start gap-3 sm:block"><span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold sm:mb-3 ${complete ? "bg-blue-700 text-white" : "bg-slate-100 text-slate-500"}`}>{complete ? "✓" : index + 1}</span><span className={`pt-1 text-sm sm:pt-0 ${complete ? "font-semibold text-slate-900" : "text-slate-500"}`}>{labels[step]}</span></li>; })}</ol>}</section>
    <div className="mt-6 grid gap-6 md:grid-cols-[1fr_300px]">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"><h2 className="text-lg font-semibold">Items</h2><ul className="mt-4 divide-y divide-slate-100">{order.items.map((item, index) => <li key={`${item.sku}-${index}`} className="flex justify-between gap-4 py-4"><div><p className="font-medium">{item.productName}</p><p className="mt-1 text-sm text-slate-500">SKU {item.sku}{item.color ? ` · ${item.color}` : ""}{item.size ? ` · ${item.size}` : ""} · Qty {item.quantity}</p></div><p className="shrink-0 font-medium">{inr(item.lineTotal)}</p></li>)}</ul><div className="space-y-2 border-t border-slate-200 pt-4 text-sm"><p className="flex justify-between"><span>Subtotal</span><span>{inr(order.subtotal)}</span></p><p className="flex justify-between"><span>Shipping</span><span>{Number(order.shipping) === 0 ? "Free" : inr(order.shipping)}</span></p><p className="flex justify-between pt-2 text-base font-bold"><span>Total</span><span>{inr(order.total)}</span></p></div></section>
      <aside className="h-fit space-y-6"><section className="rounded-2xl bg-slate-50 p-5"><h2 className="font-semibold">Delivery address</h2><p className="mt-3 text-sm leading-6 text-slate-700">{order.customerName}<br />{order.address}<br />{order.city}, {order.state} {order.postalCode}<br />{order.country}<br />{order.phone}<br />{order.email}</p></section><section className="rounded-2xl bg-slate-50 p-5"><h2 className="font-semibold">Payment</h2><p className="mt-2 text-sm text-slate-700">Cash on delivery · {order.paymentStatus.toLowerCase()}</p></section></aside>
    </div>
  </main>;
}
