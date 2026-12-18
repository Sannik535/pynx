import React from 'react';
import Link from "next/link";


interface HeroProps {
  backgroundImage?: string;
}

export default function Hero({ backgroundImage = "/images/hero-bg.jpg" }: HeroProps) {
  return (
    <section
      className="relative flex min-h-[78svh] w-full items-center justify-start overflow-hidden sm:min-h-[82svh] md:min-h-screen"
      style={{
        backgroundImage: backgroundImage ? `url(${backgroundImage})` : undefined,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'scroll',
      }}
    >
      {/* Overlay */}
      <div className="absolute inset-0 bg-black/20"></div>

      {/* Content Container */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-12">
        <div className="max-w-2xl">
          {/* New Arrivals Badge */}
          <div className="mb-6 inline-block">
            <span className="text-sm font-semibold text-blue-400 bg-blue-400/20 px-4 py-2 rounded-full border border-blue-400/50">
              NEW ARRIVALS
            </span>
          </div>

          {/* Main Heading */}
          <h1 className="mb-5 text-[clamp(2.55rem,12vw,4rem)] font-bold leading-[0.98] text-blue-500 drop-shadow-lg sm:mb-6 sm:text-6xl sm:leading-tight lg:text-7xl">
            POWER YOUR <br />
            DIGITAL WORLD
          </h1>

          {/* Description */}
          <p className="mb-7 max-w-xl text-base leading-relaxed text-gray-100 drop-shadow sm:mb-8 sm:text-lg">
            Discover our latest high-performance setups. Precision engineering meets high-end electronics.
          </p>

          {/* Call-to-Action Buttons */}
          <div className="flex flex-col gap-3 sm:flex-row sm:gap-4">
            <Link href="/products" className="rounded-lg bg-blue-600 px-7 py-3 text-center font-semibold text-white shadow-lg transition duration-300 hover:bg-blue-700 sm:px-8">
              SHOP NOW
            </Link>
            <Link href="/category" className="rounded-lg border-2 border-blue-400 bg-transparent px-7 py-3 text-center font-semibold text-blue-200 transition duration-300 hover:bg-blue-400/20 sm:px-8">
              EXPLORE
            </Link>
          </div>
        </div>
      </div>

      {/* Decorative gradient overlay (optional) */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-black/10 to-transparent pointer-events-none"></div>
    </section>
  );
}
