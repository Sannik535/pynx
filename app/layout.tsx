import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { CartProvider } from "@/app/context/CartContext";
import type { Metadata } from "next";
import { Suspense } from "react";
import NavigationProgress from "@/components/layout/NavigationProgress";
import PageMotion from "@/components/layout/PageMotion";
import MobileBottomNav from "@/components/layout/MobileBottomNav";
import "./globals.css";

export const metadata: Metadata = {
  title: "PYNX — Premium Tech & Electronics",
  description: "PYNX is a premium tech and electronics store.",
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
