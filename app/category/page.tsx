import Image from "next/image";
import Link from "next/link";
import type { ProductWithRelations } from "@/types/product";
import { getAllProducts, getCategories } from "@/lib/products";
import { FilterSidebar } from "./FilterSidebar";
import { SortAndView } from "./SortAndView";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 12;
const DEFAULT_PRICE_CEILING = 10_000;
const SORTS = ["recommended", "price-asc", "price-desc", "newest", "rating"] as const;

type SearchParams = {
  category?: string | string[];
  brand?: string | string[];
  color?: string | string[];
  maxPrice?: string | string[];
  sort?: string | string[];
  view?: string | string[];
  page?: string | string[];
  q?: string | string[];
};

function firstParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function splitParam(value: string | string[] | undefined) {
  return (firstParam(value) ?? "").split(",").map((item) => item.trim()).filter(Boolean);
}

export default async function CategoryPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;

  const [categories, allProducts] = await Promise.all([
    getCategories(),
    getAllProducts(),
  ]);

  const selectedSlugs = splitParam(params.category);
  const selectedBrands = splitParam(params.brand);
  const selectedColors = splitParam(params.color);
  const searchTerm = (firstParam(params.q) ?? "").trim().slice(0, 100);
  const normalizedSearch = searchTerm.toLowerCase();
  const highestProductPrice = allProducts.reduce((highest, product) => Math.max(highest, product.price), 0);
  const priceCeiling = Math.max(DEFAULT_PRICE_CEILING, Math.ceil(highestProductPrice / 1000) * 1000);
  const requestedMaxPrice = Number(firstParam(params.maxPrice));
  const maxPrice = Number.isFinite(requestedMaxPrice)
    ? Math.max(0, Math.min(priceCeiling, requestedMaxPrice))
    : priceCeiling;
  const requestedSort = firstParam(params.sort);
  const sort = SORTS.includes(requestedSort as (typeof SORTS)[number])
    ? requestedSort as (typeof SORTS)[number]
    : "recommended";
  const view = firstParam(params.view) === "list" ? "list" : "grid";
  const requestedPage = Number.parseInt(firstParam(params.page) ?? "1", 10);

  const brands = Array.from(new Set(allProducts.map((product) => product.brand?.trim()).filter((brand): brand is string => Boolean(brand)))).sort((a, b) => a.localeCompare(b));
  const colors = Array.from(new Set(allProducts.map((product) => product.color?.trim()).filter((color): color is string => Boolean(color)))).sort((a, b) => a.localeCompare(b));
  const filteredProducts = allProducts.filter((product) =>
    product.price <= maxPrice &&
    (!normalizedSearch || [product.name, product.description ?? "", product.category.name, product.brand ?? ""].some((value) => value.toLowerCase().includes(normalizedSearch))) &&
    (selectedSlugs.length === 0 || selectedSlugs.includes(product.category.slug)) &&
    (selectedBrands.length === 0 || (product.brand !== null && selectedBrands.includes(product.brand.trim()))) &&
    (selectedColors.length === 0 || (product.color !== null && selectedColors.includes(product.color.trim())))
  );
  const totalCount = filteredProducts.length;
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sort === "price-asc") return a.price - b.price;
    if (sort === "price-desc") return b.price - a.price;
    if (sort === "rating") return (b.rating ?? 0) - (a.rating ?? 0);
    if (sort === "recommended") {
      const ratingDifference = (b.rating ?? 0) - (a.rating ?? 0);
      if (ratingDifference !== 0) return ratingDifference;
    }
    return b.createdAt.getTime() - a.createdAt.getTime();
  });
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));
  const page = Number.isFinite(requestedPage) ? Math.max(1, Math.min(totalPages, requestedPage)) : 1;
  const products = sortedProducts.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const baseParams: SearchParams = {
    ...(searchTerm ? { q: searchTerm } : {}),
    ...(selectedSlugs.length ? { category: selectedSlugs.join(",") } : {}),
    ...(selectedBrands.length ? { brand: selectedBrands.join(",") } : {}),
    ...(selectedColors.length ? { color: selectedColors.join(",") } : {}),
    ...(maxPrice < priceCeiling ? { maxPrice: String(maxPrice) } : {}),
    ...(sort !== "recommended" ? { sort } : {}),
    ...(view !== "grid" ? { view } : {}),
  };

  return (
    <main className="mx-auto max-w-7xl bg-white px-4 py-7 text-black sm:px-6 sm:py-10">
      <Breadcrumb title={searchTerm ? `Search: ${searchTerm}` : selectedSlugs.length ? categories.filter((category) => selectedSlugs.includes(category.slug)).map((category) => category.name).join(", ") || "Selected Categories" : "All Products"} />

      <div className="mt-6 grid grid-cols-1 gap-6 lg:mt-8 lg:grid-cols-[240px_1fr] lg:gap-10">
        <FilterSidebar
          categories={categories.map((category) => ({
            slug: category.slug,
            name: category.name,
            productCount: category.productCount,
          }))}
          brands={brands}
          colors={colors}
          selectedSlugs={selectedSlugs}
          selectedBrands={selectedBrands}
          selectedColors={selectedColors}
          maxPrice={maxPrice}
          priceCeiling={priceCeiling}
          hasActiveFilters={Boolean(selectedSlugs.length || selectedBrands.length || selectedColors.length || maxPrice < priceCeiling)}
        />

        <div>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm text-black/60">
              {totalCount === 0
                ? "No products found"
                : `Showing ${(page - 1) * PAGE_SIZE + 1}-${Math.min(
                    page * PAGE_SIZE,
                    totalCount
                  )} of ${totalCount} products`}
            </p>

            <SortAndView sort={sort} view={view} />
          </div>

          <div className="mt-6 border-t border-black/10" />

          {products.length === 0 ? (
            <EmptyState hasActiveFilters={Boolean(selectedSlugs.length || selectedBrands.length || selectedColors.length || maxPrice < priceCeiling)} searchTerm={searchTerm} />
          ) : (
            <div
              className={
                view === "grid"
                  ? "mt-6 grid grid-cols-2 gap-x-3 gap-y-6 sm:mt-8 sm:gap-6 lg:grid-cols-4"
                  : "mt-8 flex flex-col gap-5"
              }
            >
              {products.map((product) =>
                view === "grid" ? (
                  <ProductCard key={product.id} product={product} />
                ) : (
                  <ProductRow key={product.id} product={product} />
                )
              )}
            </div>
          )}

          <Pagination currentPage={page} totalPages={totalPages} baseParams={baseParams} />
        </div>
      </div>
    </main>
  );
}



