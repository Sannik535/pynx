"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

type Category = { slug: string; name: string; productCount: number };

type FilterSidebarProps = {
  categories: Category[];
  brands: string[];
  colors: string[];
  selectedSlugs: string[];
  selectedBrands: string[];
  selectedColors: string[];
  maxPrice: number;
  priceCeiling: number;
  hasActiveFilters: boolean;
};

export function FilterSidebar({
  categories,
  brands,
  colors,
  selectedSlugs,
  selectedBrands,
  selectedColors,
  maxPrice,
  priceCeiling,
  hasActiveFilters,
}: FilterSidebarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [draftPrice, setDraftPrice] = useState({ base: maxPrice, value: maxPrice });
  const draftMaxPrice = draftPrice.base === maxPrice ? draftPrice.value : maxPrice;

  function navigate(params: URLSearchParams) {
    const query = params.toString();
    router.push(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }

  function updateParam(key: string, values: string[] | null) {
    const params = new URLSearchParams(searchParams.toString());

    if (!values || values.length === 0) {
      params.delete(key);
    } else {
      params.set(key, values.join(","));
    }

    // any filter change resets pagination
    params.delete("page");

    navigate(params);
  }

  function toggleCategory(slug: string) {
    const next = selectedSlugs.includes(slug)
      ? selectedSlugs.filter((s) => s !== slug)
      : [...selectedSlugs, slug];
    updateParam("category", next);
  }

  function setMaxPrice(value: number) {
    const params = new URLSearchParams(searchParams.toString());
    if (value >= priceCeiling) params.delete("maxPrice");
    else params.set("maxPrice", String(value));
    params.delete("page");
    navigate(params);
  }

  function clearFilters() {
    const params = new URLSearchParams(searchParams.toString());
    ["category", "brand", "color", "maxPrice", "page"].forEach((key) => params.delete(key));
    setDraftPrice({ base: priceCeiling, value: priceCeiling });
    navigate(params);
  }

  return (
    <aside className="text-black">
      <button
        type="button"
        onClick={() => setFiltersOpen((open) => !open)}
        aria-expanded={filtersOpen}
        className="mb-4 flex w-full items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 text-left text-sm font-semibold text-slate-900 shadow-sm lg:hidden"
      >
        <span>Filter products</span>
        <span className="text-blue-700">{filtersOpen ? "− Close" : "+ Open"}</span>
      </button>
      <div className={`${filtersOpen ? "block" : "hidden"} rounded-xl border border-slate-200 bg-slate-50 p-4 lg:block lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0`}>
      <FilterSection title="Products">
        <div className="flex flex-col gap-2">
          {categories.map((category) => (
            <label
              key={category.slug}
              className="flex items-center gap-2 text-sm text-black/80"
            >
              <input
                data-navigation-trigger
                type="checkbox"
                checked={selectedSlugs.includes(category.slug)}
                onChange={() => toggleCategory(category.slug)}
                className="h-4 w-4 rounded border-black/30 accent-black"
              />
              <span className="flex-1">{category.name}</span>
              <span className="text-xs text-black/45">{category.productCount}</span>
            </label>
          ))}
          {categories.length === 0 && (
            <p className="text-sm text-black/40">No categories</p>
          )}
        </div>
      </FilterSection>

      <FilterSection title="Brand">
        <SearchableMultiSelect
          placeholder="Search brands..."
          options={brands}
          selected={selectedBrands}
          onChange={(next) => updateParam("brand", next)}
        />
      </FilterSection>

      <FilterSection title="Colour">
        <SearchableMultiSelect
          placeholder="Search colours..."
          options={colors}
          selected={selectedColors}
          onChange={(next) => updateParam("color", next)}
        />
      </FilterSection>

      <FilterSection title="Price">
        <input
          type="range"
          aria-label="Maximum price"
          min={0}
          max={priceCeiling}
          step={Math.max(1, Math.ceil(priceCeiling / 1000))}
          value={draftMaxPrice}
          onChange={(e) => setDraftPrice({ base: maxPrice, value: Number(e.target.value) })}
          className="w-full accent-black"
        />
        <div className="mt-2 flex items-center justify-between text-xs text-black/60">
          <span>₹0</span>
          <span>{draftMaxPrice >= priceCeiling ? `₹${priceCeiling.toLocaleString("en-IN")}+` : `₹${draftMaxPrice.toLocaleString("en-IN")}`}</span>
        </div>
        {draftMaxPrice !== maxPrice && (
          <button type="button" data-navigation-trigger onClick={() => setMaxPrice(draftMaxPrice)} className="mt-3 rounded-md bg-black px-3 py-1.5 text-xs font-medium text-white hover:bg-black/80">
            Apply price
          </button>
        )}
      </FilterSection>

      {hasActiveFilters && (
        <button type="button" data-navigation-trigger onClick={clearFilters} className="text-sm font-medium text-blue-700 underline underline-offset-4 hover:text-blue-900">
          Clear all filters
        </button>
      )}
      </div>
    </aside>
  );
}

function FilterSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mb-8">
      <h3 className="mb-3 text-sm font-semibold text-black">{title}</h3>
      {children}
    </div>
  );
}

function SearchableMultiSelect({
  options,
  selected,
  onChange,
  placeholder,
}: {
  options: string[];
  selected: string[];
  onChange: (next: string[]) => void;
  placeholder: string;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }
      document.addEventListener("pointerdown", handleClickOutside);
      return () => document.removeEventListener("pointerdown", handleClickOutside);
  }, []);

  const filteredOptions = options.filter((option) =>
    option.toLowerCase().includes(query.toLowerCase())
  );

  function toggleOption(option: string) {
    const next = selected.includes(option)
      ? selected.filter((o) => o !== option)
      : [...selected, option];
    onChange(next);
  }

  function removeOption(option: string) {
    onChange(selected.filter((o) => o !== option));
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="listbox"
        className="flex w-full items-center justify-between rounded-lg border border-black/20 px-3 py-2 text-left text-sm text-black/80 hover:border-black/40"
      >
        <span>
          {selected.length === 0
            ? placeholder.replace("Search ", "Select ").replace("...", "")
            : `${selected.length} selected`}
        </span>
        <span className="text-black/40">▾</span>
      </button>

      {selected.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1">
          {selected.map((option) => (
            <span
              key={option}
              className="flex items-center gap-1 rounded-full bg-black/5 px-2 py-1 text-xs text-black/80"
            >
              {option}
              <button
                type="button"
                data-navigation-trigger
                onClick={() => removeOption(option)}
                aria-label={`Remove ${option}`}
                className="text-black/40 hover:text-black"
              >
                &times;
              </button>
            </span>
          ))}
        </div>
      )}

      {open && (
        <div className="absolute z-20 mt-1 w-full rounded-lg border border-black/15 bg-white shadow-lg">
          <input
            type="text"
            aria-label={placeholder}
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={placeholder}
            className="w-full border-b border-black/10 px-3 py-2 text-sm text-black outline-none placeholder:text-black/40"
          />
          <div className="max-h-56 overflow-y-auto py-1">
            {filteredOptions.length === 0 ? (
              <p className="px-3 py-2 text-sm text-black/40">No matches</p>
            ) : (
              filteredOptions.map((option) => (
                <label
                  key={option}
                  className="flex cursor-pointer items-center gap-2 px-3 py-2 text-sm text-black/80 hover:bg-black/5"
                >
                  <input
                    data-navigation-trigger
                    type="checkbox"
                    checked={selected.includes(option)}
                    onChange={() => toggleOption(option)}
                    className="h-4 w-4 rounded border-black/30 accent-black"
                  />
                  {option}
                </label>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
