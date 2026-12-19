import Image from "next/image";
import Link from "next/link";

type CreatorCollection = {
  featured: null | {
    id: string;
    slug: string;
    name: string;
    description: string | null;
    price: number;
    category: { name: string; slug: string };
    image: { url: string; alt: string | null } | null;
  };
  categories: Array<{ id: string; name: string; slug: string; count: number }>;
  weekStartsAt: string;
};

const formatINR = (amount: number) => new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
}).format(amount);

export default function Featured({ collection }: { collection: CreatorCollection }) {
  const { featured, categories } = collection;

  return (
    <section className="creator-collection w-full overflow-hidden bg-slate-50 px-4 py-12 sm:px-8 sm:py-16 lg:px-12" data-week-start={collection.weekStartsAt}>
      <div className="mx-auto max-w-7xl">
        <div className="grid grid-cols-1 items-center gap-7 lg:grid-cols-2 lg:gap-12">
          <div className="group relative">
            {featured ? (
              <Link href={`/products/${featured.slug}`} aria-label={`View ${featured.name}`} className="creator-feature-image relative block aspect-[4/3] overflow-hidden rounded-3xl bg-gradient-to-br from-slate-100 to-blue-50 shadow-xl sm:aspect-[16/10] lg:aspect-[1.12/1]">
                {featured.image ? (
                  <Image
                    key={`${featured.id}-${collection.weekStartsAt}`}
                    src={featured.image.url}
                    alt={featured.image.alt ?? featured.name}
                    fill
                    sizes="(min-width: 1024px) 50vw, 100vw"
                    className="object-contain p-5 transition-transform duration-500 group-hover:scale-[1.035] sm:p-8"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center px-6 text-center text-sm text-slate-500">Product photo coming soon</div>
                )}
                <span className="absolute left-4 top-4 rounded-full border border-white/70 bg-white/90 px-3 py-1.5 text-xs font-semibold text-slate-800 shadow-sm backdrop-blur">This week&apos;s creator pick</span>
              </Link>
            ) : (
              <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-700 p-8 text-center shadow-xl sm:aspect-[16/10] lg:aspect-[1.12/1]">
                <div aria-hidden="true" className="absolute -right-12 -top-12 h-56 w-56 rounded-full bg-blue-400/20 blur-3xl" />
                <p className="relative max-w-sm text-lg font-semibold text-white">Creator gear will appear here as cameras, audio, lighting, and streaming products are stocked.</p>
              </div>
            )}
          </div>

          <div className="creator-feature-copy flex flex-col justify-center">
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-blue-600 sm:text-sm">Creator collection · new pick every weekend</p>
            <h2 className="text-4xl font-extrabold leading-[1.05] tracking-tight text-slate-950 sm:text-5xl lg:text-6xl">Built for your next big idea.</h2>

            {featured ? (
              <>
                <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
                  {featured.description || `A featured ${featured.category.name.toLowerCase()} pick, selected from in-stock creator gear.`}
                </p>
                <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">{featured.category.name}</span>
                  <span aria-hidden="true" className="text-slate-300">·</span>
                  <span className="font-semibold text-slate-900">{featured.name}</span>
                  <span className="font-bold text-blue-700">{formatINR(featured.price)}</span>
                </div>
                <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                  <Link href={`/category?category=${encodeURIComponent(featured.category.slug)}`} className="inline-flex justify-center rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/15 transition hover:bg-blue-700">
                    Shop {featured.category.name}
                  </Link>
                  <Link href={`/products/${featured.slug}`} className="inline-flex justify-center rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-900 transition hover:border-blue-300 hover:bg-blue-50">
                    View this week&apos;s pick
                  </Link>
                </div>
              </>
            ) : (
              <>
                <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">Explore the tools creators use to shoot, record, light, and stream. Add in-stock products to a matching category to feature them automatically.</p>
                <Link href="/products" className="mt-6 inline-flex w-fit rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-blue-700">Browse all products</Link>
              </>
            )}

            {categories.length > 0 && (
              <div className="mt-8 border-t border-slate-200 pt-5">
                <p className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">Browse creator categories</p>
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {categories.map((category) => (
                    <Link key={category.id} href={`/category?category=${encodeURIComponent(category.slug)}`} className="inline-flex shrink-0 items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:border-blue-300 hover:text-blue-700">
                      {category.name}<span className="text-xs text-slate-400">{category.count}</span>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