function Breadcrumb({ title }: { title: string }) {
  return (
    <div>
      <nav className="flex items-center gap-2 text-sm text-black/60">
        <Link href="/" className="hover:text-black">
          Home
        </Link>
        <span>&gt;</span>
        <span className="text-black">{title}</span>
      </nav>
      <h1 className="mt-3 break-words text-3xl font-extrabold text-black sm:text-4xl">
        {title}
      </h1>
    </div>
  );
}

function EmptyState({ hasActiveFilters, searchTerm }: { hasActiveFilters: boolean; searchTerm: string }) {
  return (
    <div className="mt-16 rounded-xl border border-dashed border-black/15 py-16 text-center">
      <p className="text-sm font-medium text-black">
        {searchTerm ? `No products match “${searchTerm}”.` : hasActiveFilters ? "No products match these filters." : "No products are available yet."}
      </p>
      {(hasActiveFilters || searchTerm) && (
        <>
          <p className="mt-1 text-sm text-black/60">{searchTerm ? "Try a different search or browse the full catalog." : "Try widening your price range or clearing a category."}</p>
          <Link href="/category" className="mt-4 inline-flex rounded-lg bg-black px-4 py-2 text-sm font-medium text-white hover:bg-black/80">{searchTerm ? "Clear search and filters" : "Clear filters"}</Link>
        </>
      )}
    </div>
  );
}

