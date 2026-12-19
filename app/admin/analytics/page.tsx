import { adminApi } from "@/lib/admin-api";

type Analytics = {
  currentOrders: number;
  currentOrderValue: number;
  previousOrders: number;
  previousOrderValue: number;
  daily: Array<{ date: string; orders: number; orderValue: number }>;
  topProducts: Array<{ productName: string; units: number; orderValue: number }>;
};
const inr = (value: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value);
function changeLabel(current: number, previous: number) {
  if (previous === 0) return current > 0 ? "New this week" : "No change";
  const percent = Math.round(((current - previous) / previous) * 100);
  return `${percent > 0 ? "+" : ""}${percent}% vs previous 7 days`;
}

export default async function AdminAnalyticsPage() {
  const data = await adminApi<Analytics>("/api/admin/analytics");
  const peak = Math.max(1, ...data.daily.map((day) => day.orderValue));
  return <main className="px-4 py-6 sm:px-8 sm:py-8">
    <div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-700">Store performance</p><h1 className="mt-2 text-2xl font-semibold text-slate-950">Analytics</h1><p className="mt-1 text-sm text-slate-600">Order activity from the last 7 days compared with the prior 7 days.</p></div>
    <div className="mt-6 grid gap-4 sm:grid-cols-2">
      <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><p className="text-sm font-medium text-slate-500">Orders placed</p><p className="mt-2 text-3xl font-bold text-slate-950">{data.currentOrders}</p><p className="mt-2 text-xs text-slate-500">{changeLabel(data.currentOrders, data.previousOrders)}</p></article>
      <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><p className="text-sm font-medium text-slate-500">Order value</p><p className="mt-2 text-3xl font-bold text-slate-950">{inr(data.currentOrderValue)}</p><p className="mt-2 text-xs text-slate-500">{changeLabel(data.currentOrderValue, data.previousOrderValue)} · COD orders, not collected payments</p></article>
    </div>
    <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"><div className="flex flex-wrap items-end justify-between gap-3"><div><h2 className="font-semibold text-slate-950">Daily order value</h2><p className="mt-1 text-xs text-slate-500">UTC calendar days · cancelled orders excluded</p></div><span className="text-xs font-medium text-slate-500">Last 7 days</span></div>
      <div className="mt-7 grid h-52 grid-cols-7 items-end gap-2 sm:gap-4">{data.daily.map((day) => { const percent = day.orderValue > 0 ? Math.max(8, Math.round(day.orderValue / peak * 100)) : 2; return <div key={day.date} className="flex h-full min-w-0 flex-col items-center justify-end gap-2"><span className="max-w-full truncate text-[10px] text-slate-500 sm:text-xs">{day.orderValue ? inr(day.orderValue) : "—"}</span><div className="flex h-36 w-full items-end rounded-t-md bg-slate-50"><div title={`${day.orders} orders · ${inr(day.orderValue)}`} className="w-full rounded-t-md bg-gradient-to-t from-blue-700 to-sky-400 transition-all" style={{ height: `${percent}%` }} /></div><time dateTime={day.date} className="text-[10px] text-slate-500 sm:text-xs">{new Date(`${day.date}T00:00:00Z`).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "UTC" })}</time></div>; })}</div>
    </section>
    <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"><div className="border-b border-slate-100 px-5 py-4"><h2 className="font-semibold text-slate-950">Best-selling products</h2><p className="mt-1 text-xs text-slate-500">Ranked by units in non-cancelled orders during the last 7 days.</p></div>{data.topProducts.length ? <div className="overflow-x-auto"><table className="w-full min-w-[520px] text-sm"><thead><tr className="text-left text-xs text-slate-500"><th className="px-5 py-3">Product</th><th className="px-5 py-3">Units</th><th className="px-5 py-3 text-right">Order value</th></tr></thead><tbody>{data.topProducts.map((product) => <tr key={product.productName} className="border-t border-slate-100"><td className="px-5 py-3 font-medium text-slate-800">{product.productName}</td><td className="px-5 py-3 text-slate-600">{product.units}</td><td className="px-5 py-3 text-right text-slate-700">{inr(product.orderValue)}</td></tr>)}</tbody></table></div> : <p className="px-5 py-8 text-sm text-slate-500">No non-cancelled orders in this period yet. Sales activity will appear here after your first orders.</p>}</section>
    <p className="mt-4 text-xs leading-5 text-slate-500">Analytics use order records only. Page views and add-to-cart activity are not tracked. Order value is not payment settlement; all orders are cash on delivery.</p>
  </main>;
}
