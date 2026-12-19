import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { CartProvider } from "@/app/context/CartContext";
import type { Metadata } from "next";
import { Suspense } from "react";
import NavigationProgress from "@/components/layout/NavigationProgress";
import PageMotion from "@/components/layout/PageMotion";
import MobileBottomNav from "@/components/layout/MobileBottomNav";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://pynx-theta.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "PYNX — Premium Tech & Electronics",
    template: "%s | PYNX",
  },
  description: "Shop premium electronics, creator gear, smartphones, audio, and accessories at PYNX. Explore current deals and new arrivals with cash on delivery.",
  openGraph: {
    type: "website",
    siteName: "PYNX",
    title: "PYNX — Premium Tech & Electronics",
    description: "Shop premium electronics, creator gear, smartphones, audio, and accessories at PYNX.",
    url: siteUrl,
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <CartProvider>
          <Navbar />
          <Suspense fallback={null}>
            <NavigationProgress />
          </Suspense>
          <Suspense fallback={null}>
            <PageMotion>{children}</PageMotion>
          </Suspense>
          <Footer />
          <MobileBottomNav />
        </CartProvider>
      </body>
    </html>
  );
}
