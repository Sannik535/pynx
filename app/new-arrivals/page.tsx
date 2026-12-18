import Link from "next/link";
import ProductCard from "@/components/products/ProductCard";
import { getLatestProductCount, getLatestProducts } from "@/lib/products";

export const dynamic = "force-dynamic";

export default async function NewArrivalsPage({ searchParams }: { searchParams: Promise<{ page?: string | string[] }> }) {
  const params = await searchParams;
  const totalCount = await getLatestProductCount();
  const pageCount = Math.max(1, Math.ceil(totalCount / 12));
  const rawPage = Array.isArray(params.page) ? params.page[0] : params.page;
  const requestedPage = Number.parseInt(rawPage ?? "1", 10);
  const page = Number.isFinite(requestedPage) ? Math.max(1, Math.min(pageCount, requestedPage)) : 1;
  const products = await getLatestProducts(12, (page - 1) * 12);

  return (
    <main className="mx-auto max-w-7xl px-4 py-7 sm:px-8 sm:py-10 lg:px-12">
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm text-slate-500">
        <Link href="/" className="hover:text-slate-900">Home</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page" className="text-slate-900">New Arrivals</span>
      </nav>

      <header className="mt-6 rounded-3xl bg-gradient-to-br from-slate-950 via-blue-950 to-indigo-800 px-5 py-9 text-white sm:mt-8 sm:px-10 sm:py-16">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-cyan-200">Fresh from PYNX</p>
        <h1 className="mt-3 text-3xl font-extrabold sm:text-6xl">New Arrivals</h1>
        <p className="mt-4 max-w-2xl text-sm leading-6 text-blue-100 sm:text-base">
          Explore the newest in-stock products added to the store. This list updates automatically as products are added in Admin; the NEW badge stays for 14 days.
        </p>
        <Link href="/products" className="mt-7 inline-flex rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-blue-50">
          Browse all products
        </Link>
      </header>

      <section className="py-12" aria-labelledby="latest-products-title">
        <div className="mb-7 flex items-end justify-between gap-4 border-b border-slate-200 pb-5">
          <div>
            <h2 id="latest-products-title" className="text-2xl font-bold text-slate-950">Latest additions</h2>
            <p className="mt-1 text-sm text-slate-600">{totalCount === 0 ? "No products" : `Showing ${(page - 1) * 12 + 1}–${Math.min(page * 12, totalCount)} of ${totalCount}`}</p>
          </div>
        </div>

        {products.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 px-6 py-16 text-center">
            <h3 className="font-semibold text-slate-900">No in-stock products yet</h3>
            <p className="mt-2 text-sm text-slate-600">New products will appear here as soon as they are added and available.</p>
            <Link href="/products" className="mt-5 inline-flex rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-700">Browse products</Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-x-3 gap-y-7 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
            {products.map((product) => <ProductCard key={product.id} product={product} isNew={product.isNewArrival} />)}
          </div>
        )}

        {pageCount > 1 && <Pagination page={page} pageCount={pageCount} />}
      </section>
    </main>
  );
}

function Pagination({ page, pageCount }: { page: number; pageCount: number }) {
  const start = Math.max(1, Math.min(page - 2, pageCount - 4));
  const pages = Array.from({ length: Math.min(5, pageCount) }, (_, index) => start + index);

  return (
    <nav aria-label="New arrivals pages" className="mt-12 flex items-center justify-center gap-2">
      {page > 1 ? <Link href={`/new-arrivals?page=${page - 1}`} aria-label="Previous page" className="rounded-lg border border-slate-300 px-3 py-2 text-sm hover:bg-slate-50">Previous</Link> : <span aria-disabled="true" className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-400">Previous</span>}
      {start > 1 && <>
        <Link href="/new-arrivals?page=1" className="rounded-lg border border-slate-300 px-3 py-2 text-sm">1</Link>
        {start > 2 && <span className="px-1 text-slate-400">…</span>}
      </>}
      {pages.map((number) => <Link key={number} href={`/new-arrivals?page=${number}`} aria-current={page === number ? "page" : undefined} className={`rounded-lg px-3 py-2 text-sm ${page === number ? "bg-slate-900 text-white" : "border border-slate-300 text-slate-700 hover:bg-slate-50"}`}>{number}</Link>)}
      {start + pages.length - 1 < pageCount && <>
        {start + pages.length < pageCount && <span className="px-1 text-slate-400">…</span>}
        <Link href={`/new-arrivals?page=${pageCount}`} className="rounded-lg border border-slate-300 px-3 py-2 text-sm">{pageCount}</Link>
      </>}
      {page < pageCount ? <Link href={`/new-arrivals?page=${page + 1}`} aria-label="Next page" className="rounded-lg border border-slate-300 px-3 py-2 text-sm hover:bg-slate-50">Next</Link> : <span aria-disabled="true" className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-400">Next</span>}
    </nav>
  );
}
