import React from 'react';
import Link from "next/link";

interface FeaturedProps {
  collectionImage?: string;
}

export default function Featured({
  collectionImage = '/images/featured-collection.jpg'
}: FeaturedProps) {
  return (
    <section className="w-full bg-gray-50 px-4 py-12 sm:px-8 sm:py-16 lg:px-12">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-2 lg:gap-12">

          {/* Left Side - Collection Image */}
          <div className="flex justify-center">
            <div
              className="h-64 w-full rounded-3xl bg-cover bg-center shadow-xl sm:h-96 lg:h-[500px]"
              style={{
                backgroundImage: collectionImage
                  ? `url(${collectionImage})`
                  : 'linear-gradient(135deg, #e0e7ff 0%, #f3e8ff 100%)',
              }}
            ></div>
          </div>

          {/* Right Side - Content */}
          <div className="flex flex-col justify-center">
            {/* Label */}
            <span className="text-blue-500 font-semibold text-sm tracking-widest mb-4">
              FEATURED COLLECTION
            </span>

            {/* Main Heading */}
            <h2 className="mb-5 text-4xl font-bold leading-tight text-blue-600 sm:mb-6 sm:text-6xl lg:text-7xl">
              BUILT FOR<br />
              WHAT&apos;S NEXT
            </h2>

            {/* Description */}
            <p className="mb-7 max-w-md text-base leading-relaxed text-gray-700 sm:mb-8 sm:text-lg">
              Built for creators on the move, it blends featherlight carbon-fiber strength with app-connected precision control.
            </p>

            {/* Call-to-Action Button */}
            <div>
              <Link href="/products" className="inline-flex rounded-lg bg-blue-600 px-7 py-3 font-semibold text-white shadow-lg transition duration-300 hover:bg-blue-700 sm:px-8">
                EXPLORE COLLECTION
              </Link>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