function isNewProduct(createdAt: Date) {
  const fourteenDaysMs = 14 * 24 * 60 * 60 * 1000;
  const age = Date.now() - createdAt.getTime();
  return age >= 0 && age < fourteenDaysMs;
}

function formatPrice(price: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(price);
}

function ProductCard({ product }: { product: ProductWithRelations }) {
  const image = product.images[0];
  const soldOut = product.stock === 0;
  const badge = soldOut ? "SOLD OUT" : isNewProduct(product.createdAt) ? "NEW" : null;

  return (
    <Link href={`/products/${product.slug}`} className="group block">
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl bg-black/5">
        {badge && (
          <span
            className={`absolute left-3 top-3 z-10 rounded-md px-2.5 py-1 text-xs font-semibold ${
              badge === "NEW" ? "bg-black text-white" : "bg-rose-600 text-white"
            }`}
          >
            {badge}
          </span>
        )}

        {image ? (
          <Image
            src={image.url}
            alt={image.alt ?? product.name}
            fill
            className="object-contain p-3 transition duration-300 group-hover:scale-[1.02]"
            sizes="(min-width: 1024px) 270px, 45vw"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-xs text-black/40">
            No image
          </div>
        )}

        {soldOut && <div className="absolute inset-0 bg-white/50" />}

        <div className="absolute inset-x-0 bottom-0 translate-y-full bg-black py-3 text-center text-sm font-semibold text-white opacity-0 transition group-hover:translate-y-0 group-hover:opacity-100">
          View product
        </div>
      </div>

      <p className="mt-4 text-xs font-semibold tracking-wide text-black/60">
        {product.category.name.toUpperCase()}
      </p>
      <h3 className="mt-1 text-base font-semibold text-black">
        {product.name}
      </h3>
      <div className="mt-1 flex items-center justify-between">
        <span className="flex flex-wrap items-baseline gap-2 text-sm text-black/80">
          {formatPrice(product.price)}
          {product.compareAtPrice !== null && product.compareAtPrice > product.price && <span className="text-xs text-black/45 line-through">{formatPrice(product.compareAtPrice)}</span>}
        </span>
        {product.rating ? <span className="flex items-center gap-1 text-xs text-black/60"><StarIcon /> {product.rating.toFixed(1)}</span> : <span className="text-xs text-black/50">No reviews</span>}
      </div>
    </Link>
  );
}

function ProductRow({ product }: { product: ProductWithRelations }) {
  const image = product.images[0];

  return (
    <Link
  href={`/products/${product.slug}`}
  className="flex items-center gap-5 rounded-xl border border-black/10 p-3 transition hover:border-black/30"
>
      <div className="relative h-24 w-24 flex-shrink-0 overflow-hidden rounded-lg bg-black/5">
        {image ? (
          <Image
            src={image.url}
            alt={image.alt ?? product.name}
            fill
            className="object-contain p-1"
            sizes="96px"
          />
        ) : <div className="flex h-full items-center justify-center text-[10px] text-black/40">No image</div>}
      </div>
      <div className="flex-1">
        <p className="text-xs font-semibold tracking-wide text-black/60">
          {product.category.name.toUpperCase()}
        </p>
        <h3 className="mt-1 text-base font-semibold text-black">
          {product.name}
        </h3>
        <p className={`mt-1 text-xs ${product.stock > 0 ? "text-black/55" : "font-medium text-rose-700"}`}>
          {product.stock > 0 ? `${product.stock} in stock` : "Sold out"}
        </p>
      </div>
      <div className="text-right">
        <p className="text-sm text-black/80">{formatPrice(product.price)}</p>
        {product.compareAtPrice !== null && product.compareAtPrice > product.price && <p className="text-xs text-black/45 line-through">{formatPrice(product.compareAtPrice)}</p>}
        <p className="mt-1 flex items-center justify-end gap-1 text-xs text-black/60">
          {product.rating ? <><StarIcon /> {product.rating.toFixed(1)}</> : "No reviews"}
        </p>
      </div>
    </Link>
  );
}

