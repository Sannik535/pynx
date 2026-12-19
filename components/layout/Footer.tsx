import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-gray-200 bg-white text-gray-900">
      <div className="mx-auto max-w-7xl px-6 py-16 lg:px-8">
        {/* Top section */}
        <div className="grid gap-12 lg:grid-cols-5">
          {/* Brand */}
          <div className="lg:col-span-2">
            <Link
              href="/"
              className="text-2xl font-bold tracking-tight"
            >
              PYNX
            </Link>

            <p className="mt-4 max-w-md text-sm leading-6 text-gray-600">
              Premium tech and electronics built for what&apos;s next.
              Discover high-performance computing, audio, gaming,
              peripherals, mobile devices and components.
            </p>

            <div className="mt-6 flex flex-wrap gap-x-4 gap-y-2">
              <Link href="/deals" className="text-sm text-gray-500 transition hover:text-black">Current deals</Link>
              <Link href="/account" className="text-sm text-gray-500 transition hover:text-black">Your account</Link>
            </div>
          </div>

          {/* Shop */}
          <div>
            <h3 className="text-sm font-semibold">Shop</h3>

            <ul className="mt-5 space-y-3">
              <li>
                <Link
                  href="/products"
                  className="text-sm text-gray-600 transition hover:text-black"
                >
                  All Products
                </Link>
              </li>

              <li>
                <Link
                  href="/category"
                  className="text-sm text-gray-600 transition hover:text-black"
                >
                  Browse Categories
                </Link>
              </li>

              <li>
                <Link href="/new-arrivals" className="text-sm text-gray-600 transition hover:text-black">
                  New Arrivals
                </Link>
              </li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="text-sm font-semibold">Support</h3>

            <ul className="mt-5 space-y-3">
              <li>
                <Link
                  href="/account"
                  className="text-sm text-gray-600 transition hover:text-black"
                >
                  Account &amp; orders
                </Link>
              </li>

              <li>
                <Link
                  href="/account/forgot-password"
                  className="text-sm text-gray-600 transition hover:text-black"
                >
                  Password help
                </Link>
              </li>

              <li>
                <Link
                  href="/checkout"
                  className="text-sm text-gray-600 transition hover:text-black"
                >
                  Checkout &amp; payment
                </Link>
              </li>
            </ul>
          </div>

          {/* Discover */}
          <div>
            <h3 className="text-sm font-semibold">Discover</h3>

            <ul className="mt-5 space-y-3">
              <li>
                <Link
                  href="/deals"
                  className="text-sm text-gray-600 transition hover:text-black"
                >
                  Deals
                </Link>
              </li>

              <li>
                <Link
                  href="/new-arrivals"
                  className="text-sm text-gray-600 transition hover:text-black"
                >
                  New arrivals
                </Link>
              </li>

              <li>
                <Link
                  href="/category"
                  className="text-sm text-gray-600 transition hover:text-black"
                >
                  Categories
                </Link>
              </li>

              <li>
                <Link
                  href="/products"
                  className="text-sm text-gray-600 transition hover:text-black"
                >
                  All products
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Featured links */}
        <div className="mt-16 border-t border-gray-200 pt-10">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h3 className="text-sm font-semibold">
                Shop the latest
              </h3>

              <p className="mt-1 text-sm text-gray-600">
                Browse new arrivals and current deals from the PYNX catalog.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link href="/new-arrivals" className="rounded-lg bg-black px-5 py-3 text-sm font-semibold text-white transition hover:bg-gray-800">New arrivals</Link>
              <Link href="/deals" className="rounded-lg border border-gray-300 px-5 py-3 text-sm font-semibold text-gray-900 transition hover:bg-gray-50">Browse deals</Link>
            </div>
          </div>
        </div>

        {/* Bottom */}
        <div className="mt-10 flex flex-col gap-3 border-t border-gray-200 pt-8 text-sm text-gray-500 sm:flex-row sm:items-center sm:justify-between">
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

