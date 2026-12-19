import Link from "next/link";
import type { ReactNode } from "react";

export default function PolicyPage({ title, introduction, children }: { title: string; introduction: string; children: ReactNode }) {
  return (
    <main className="min-h-[60vh] bg-slate-50 px-4 py-10 sm:px-6 sm:py-14">
      <article className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
        <Link href="/" className="text-sm font-semibold text-blue-700 hover:text-blue-900">PYNX</Link>
        <h1 className="mt-5 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">{title}</h1>
        <p className="mt-4 text-base leading-7 text-slate-600">{introduction}</p>
        <div className="policy-copy mt-8 space-y-7 text-sm leading-7 text-slate-700">{children}</div>
        <section className="mt-8 rounded-xl bg-slate-50 p-5 text-sm leading-6 text-slate-700">
          <h2 className="font-semibold text-slate-900">Seller and grievance contact</h2>
          <p className="mt-2">Seller: Sannik Pyne · Kolkata, West Bengal, India</p>
          <p>Customer care and grievance contact: Sannik Pyne</p>
          <p>Email: <a className="font-medium text-blue-700 underline" href="mailto:sannikpyne@gmail.com">sannikpyne@gmail.com</a></p>
          <p className="mt-2">Consumer complaints are acknowledged within 48 hours and addressed within one month.</p>
        </section>
        <p className="mt-10 border-t border-slate-200 pt-5 text-sm text-slate-600">Questions? Email <a className="font-semibold text-blue-700 underline underline-offset-2" href="mailto:sannikpyne@gmail.com">sannikpyne@gmail.com</a>.</p>
      </article>
    </main>
  );
}
