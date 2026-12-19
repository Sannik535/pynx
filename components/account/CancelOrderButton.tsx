"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function CancelOrderButton({ orderId }: { orderId: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function cancelOrder() {
    if (!window.confirm("Cancel this order? Its items will be returned to available stock.")) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/customer-auth/orders/${encodeURIComponent(orderId)}/cancel`, { method: "POST" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Unable to cancel this order.");
      router.refresh();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to cancel this order.");
      setBusy(false);
    }
  }
  return <div className="mt-5">{error && <p role="alert" className="mb-2 text-sm text-red-700">{error}</p>}<button type="button" onClick={cancelOrder} disabled={busy} className="rounded-lg border border-rose-200 bg-white px-4 py-2 text-sm font-semibold text-rose-700 transition hover:bg-rose-50 disabled:opacity-60">{busy ? "Cancelling…" : "Cancel order"}</button><p className="mt-2 text-xs text-slate-500">Available before the order starts processing.</p></div>;
}
