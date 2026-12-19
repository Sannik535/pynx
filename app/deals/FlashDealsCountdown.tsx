"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

function formatTime(totalSeconds: number) {
  const seconds = Math.max(totalSeconds, 0);
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainder = seconds % 60;
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${pad(hours)}:${pad(minutes)}:${pad(remainder)}`;
}

export function FlashDealsCountdown({ nextRefreshAt }: { nextRefreshAt: string }) {
  const router = useRouter();
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);

  useEffect(() => {
    let refreshRequested = false;
    const tick = () => {
      const remaining = Math.max(0, Math.ceil((Date.parse(nextRefreshAt) - Date.now()) / 1000));
      setSecondsLeft(remaining);
      if (remaining === 0 && !refreshRequested) {
        refreshRequested = true;
        router.refresh();
      }
    };

    const interval = window.setInterval(tick, 1000);
    tick();
    return () => window.clearInterval(interval);
  }, [nextRefreshAt, router]);

  return (
    <div className="flex items-center gap-2 text-sm font-medium text-rose-600" aria-live="polite">
      <ClockIcon />
      <span>Offers update in {secondsLeft === null ? "--:--:--" : formatTime(secondsLeft)}</span>
    </div>
  );
}

function ClockIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}
