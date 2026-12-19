"use client";

import Link from "next/link";
import { useCart } from "@/app/context/CartContext";

const formatINR = (amount: number) => new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
}).format(amount);

export default function Cart() {
  const { cartItems, updateQuantity, removeFromCart, cartCount, isReady } = useCart();
  if (!isReady) return <div className="mx-auto min-h-[60vh] max-w-7xl px-4 py-10 sm:px-6 sm:py-16">Loading your cart…</div>;

  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const freeShippingThreshold = 300;
  const amountToFreeShipping = Math.max(0, freeShippingThreshold - subtotal);
  const shipping = subtotal >= freeShippingThreshold ? 0 : 50;
  const total = subtotal + shipping;

  if (cartItems.length === 0) {
    return <div className="flex min-h-[60vh] flex-col items-center justify-center bg-white px-6">
      <h1 className="mb-4 text-4xl font-bold">PYNX</h1>
      <div className="mb-8 text-gray-300" aria-hidden="true"><svg className="h-24 w-24" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg></div>
      <h2 className="mb-3 text-3xl font-bold">Your cart is empty</h2>
      <p className="mb-8 max-w-md text-center text-gray-600">Looks like you haven&apos;t added anything to your cart yet. Discover the latest in tech and electronics.</p>
      <Link href="/shop" className="rounded-lg bg-black px-8 py-3 font-semibold text-white transition hover:bg-gray-800">Continue shopping →</Link>
    </div>;
  }

  return <div className="min-h-screen bg-white">
    <div className="border-b border-gray-200"><div className="mx-auto max-w-7xl px-4 py-5 sm:px-8 sm:py-6 lg:px-12">
      <h1 className="mb-2 text-3xl font-bold sm:text-4xl">PYNX</h1><h2 className="mb-2 text-2xl font-bold sm:text-3xl">Shopping Cart</h2>
      <p className="text-gray-600">{cartCount} items in your cart.</p>
    </div></div>
    <div className="mx-auto max-w-7xl px-4 py-7 sm:px-8 sm:py-12 lg:px-12">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="mb-8">
            <p className="mb-2 text-sm font-semibold text-gray-800">{amountToFreeShipping > 0 ? "You're " + formatINR(amountToFreeShipping) + " away from free shipping" : "Your order qualifies for free shipping"}</p>
            <div className="h-2 w-full overflow-hidden rounded-full bg-gray-200"><div className="h-full bg-black transition-all duration-300" style={{ width: Math.min(100, (subtotal / freeShippingThreshold) * 100) + "%" }} /></div>
          </div>
          <div className="mb-8 space-y-6">
            <div className="hidden grid-cols-12 gap-4 border-b border-gray-200 pb-4 sm:grid"><div className="col-span-6 text-sm font-semibold text-gray-800">PRODUCT</div><div className="col-span-3 text-sm font-semibold text-gray-800">QUANTITY</div><div className="col-span-3 text-right text-sm font-semibold text-gray-800">PRICE</div></div>
            {cartItems.map((item) => <div key={item.id} className="grid grid-cols-12 gap-x-3 gap-y-4 rounded-xl border-b border-gray-200 pb-5 sm:gap-4 sm:rounded-none">
              <div className="col-span-12 flex gap-3 sm:col-span-6 sm:gap-4">
                <div className="h-20 w-20 flex-shrink-0 rounded-lg bg-gray-200"><div className="h-full w-full rounded-lg bg-cover bg-center" style={{ backgroundImage: item.image ? "url(" + item.image + ")" : "linear-gradient(135deg, #e0e7ff 0%, #f3e8ff 100%)" }} /></div>
                <div className="flex-1"><h3 className="font-semibold text-gray-900">{item.name}</h3>{item.color && <p className="text-sm text-gray-600">Color: {item.color}</p>}{item.size && <p className="text-sm text-gray-600">Size: {item.size}</p>}<button type="button" onClick={() => removeFromCart(item.id)} className="mt-2 text-sm text-gray-600 transition hover:text-red-600">Remove</button></div>
              </div>
              <div className="col-span-6 flex items-center sm:col-span-3"><div className="flex items-center rounded-lg border border-gray-300"><button type="button" aria-label="Decrease quantity" onClick={() => updateQuantity(item.id, item.quantity - 1)} className="px-3 py-1 text-gray-600 hover:text-black">−</button><span className="border-x border-gray-300 px-4 py-1">{item.quantity}</span><button type="button" aria-label="Increase quantity" onClick={() => updateQuantity(item.id, item.quantity + 1)} className="px-3 py-1 text-gray-600 hover:text-black">+</button></div></div>
              <div className="col-span-6 flex items-center justify-between sm:col-span-3"><span className="font-semibold text-gray-900">{formatINR(item.price * item.quantity)}</span><button type="button" aria-label={"Remove " + item.name} onClick={() => removeFromCart(item.id)} className="text-gray-400 transition hover:text-red-600">×</button></div>
            </div>)}
          </div>
        </div>
        <aside className="lg:col-span-1"><div className="rounded-lg bg-gray-50 p-4 sm:p-6 lg:sticky lg:top-6">
          <h3 className="mb-6 text-2xl font-bold">Order Summary</h3>
          <div className="mb-6 space-y-4 border-b border-gray-200 pb-6">
            <div className="flex justify-between"><span className="text-gray-600">Subtotal ({cartCount} items)</span><span className="font-semibold">{formatINR(subtotal)}</span></div>
            <div className="flex justify-between"><span className="text-gray-600">Shipping</span><span className="font-semibold">{shipping === 0 ? "Free" : formatINR(shipping)}</span></div>
            <div className="flex justify-between"><span className="text-gray-600">Estimated tax</span><span className="font-semibold">{formatINR(0)}</span></div>
          </div>
          <div className="mb-6 flex justify-between"><span className="text-lg font-bold">Estimated total</span><span className="text-lg font-bold">{formatINR(total)}</span></div>
          <Link href="/checkout" className="mb-3 block w-full rounded-lg bg-black py-3 text-center font-semibold text-white transition hover:bg-gray-800">Proceed to Checkout →</Link>
          <p className="text-center text-sm text-gray-600">Cash on delivery available</p>
        </div></aside>
      </div>
    </div>
  </div>;
}
