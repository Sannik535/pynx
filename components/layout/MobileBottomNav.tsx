"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, LayoutGrid, ShoppingBag, UserRound, ShoppingCart } from "lucide-react";
import { useCart } from "@/app/context/CartContext";

const items = [
  { label: "Home", href: "/", Icon: Home },
  { label: "Shop", href: "/products", Icon: ShoppingBag },
  { label: "Categories", href: "/category", Icon: LayoutGrid },
  { label: "Account", href: "/account", Icon: UserRound },
  { label: "Cart", href: "/cart", Icon: ShoppingCart },
];

export default function MobileBottomNav() {
  const pathname = usePathname();
  const { cartCount, isReady } = useCart();

  if (pathname.startsWith("/admin")) return null;

  return (
    <nav aria-label="Quick navigation" className="mobile-bottom-nav fixed inset-x-0 bottom-0 z-40 border-t border-slate-200/80 bg-white/95 px-2 pb-[env(safe-area-inset-bottom)] pt-2 shadow-[0_-8px_24px_rgba(15,23,42,0.06)] backdrop-blur-xl md:hidden">
      <ul className="mx-auto grid max-w-lg grid-cols-5">
        {items.map(({ label, href, Icon }) => {
          const active = href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
          const count = label === "Cart" && isReady && cartCount > 0 ? cartCount : null;
          return (
            <li key={href}>
              <Link href={href} aria-current={active ? "page" : undefined} className={`relative flex min-h-12 flex-col items-center justify-center gap-1 rounded-xl text-[10px] font-medium transition-colors ${active ? "text-blue-700" : "text-slate-500 hover:text-slate-900"}`}>
                <span className="relative">
                  <Icon size={20} strokeWidth={active ? 2.2 : 1.8} aria-hidden="true" />
                  {count !== null && <span className="absolute -right-2 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-blue-600 px-1 text-[9px] font-semibold text-white">{count > 99 ? "99+" : count}</span>}
                </span>
                <span>{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
