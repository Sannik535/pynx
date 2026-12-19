import PolicyPage from "@/components/policies/PolicyPage";
export default function ShippingPolicyPage() {
  return <PolicyPage title="Shipping policy" introduction="Shipping costs and order handling for PYNX orders placed in India.">
    <section><h2 className="text-lg font-semibold text-slate-900">Shipping charges</h2><p className="mt-2">Shipping is ₹50 for orders below ₹300. Orders of ₹300 or more ship free. The threshold is calculated from the product subtotal before shipping.</p></section>
    <section><h2 className="text-lg font-semibold text-slate-900">Delivery area and timing</h2><p className="mt-2">Orders are currently set up for delivery within India. Delivery timing depends on the destination and product availability; we will contact you if an order needs attention.</p></section>
    <section><h2 className="text-lg font-semibold text-slate-900">Order updates</h2><p className="mt-2">We send order and status updates to the email address provided at checkout when email notifications are configured. You can also check an order from its confirmation page or your customer account.</p></section>
    <section><h2 className="text-lg font-semibold text-slate-900">Cash on delivery</h2><p className="mt-2">All orders are cash on delivery. Please provide a reachable phone number and accurate delivery address so the order can be delivered.</p></section>
  </PolicyPage>;
}
