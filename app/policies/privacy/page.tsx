import PolicyPage from "@/components/policies/PolicyPage";
export default function PrivacyPolicyPage() {
  return <PolicyPage title="Privacy policy" introduction="This page explains what information PYNX uses to operate the store and fulfill your orders.">
    <section><h2 className="text-lg font-semibold text-slate-900">Information we collect</h2><p className="mt-2">When you place an order or create an account, we use the name, email, phone number, delivery address, account information, and order details you provide.</p></section>
    <section><h2 className="text-lg font-semibold text-slate-900">How we use it</h2><p className="mt-2">We use this information to process and deliver orders, provide account and order history features, answer support requests, and send transactional order updates. We do not use it to sell personal information.</p></section>
    <section><h2 className="text-lg font-semibold text-slate-900">Service providers and security</h2><p className="mt-2">PYNX uses hosting, database, authentication, image-storage, and email-delivery providers to run the store. Information is shared with them only as needed to provide those services. We use access controls and encrypted connections to help protect account and order data.</p></section>
    <section><h2 className="text-lg font-semibold text-slate-900">Retention and requests</h2><p className="mt-2">We retain account and order records as needed to operate the store and meet record-keeping obligations. To ask for access, correction, or deletion of account information, contact <a className="font-medium text-blue-700 underline" href="mailto:sannikpyne@gmail.com">sannikpyne@gmail.com</a>. Some order records may need to be retained for legitimate operational or legal reasons.</p></section>
  </PolicyPage>;
}
