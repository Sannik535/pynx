"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

type Order = {
  orderNumber: string;
  status: string;
  paymentMethod: string;
  subtotal: number;
  shipping: number;
  total: number;
  items: Array<{ productName: string; quantity: number; unitPrice: number; lineTotal: number }>;
};
const formatINR = (amount: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 }).format(amount);

export default function OrderConfirmationPage() {
  const { token } = useParams<{ token: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/orders/" + encodeURIComponent(token), { cache: "no-store" })
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok) throw new Error(result.detail ?? result.error ?? "Order not found.");
        if (active) setOrder(result);
      })
      .catch((reason: unknown) => {
        if (active) setError(reason instanceof Error ? reason.message : "Unable to load this order.");
      });
    return () => { active = false; };
  }, [token]);

  if (error) return <main className="mx-auto min-h-[60vh] max-w-3xl px-4 py-10 sm:px-6 sm:py-16">
    <h1 className="text-2xl font-bold">We couldn’t load the order</h1><p className="mt-3 text-gray-600">{error}</p>
    <Link href="/shop" className="mt-6 inline-block underline">Return to shop</Link>
  </main>;
  if (!order) return <main className="mx-auto min-h-[60vh] max-w-3xl px-4 py-10 sm:px-6 sm:py-16">Loading order confirmation…</main>;

  return <main className="mx-auto min-h-[60vh] max-w-3xl px-4 py-10 sm:px-6 sm:py-16">
    <p className="font-semibold text-green-700">Order placed</p>
    <h1 className="mt-2 text-3xl font-bold">Thank you for your order</h1>
    <p className="mt-3 text-gray-600">Order number: <span className="font-semibold text-gray-900">{order.orderNumber}</span></p>
    <section className="mt-8 rounded-2xl border border-gray-200 p-6">
      <div className="space-y-4">
        {order.items.map((item, index) => <div key={item.productName + "-" + index} className="flex justify-between gap-4">
          <span>{item.productName} × {item.quantity}</span><span>{formatINR(item.lineTotal)}</span>
        </div>)}
      </div>
      <div className="mt-6 space-y-3 border-t border-gray-200 pt-4">
        <div className="flex justify-between"><span>Subtotal</span><span>{formatINR(order.subtotal)}</span></div>
        <div className="flex justify-between"><span>Shipping</span><span>{order.shipping ? formatINR(order.shipping) : "Free"}</span></div>
        <div className="flex justify-between text-lg font-bold"><span>Total</span><span>{formatINR(order.total)}</span></div>
      </div>
      <p className="mt-5 text-sm text-gray-600">Payment: Cash on delivery · Status: {order.status.toLowerCase()}</p>
    </section>
    <Link href="/shop" className="mt-8 inline-block rounded-lg bg-black px-5 py-3 font-semibold text-white">Continue shopping</Link>
  </main>;
}