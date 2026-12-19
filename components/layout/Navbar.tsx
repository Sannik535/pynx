"use client";

import Link from "next/link";
import { useCart } from "@/app/context/CartContext";
import MobileNav from "@/components/layout/Mobilenav";
import SearchIcon from "@/components/ui/SearchIcon";

export default function Navbar() {
  const { cartCount, isReady } = useCart();

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-white">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link
          href="/"
          className="text-3xl font-bold tracking-tight text-blue-500"
          aria-label="PYNX Home"
        >
          PYNX
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-8 md:flex text-black">
          <Link
            href="/"
            className="text-sm font-medium transition-colors hover:text-gray-500"
          >
            Home
          </Link>

          <Link
            href="/products"
            className="text-sm font-medium transition-colors hover:text-gray-500"
          >
            Shop
          </Link>

          <Link
            href="/category"
            className="text-sm font-medium transition-colors hover:text-gray-500"
          >
            Categories
          </Link>

          <Link
            href="/deals"
            className="text-sm font-medium transition-colors hover:text-gray-500"
          >
            Deals
          </Link>

          <Link
            href="/new-arrivals"
            className="text-sm font-medium transition-colors hover:text-gray-500"
          >
            New Arrivals
          </Link>
        </div>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-5 md:flex">
          <SearchIcon />

          {/* Account */}
          <Link
            href="/account"
            aria-label="Account"
            className="transition-opacity hover:opacity-60 text-black"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="21"
              height="21"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="8" r="5" />
              <path d="M20 21a8 8 0 0 0-16 0" />
            </svg>
          </Link>

          {/* Cart */}
          <Link
            href="/cart"
            aria-label={isReady && cartCount > 0 ? `Cart, ${cartCount} items` : "Cart"}
            className="relative text-xl transition-opacity hover:opacity-60"
          >
            🛒
            {isReady && cartCount > 0 && (
              <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-xs text-white">
                {cartCount > 99 ? "99+" : cartCount}
              </span>
            )}
          </Link>
        </div>

        
        
        <div className="flex items-center gap-1 md:hidden">
          <SearchIcon />
          <Link
            href="/cart"
            aria-label={isReady && cartCount > 0 ? `Cart, ${cartCount} items` : "Cart"}
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-full text-slate-800 transition hover:bg-slate-100"
          >
            <svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 3h2l2.2 11.2a2 2 0 0 0 2 1.6h8.9a2 2 0 0 0 2-1.6L22 7H6" />
              <circle cx="10" cy="20" r="1" /><circle cx="19" cy="20" r="1" />
            </svg>
            {isReady && cartCount > 0 && <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-blue-600 px-1 text-[10px] font-semibold text-white">{cartCount > 99 ? "99+" : cartCount}</span>}
          </Link>
          <MobileNav />
        </div>
      </nav>

     
    </header>
  );
}
