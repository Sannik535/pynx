import PolicyPage from "@/components/policies/PolicyPage";
export default function TermsPage() {
  return <PolicyPage title="Terms of service" introduction="These terms apply when you browse PYNX or place an order through the store.">
    <section><h2 className="text-lg font-semibold text-slate-900">Orders and availability</h2><p className="mt-2">Product descriptions, images, prices, and availability are shown as accurately as we can. An order is subject to product availability and confirmation by PYNX. If an item or price needs correction, we will contact you before proceeding.</p></section>
    <section><h2 className="text-lg font-semibold text-slate-900">Prices and payment</h2><p className="mt-2">Prices are displayed in Indian rupees. PYNX currently accepts cash on delivery only. Shipping is ₹50 for orders below ₹300 and free for orders of ₹300 or more.</p></section>
    <section><h2 className="text-lg font-semibold text-slate-900">Customer details</h2><p className="mt-2">You are responsible for providing accurate contact and delivery information and for being available to receive the order. You can cancel a placed order from your account while it is still in the PLACED state. Once processing has started, contact customer care; no cancellation fee is charged.</p></section>
    <section><h2 className="text-lg font-semibold text-slate-900">Product warranty</h2><p className="mt-2">Warranty coverage varies by product. Check the relevant product listing or contact PYNX before ordering if you need clarification.</p></section>
  </PolicyPage>;
}
