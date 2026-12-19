import Link from "next/link";

const linkClass = "text-sm text-slate-600 transition-colors hover:text-blue-700";
const headingClass = "text-xs font-semibold uppercase tracking-[0.14em] text-slate-900";

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white text-slate-900">
      <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-14 lg:px-10">
        <div className="grid grid-cols-2 items-start gap-x-8 gap-y-10 sm:grid-cols-3 sm:gap-x-10 lg:grid-cols-[1.4fr_repeat(4,minmax(0,1fr))] lg:gap-x-12">
          <section className="col-span-2 sm:col-span-3 lg:col-span-1">
            <Link href="/" className="text-2xl font-bold tracking-tight text-blue-600">PYNX</Link>
            <p className="mt-4 max-w-sm text-sm leading-6 text-slate-600">
              Premium tech and electronics built for what&apos;s next. Discover high-performance computing, audio, gaming, peripherals, mobile devices and components.
            </p>
            <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2">
              <Link href="/deals" className={linkClass}>Current deals</Link>
              <Link href="/account" className={linkClass}>Your account</Link>
            </div>
          </section>

          <section>
            <h2 className={headingClass}>Shop</h2>
            <ul className="mt-5 space-y-3">
              <li><Link href="/products" className={linkClass}>All products</Link></li>
              <li><Link href="/category" className={linkClass}>Browse categories</Link></li>
              <li><Link href="/new-arrivals" className={linkClass}>New arrivals</Link></li>
            </ul>
          </section>

          <section>
            <h2 className={headingClass}>Support</h2>
            <ul className="mt-5 space-y-3">
              <li><Link href="/account" className={linkClass}>Account &amp; orders</Link></li>
              <li><Link href="/account/forgot-password" className={linkClass}>Password help</Link></li>
              <li><Link href="/checkout" className={linkClass}>Checkout &amp; payment</Link></li>
            </ul>
          </section>

          <section>
            <h2 className={headingClass}>Discover</h2>
            <ul className="mt-5 space-y-3">
              <li><Link href="/deals" className={linkClass}>Deals</Link></li>
              <li><Link href="/new-arrivals" className={linkClass}>New arrivals</Link></li>
              <li><Link href="/category" className={linkClass}>Categories</Link></li>
              <li><Link href="/products" className={linkClass}>All products</Link></li>
            </ul>
          </section>

          <section>
            <h2 className={headingClass}>Policies</h2>
            <ul className="mt-5 space-y-3">
              <li><Link href="/policies/shipping" className={linkClass}>Shipping</Link></li>
              <li><Link href="/policies/returns" className={linkClass}>Returns &amp; refunds</Link></li>
              <li><Link href="/policies/privacy" className={linkClass}>Privacy</Link></li>
              <li><Link href="/policies/terms" className={linkClass}>Terms</Link></li>
            </ul>
          </section>
        </div>

        <div className="mt-10 border-t border-slate-200 pt-8 sm:mt-12 sm:pt-9">
          <div className="flex flex-col gap-5 rounded-2xl bg-slate-50 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div>
              <h2 className="text-sm font-semibold">Shop the latest</h2>
              <p className="mt-1 text-sm leading-6 text-slate-600">Browse new arrivals and current deals from the PYNX catalog.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/new-arrivals" className="rounded-xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-700">New arrivals</Link>
              <Link href="/deals" className="rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-900 transition-colors hover:border-slate-400 hover:bg-slate-50">Browse deals</Link>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t border-slate-200 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} PYNX. All rights reserved.</p>
          <p>Premium technology. Built for what&apos;s next.</p>
        </div>
      </div>
    </footer>
  );
}