function Pagination({
  currentPage,
  totalPages,
  baseParams,
}: {
  currentPage: number;
  totalPages: number;
  baseParams: SearchParams;
}) {
  if (totalPages <= 1) return null;

  const visiblePageCount = Math.min(totalPages, 5);
  const firstVisiblePage = Math.max(1, Math.min(currentPage - 2, totalPages - visiblePageCount + 1));
  const pages = Array.from({ length: visiblePageCount }, (_, index) => firstVisiblePage + index);

  function pageHref(page: number) {
    const query = new URLSearchParams();
    const category = firstParam(baseParams.category);
    const search = firstParam(baseParams.q);
    const brand = firstParam(baseParams.brand);
    const color = firstParam(baseParams.color);
    const maxPrice = firstParam(baseParams.maxPrice);
    const sort = firstParam(baseParams.sort);
    const view = firstParam(baseParams.view);
    if (category) query.set("category", category);
    if (search) query.set("q", search);
    if (brand) query.set("brand", brand);
    if (color) query.set("color", color);
    if (maxPrice) query.set("maxPrice", maxPrice);
    if (sort) query.set("sort", sort);
    if (view) query.set("view", view);
    query.set("page", String(page));
    return `?${query.toString()}`;
  }

  return (
    <div className="mt-12 flex items-center justify-center gap-2">
      {currentPage > 1 ? (
        <Link href={pageHref(currentPage - 1)} aria-label="Previous page" className="flex h-9 w-9 items-center justify-center rounded-lg border border-black/15 text-black/60 transition hover:border-black/40">&lsaquo;</Link>
      ) : <span aria-disabled="true" className="flex h-9 w-9 items-center justify-center rounded-lg border border-black/10 text-black/25">&lsaquo;</span>}

      {firstVisiblePage > 1 && <>
        <Link href={pageHref(1)} className="flex h-9 w-9 items-center justify-center rounded-lg border border-black/15 text-sm text-black/80">1</Link>
        {firstVisiblePage > 2 && <span className="px-1 text-black/40">…</span>}
      </>}

      {pages.map((page) => (
        <Link
          key={page}
          href={pageHref(page)}
          aria-current={currentPage === page ? "page" : undefined}
          className={`flex h-9 w-9 items-center justify-center rounded-lg text-sm font-medium transition ${
            currentPage === page
              ? "bg-black text-white"
              : "border border-black/15 text-black/80 hover:border-black/40"
          }`}
        >
          {page}
        </Link>
      ))}

      {firstVisiblePage + visiblePageCount - 1 < totalPages && <>
        {firstVisiblePage + visiblePageCount < totalPages && <span className="px-1 text-black/40">…</span>}
        <Link href={pageHref(totalPages)} className="flex h-9 w-9 items-center justify-center rounded-lg border border-black/15 text-sm text-black/80">{totalPages}</Link>
      </>}

      {currentPage < totalPages ? (
        <Link href={pageHref(currentPage + 1)} aria-label="Next page" className="flex h-9 w-9 items-center justify-center rounded-lg border border-black/15 text-black/60 transition hover:border-black/40">&rsaquo;</Link>
      ) : <span aria-disabled="true" className="flex h-9 w-9 items-center justify-center rounded-lg border border-black/10 text-black/25">&rsaquo;</span>}
    </div>
  );
}

function StarIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87L18.18 21 12 17.77 5.82 21 7 14.14l-5-4.87 6.91-1.01L12 2z" />
    </svg>
  );
}
