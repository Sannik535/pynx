"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

const START_EVENT = "pynx:navigation-start";

export function startNavigationProgress() {
  if (typeof window !== "undefined") window.dispatchEvent(new Event(START_EVENT));
}

export default function NavigationProgress() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const search = searchParams.toString();
  const isAdmin = pathname === "/admin" || pathname.startsWith("/admin/");
  const [visible, setVisible] = useState(false);
  const pending = useRef(false);
  const showTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const safetyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimers = useCallback(() => {
    if (showTimer.current) clearTimeout(showTimer.current);
    if (safetyTimer.current) clearTimeout(safetyTimer.current);
    showTimer.current = null;
    safetyTimer.current = null;
  }, []);

  const finishNavigation = useCallback(() => {
    pending.current = false;
    clearTimers();
    setVisible(false);
  }, [clearTimers]);

  useEffect(() => {
    const beginNavigation = () => {
      pending.current = true;
      clearTimers();
      showTimer.current = setTimeout(() => setVisible(true), 120);
      safetyTimer.current = setTimeout(finishNavigation, 20_000);
    };

    function handleClick(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const target = event.target instanceof Element ? event.target : null;
      if (!target) return;

      if (target.closest("[data-navigation-trigger]")) {
        beginNavigation();
        return;
      }

      const anchor = target.closest<HTMLAnchorElement>("a[href]");
      if (!anchor || anchor.hasAttribute("download") || anchor.target === "_blank" || anchor.getAttribute("aria-disabled") === "true") return;

      const destination = new URL(anchor.href, window.location.href);
      if (destination.origin !== window.location.origin) return;
      if (destination.pathname === window.location.pathname && destination.search === window.location.search) return;
      beginNavigation();
    }

    document.addEventListener("click", handleClick, true);
    window.addEventListener(START_EVENT, beginNavigation);
    return () => {
      document.removeEventListener("click", handleClick, true);
      window.removeEventListener(START_EVENT, beginNavigation);
      clearTimers();
    };
  }, [clearTimers, finishNavigation]);

  useEffect(() => {
    if (!pending.current) return;
    pending.current = false;
    clearTimers();
    setVisible(false);
  }, [pathname, search, clearTimers]);

  if (!visible) return null;

  if (isAdmin) {
    return (
      <div role="status" aria-live="polite" aria-label="Loading admin page" className="fixed inset-x-0 top-0 z-[120] h-1 overflow-hidden bg-blue-100">
        <span aria-hidden="true" className="admin-navigation-progress absolute inset-y-0 left-0 w-[32%] rounded-full bg-blue-600" />
        <span className="sr-only">Loading admin page…</span>
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading page"
      className="fixed right-4 top-20 z-[100] flex items-center gap-2 rounded-full border border-slate-200 bg-white/95 px-3 py-2 text-xs font-medium text-slate-700 shadow-lg backdrop-blur"
    >
      <span aria-hidden="true" className="h-4 w-4 animate-spin rounded-full border-2 border-blue-200 border-t-blue-600 motion-reduce:animate-pulse" />
      <span>Loading…</span>
    </div>
  );
}
