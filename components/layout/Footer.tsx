import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white text-slate-900">
      <div className="mx-auto max-w-7xl px-5 py-11 sm:px-8 sm:py-14 lg:px-10">
        {/* Top section */}
        <div className="grid gap-9 sm:grid-cols-2 lg:grid-cols-[1.5fr_repeat(4,minmax(0,1fr))] lg:gap-10">
          {/* Brand */}
          <div>
            <Link
              href="/"
              className="text-2xl font-bold tracking-tight text-blue-600"
            >
              PYNX
            </Link>

            <p className="mt-4 max-w-sm text-sm leading-6 text-slate-600">
              Premium tech and electronics built for what&apos;s next.
              Discover high-performance computing, audio, gaming,
              peripherals, mobile devices and components.
            </p>

            <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2">
              <Link href="/deals" className="text-sm text-slate-500 transition-colors hover:text-blue-700">Current deals</Link>
              <Link href="/account" className="text-sm text-slate-500 transition-colors hover:text-blue-700">Your account</Link>
            </div>
          </div>

          {/* Shop */}
          <div>
            <h3 className="text-sm font-semibold tracking-wide">Shop</h3>

            <ul className="mt-5 space-y-3">
              <li>
                <Link
                  href="/products"
                  className="text-sm text-slate-600 transition-colors hover:text-blue-700"
                >
                  All Products
                </Link>
              </li>

              <li>
                <Link
                  href="/category"
                  className="text-sm text-slate-600 transition-colors hover:text-blue-700"
                >
                  Browse Categories
                </Link>
              </li>

              <li>
                <Link href="/new-arrivals" className="text-sm text-slate-600 transition-colors hover:text-blue-700">
                  New Arrivals
                </Link>
              </li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="text-sm font-semibold tracking-wide">Support</h3>

            <ul className="mt-5 space-y-3">
              <li>
                <Link
                  href="/account"
                  className="text-sm text-slate-600 transition-colors hover:text-blue-700"
                >
                  Account &amp; orders
                </Link>
              </li>

              <li>
                <Link
                  href="/account/forgot-password"
                  className="text-sm text-slate-600 transition-colors hover:text-blue-700"
                >
                  Password help
                </Link>
              </li>

              <li>
                <Link
                  href="/checkout"
                  className="text-sm text-slate-600 transition-colors hover:text-blue-700"
                >
                  Checkout &amp; payment
                </Link>
              </li>
            </ul>
          </div>

          {/* Discover */}
          <div>
            <h3 className="text-sm font-semibold tracking-wide">Discover</h3>

            <ul className="mt-5 space-y-3">
              <li>
                <Link
                  href="/deals"
                  className="text-sm text-slate-600 transition-colors hover:text-blue-700"
                >
                  Deals
                </Link>
              </li>

              <li>
                <Link
                  href="/new-arrivals"
                  className="text-sm text-slate-600 transition-colors hover:text-blue-700"
                >
                  New arrivals
                </Link>
              </li>

              <li>
                <Link
                  href="/category"
                  className="text-sm text-slate-600 transition-colors hover:text-blue-700"
                >
                  Categories
                </Link>
              </li>

              <li>
                <Link
                  href="/products"
                  className="text-sm text-slate-600 transition-colors hover:text-blue-700"
                >
                  All products
                </Link>
              </li>
            </ul>
          </div>
        </div>

          <div>
            <h3 className="text-sm font-semibold tracking-wide">Policies</h3>
            <ul className="mt-5 space-y-3">
              <li><Link href="/policies/shipping" className="text-sm text-slate-600 transition-colors hover:text-blue-700">Shipping</Link></li>
              <li><Link href="/policies/returns" className="text-sm text-slate-600 transition-colors hover:text-blue-700">Returns &amp; refunds</Link></li>
              <li><Link href="/policies/privacy" className="text-sm text-slate-600 transition-colors hover:text-blue-700">Privacy</Link></li>
              <li><Link href="/policies/terms" className="text-sm text-slate-600 transition-colors hover:text-blue-700">Terms</Link></li>
            </ul>
          </div>

        {/* Featured links */}
        <div className="mt-10 border-t border-slate-200 pt-8 sm:mt-12 sm:pt-9">
          <div className="flex flex-col gap-5 rounded-2xl bg-slate-50 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div>
              <h3 className="text-sm font-semibold">
                Shop the latest
              </h3>

              <p className="mt-1 text-sm leading-6 text-slate-600">
                Browse new arrivals and current deals from the PYNX catalog.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link href="/new-arrivals" className="rounded-xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-700">New arrivals</Link>
              <Link href="/deals" className="rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-900 transition-colors hover:border-slate-400 hover:bg-slate-50">Browse deals</Link>
            </div>
          </div>
        </div>

        {/* Bottom */}
        <div className="mt-8 flex flex-col gap-2 border-t border-slate-200 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} PYNX. All rights reserved.
          </p>

          <p>
            Premium technology. Built for what&apos;s next.
          </p>
        </div>
      </div>
    </footer>
  );
}

