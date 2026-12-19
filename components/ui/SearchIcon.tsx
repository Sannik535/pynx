import { useEffect, useRef, useState } from "react";

export default function SearchIcon() {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isSearchOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsSearchOpen(false);
    };
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [isSearchOpen]);

  const handleSearchToggle = () => {
    setIsSearchOpen(!isSearchOpen);
    if (!isSearchOpen) window.setTimeout(() => inputRef.current?.focus(), 0);
  };

  return (
    <div className="relative">
      {/* Search Button */}
      <button
        onClick={handleSearchToggle}
        className="text-gray-800 hover:text-blue-600 transition duration-300 p-2"
        aria-label="Search"
      >
        <svg
          className="w-6 h-6"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
          />
        </svg>
      </button>

      {/* Search Modal/Overlay */}
      {isSearchOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/50 z-40"
            onClick={handleSearchToggle}
          ></div>

          {/* Search Box */}
          <div role="dialog" aria-modal="true" aria-label="Search products" className="fixed inset-x-4 top-20 z-50 w-auto sm:absolute sm:inset-x-auto sm:right-0 sm:top-12 sm:w-96">
            <form action="/category" method="get" role="search" className="relative">
              <input
                ref={inputRef}
                name="q"
                type="text"
                placeholder="Search products..."
                autoComplete="off"
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 pr-12 text-slate-900 shadow-xl outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                autoFocus
              />
              <button
                type="submit"
                aria-label="Search products"
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-2 text-blue-600 hover:bg-blue-50 hover:text-blue-700"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
              </button>
            </form>

          </div>
        </>
      )}
    </div>
  );
}
