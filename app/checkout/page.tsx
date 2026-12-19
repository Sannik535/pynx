"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { startNavigationProgress } from "@/components/layout/NavigationProgress";
import { type ChangeEvent, type FormEvent, useEffect, useState } from "react";
import { useCart } from "@/app/context/CartContext";

const formatINR = (amount: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 }).format(amount);
type DeliveryDetails = { name: string; email: string; phone: string; address: string; city: string; state: string; postalCode: string };
const emptyDelivery: DeliveryDetails = { name: "", email: "", phone: "", address: "", city: "", state: "", postalCode: "" };

export default function CheckoutPage() {
  const { cartItems, clearCart, isReady } = useCart();
  const router = useRouter();
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [delivery, setDelivery] = useState<DeliveryDetails>(emptyDelivery);
  const [profileChecked, setProfileChecked] = useState(false);
  useEffect(() => {
    let active = true;
    fetch("/api/customer-auth/me", { cache: "no-store", signal: AbortSignal.timeout(4000) })
      .then(async (response) => response.ok ? response.json() : null)
      .then((profile) => {
        if (active && profile) setDelivery({ name: profile.name ?? "", email: profile.email ?? "", phone: profile.phone ?? "", address: profile.address ?? "", city: profile.city ?? "", state: profile.state ?? "", postalCode: profile.postalCode ?? "" });
      })
      .catch(() => {})
      .finally(() => { if (active) setProfileChecked(true); });
    return () => { active = false; };
  }, []);
  const updateDelivery = (key: keyof DeliveryDetails) => (value: string) => setDelivery((current) => ({ ...current, [key]: value }));
  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shipping = subtotal >= 300 ? 0 : 50;
  const total = subtotal + shipping;

  async function submitOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!cartItems.length || submitting) return;
    setError("");
    setSubmitting(true);
    const form = new FormData(event.currentTarget);
    const payload = {
      name: form.get("name"), email: form.get("email"), phone: form.get("phone"),
      address: form.get("address"), city: form.get("city"), state: form.get("state"),
      postalCode: form.get("postalCode"),
      items: cartItems.map(({ id, quantity }) => ({ itemId: id, quantity })),
    };
    try {
      const response = await fetch("/api/checkout", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok) {
        setError(typeof result.detail === "string" ? result.detail : result.error ?? "We couldn't place your order.");
        return;
      }
      if (typeof result.publicToken !== "string") {
        setError("The server returned an invalid order confirmation.");
        return;
      }
      clearCart();
      startNavigationProgress();
      router.push("/order-confirmation/" + encodeURIComponent(result.publicToken));
    } catch {
      setError("We couldn't reach the checkout service. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (!isReady) return <main className="mx-auto min-h-[60vh] max-w-6xl px-4 py-10 sm:px-6 sm:py-16">Loading your cart…</main>;
  if (!cartItems.length) {
    return <main className="mx-auto flex min-h-[60vh] max-w-3xl flex-col items-start justify-center px-4 py-10 sm:px-6 sm:py-16">
      <h1 className="text-3xl font-bold">Your cart is empty</h1>
      <p className="mt-3 text-gray-600">Add something from the shop before checking out.</p>
      <Link className="mt-6 rounded-lg bg-black px-5 py-3 font-semibold text-white" href="/shop">Continue shopping</Link>
    </main>;
  }

  return (
    <main className="mx-auto min-h-screen max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <Link href="/cart" className="text-sm text-gray-600 hover:text-black">← Back to cart</Link>
      <h1 className="mt-4 text-3xl font-bold">Checkout</h1>
      <p className="mt-2 text-gray-600">Cash on delivery · Orders are saved to your account when signed in</p>
      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_380px]">
        <form onSubmit={submitOrder} className="space-y-6 rounded-2xl border border-gray-200 p-4 sm:p-6">
          <h2 className="text-xl font-semibold">Delivery details</h2>
          {!profileChecked ? <p role="status" className="text-sm text-gray-500">Loading saved details…</p> : delivery.address ? <p className="text-sm text-green-700">Your saved delivery details have been filled in.</p> : null}
          {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Full name" name="name" autoComplete="name" value={delivery.name} onChange={updateDelivery("name")} disabled={!profileChecked} />
            <Field label="Email" name="email" type="email" autoComplete="email" value={delivery.email} onChange={updateDelivery("email")} disabled={!profileChecked} />
            <Field label="Phone" name="phone" type="tel" autoComplete="tel" value={delivery.phone} onChange={updateDelivery("phone")} disabled={!profileChecked} />
            <Field label="Postal code" name="postalCode" autoComplete="postal-code" value={delivery.postalCode} onChange={updateDelivery("postalCode")} disabled={!profileChecked} />
          </div>
          <Field label="Address" name="address" autoComplete="street-address" value={delivery.address} onChange={updateDelivery("address")} disabled={!profileChecked} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="City" name="city" autoComplete="address-level2" value={delivery.city} onChange={updateDelivery("city")} disabled={!profileChecked} />
            <Field label="State" name="state" autoComplete="address-level1" value={delivery.state} onChange={updateDelivery("state")} disabled={!profileChecked} />
          </div>
          <div className="rounded-xl bg-gray-50 p-4">
            <p className="font-medium">Payment</p>
            <p className="mt-1 text-sm text-gray-600">Cash on delivery. Pay when your order arrives.</p>
          </div>
          <button disabled={submitting || !profileChecked} className="w-full rounded-lg bg-black px-5 py-3 font-semibold text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-60">
            {submitting ? "Placing order…" : "Place order · " + formatINR(total)}
          </button>
        </form>
        <aside className="h-fit rounded-2xl bg-gray-50 p-4 sm:p-6 lg:sticky lg:top-6">
          <h2 className="text-xl font-semibold">Your order</h2>
          <div className="mt-5 space-y-4">
            {cartItems.map((item) => <div key={item.id} className="flex justify-between gap-4 text-sm">
              <span className="text-gray-700">{item.name} × {item.quantity}</span>
              <span className="shrink-0 font-medium">{formatINR(item.price * item.quantity)}</span>
            </div>)}
          </div>
          <div className="mt-6 space-y-3 border-t border-gray-200 pt-4 text-sm">
            <div className="flex justify-between"><span>Subtotal</span><span>{formatINR(subtotal)}</span></div>
            <div className="flex justify-between"><span>Shipping</span><span>{shipping ? formatINR(shipping) : "Free"}</span></div>
            <div className="flex justify-between pt-2 text-base font-bold"><span>Total</span><span>{formatINR(total)}</span></div>
          </div>
          <p className="mt-4 text-xs text-gray-500">Final price and stock are checked by the store before the order is accepted.</p>
        </aside>
      </div>
    </main>
  );
}

function Field({ label, name, type = "text", autoComplete, value, onChange, disabled }: { label: string; name: string; type?: string; autoComplete?: string; value: string; onChange: (value: string) => void; disabled?: boolean }) {
  return <label className="block text-sm font-medium text-gray-700">
    {label}
    <input required name={name} type={type} autoComplete={autoComplete} value={value} onChange={(event: ChangeEvent<HTMLInputElement>) => onChange(event.target.value)} disabled={disabled} className="mt-1.5 w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-gray-900 outline-none transition focus:border-black disabled:bg-gray-100" />
  </label>;
}
