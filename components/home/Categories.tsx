import Link from "next/link";

type Category = { id: string; name: string; slug: string; image: string | null; availableProductCount: number };

export default function Categories({ categories }: { categories: Category[] }) {
  const shopableCategories = categories.filter((category) => category.availableProductCount > 0);

  return (
    <section className="w-full bg-white px-6 py-16 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-7xl">
        <div className="mb-10 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-4xl font-bold text-blue-600 sm:text-5xl">SHOP BY CATEGORY</h2>
            <p className="mt-2 text-sm text-gray-600">Browse products by category.</p>
          </div>
          <Link href="/category" className="shrink-0 text-sm font-semibold text-blue-600 hover:text-blue-800">All categories</Link>
        </div>

        {shopableCategories.length === 0 ? (
          <p className="rounded-xl border border-dashed border-gray-300 p-8 text-center text-sm text-gray-600">Products will appear here as they are added to categories.</p>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {shopableCategories.map((category) => (
              <Link
                key={category.id}
                href={`/category?category=${encodeURIComponent(category.slug)}`}
                aria-label={`Browse ${category.name}, ${category.availableProductCount} ${category.availableProductCount === 1 ? "product" : "products"}`}
                className="group relative flex h-64 items-end overflow-hidden rounded-2xl bg-gradient-to-br from-slate-700 to-blue-900 p-6"
              >
                {category.image && <div aria-hidden="true" className="absolute inset-0 bg-cover bg-center transition duration-300 group-hover:scale-105" style={{ backgroundImage: `url(${JSON.stringify(category.image)})` }} />}
                <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
                <div className="relative z-10 text-white">
                  <h3 className="text-2xl font-bold">{category.name}</h3>
                  <p className="mt-1 text-sm text-white/80">{category.availableProductCount} {category.availableProductCount === 1 ? "product" : "products"}</p>
                </div>
                <span className="absolute bottom-7 right-6 z-10 text-sm font-semibold text-white underline underline-offset-4">Browse →</span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
