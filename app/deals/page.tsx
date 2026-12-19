import Image from "next/image";
import Link from "next/link";
import { getDailyDeals, getNextDealRefreshAt, type DailyDeal } from "@/lib/products";
import { FlashDealsCountdown } from "./FlashDealsCountdown";

export const dynamic = "force-dynamic";

export default async function DealsPage() {
  const [deals, nextRefreshAt] = await Promise.all([getDailyDeals(4), getNextDealRefreshAt()]);

  return (
    <main>
      <HeroSection deals={deals} />
      <FlashDealsSection deals={deals} nextRefreshAt={nextRefreshAt} />
    </main>
  );
}

function HeroSection({ deals }: { deals: DailyDeal[] }) {
  const maximumDiscount = Math.max(0, ...deals.map((deal) => deal.discountPercent));

  return (
    <section className="px-4 pt-6 sm:px-6">
      <div className="relative mx-auto flex min-h-[340px] max-w-6xl items-center justify-center overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-indigo-950 to-blue-800 px-6 py-16 text-center sm:min-h-[440px] sm:px-10">
        <div aria-hidden="true" className="absolute -right-20 -top-28 h-96 w-96 rounded-full bg-blue-400/20 blur-3xl" />
        <div aria-hidden="true" className="absolute -bottom-40 -left-20 h-96 w-96 rounded-full bg-fuchsia-500/15 blur-3xl" />
        <div className="relative max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-cyan-200">
            {deals.length ? "Selected tech deals" : "PYNX offers"}
          </p>
          <h1 className="mt-4 text-4xl font-extrabold leading-tight text-white sm:text-6xl">
            {deals.length ? `Save up to ${maximumDiscount}% on selected gear` : "No active deals right now"}
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-sm leading-6 text-blue-100 sm:text-base">
            {deals.length
              ? "Real products and current prices from the PYNX catalog. Scheduled offers start and expire automatically; the featured lineup also rotates daily."
              : "We’ll show offers here when products have an active sale price. Browse the full catalog in the meantime."}
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {deals.length > 0 && (
              <Link href="#flash-deals" className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-blue-50">
                Shop deals
              </Link>
            )}
            <Link href="/products" className="rounded-full border border-white/60 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10">
              Browse all products
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

function FlashDealsSection({ deals, nextRefreshAt }: { deals: DailyDeal[]; nextRefreshAt: string }) {
  return (
    <section id="flash-deals" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-14 sm:px-6 md:py-20">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Deals on now</h2>
          <p className="mt-1 text-sm text-slate-600">
            {deals.length ? "Discounts are based on the product prices set in the catalog." : "There are no discounted, in-stock products at the moment."}
          </p>
        </div>
        <FlashDealsCountdown nextRefreshAt={nextRefreshAt} />
      </div>

      {deals.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-slate-300 px-6 py-14 text-center">
          <p className="font-semibold text-slate-900">No active deals</p>
          <p className="mt-2 text-sm text-slate-600">Check back after we add a promotion to an in-stock product.</p>
          <Link href="/products" className="mt-5 inline-flex rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-700">Browse products</Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
          {deals.map((deal) => <DealCard key={deal.id} deal={deal} />)}
        </div>
      )}
    </section>
  );
}

function DealCard({ deal }: { deal: DailyDeal }) {
  const image = deal.images[0];
  const availableStock = deal.variants.length > 0
    ? deal.variants.reduce((total, variant) => total + variant.stock, 0)
    : deal.stock;
  const formatINR = (amount: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 }).format(amount);

  return (
    <Link href={`/products/${deal.slug}`} className="group block overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:-translate-y-1 hover:shadow-lg">
      <div className="relative aspect-square overflow-hidden bg-slate-100">
        <span className="absolute left-3 top-3 z-10 rounded-full bg-rose-600 px-3 py-1 text-xs font-bold text-white">{deal.discountPercent}% OFF</span>
        {image ? (
          <Image src={image.url} alt={image.alt ?? deal.name} fill className="object-contain p-4 transition duration-300 group-hover:scale-105" sizes="(min-width: 1024px) 270px, 50vw" />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-slate-400">Product photo coming soon</div>
        )}
      </div>
      <div className="p-4">
        <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{deal.category.name}</p>
        <h3 className="mt-1 line-clamp-2 min-h-10 text-sm font-semibold text-slate-900">{deal.name}</h3>
        <div className="mt-3 flex flex-wrap items-baseline gap-x-2 gap-y-1">
          <span className="text-base font-bold text-rose-700">{formatINR(deal.price)}</span>
          <span className="text-sm text-slate-500 line-through">{formatINR(deal.compareAtPrice)}</span>
        </div>
        <p className="mt-2 text-xs text-slate-500">{availableStock} in stock</p>
      </div>
    </Link>
  );
}
