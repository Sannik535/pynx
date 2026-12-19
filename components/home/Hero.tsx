import Link from "next/link";

interface HeroProps {
  backgroundImage?: string;
}

export default function Hero({ backgroundImage = "/images/hero-bg.jpg" }: HeroProps) {
  return (
    <section
      aria-labelledby="home-hero-title"
      className="relative isolate flex min-h-[620px] w-full items-center overflow-hidden bg-slate-950 sm:min-h-[min(720px,calc(100svh-5rem))]"
      style={{
        backgroundImage: backgroundImage ? `url(${backgroundImage})` : undefined,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundAttachment: "scroll",
      }}
    >
      <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(90deg,rgba(3,10,26,0.88)_0%,rgba(7,17,39,0.72)_42%,rgba(7,17,39,0.24)_100%)]" />
      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-slate-950/45 via-transparent to-slate-950/10" />
      <div aria-hidden="true" className="absolute -left-32 top-1/4 h-80 w-80 rounded-full bg-blue-600/20 blur-3xl" />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 py-16 sm:px-8 lg:px-12">
        <div className="max-w-2xl">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-300/30 bg-slate-950/35 px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] text-blue-200 shadow-sm backdrop-blur-sm">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-blue-400 shadow-[0_0_12px_rgba(96,165,250,0.9)]" />
            Curated tech for what&apos;s next
          </div>

          <h1 id="home-hero-title" className="text-[clamp(2.8rem,8vw,5.8rem)] font-extrabold leading-[0.96] tracking-[-0.055em] text-white drop-shadow sm:text-7xl lg:text-8xl">
            POWER YOUR
            <span className="mt-2 block bg-gradient-to-r from-blue-300 via-sky-400 to-cyan-200 bg-clip-text text-transparent">DIGITAL WORLD</span>
          </h1>

          <p className="mt-6 max-w-xl text-base leading-7 text-slate-100 drop-shadow sm:mt-7 sm:text-lg sm:leading-8">
            Discover performance-focused computing, audio, gaming and everyday tech selected for what&apos;s next.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:mt-9 sm:flex-row sm:gap-4">
            <Link href="/products" className="inline-flex min-h-12 items-center justify-center rounded-xl bg-blue-600 px-7 py-3 text-center text-sm font-bold text-white shadow-lg shadow-blue-950/30 transition duration-200 hover:-translate-y-0.5 hover:bg-blue-500 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 sm:px-8">
              SHOP NOW
            </Link>
            <Link href="/category" className="inline-flex min-h-12 items-center justify-center rounded-xl border border-white/50 bg-white/10 px-7 py-3 text-center text-sm font-bold text-white backdrop-blur-sm transition duration-200 hover:-translate-y-0.5 hover:border-white hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 sm:px-8">
              EXPLORE CATEGORIES
            </Link>
          </div>
        </div>
      </div>
      <div aria-hidden="true" className="pointer-events-none absolute bottom-0 left-0 right-0 h-28 bg-gradient-to-t from-slate-950/45 to-transparent" />
    </section>
  );
}
