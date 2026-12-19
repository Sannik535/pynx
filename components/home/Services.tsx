import { Gem, RotateCcw, ShieldCheck, Truck } from "lucide-react";

interface Service {
  id: string;
  title: string;
  description: string;
  icon: typeof Gem;
  tone: string;
}

interface ServicesProps {
  services?: Service[];
}

const defaultServices: Service[] = [
  {
    id: '1',
    title: "THOUGHTFULLY SELECTED",
    description: "Tech and accessories chosen for useful features and dependable performance.",
    icon: Gem,
    tone: "bg-sky-50 text-sky-700 ring-sky-100",
  },
  {
    id: '2',
    title: "DELIVERY THAT'S CLEAR",
    description: "Free delivery on orders over ₹300. Shipping details appear at checkout.",
    icon: Truck,
    tone: "bg-indigo-50 text-indigo-700 ring-indigo-100",
  },
  {
    id: '3',
    title: "PROTECTED CHECKOUT",
    description: "Your account and checkout use a secure connection to protect your details.",
    icon: ShieldCheck,
    tone: "bg-emerald-50 text-emerald-700 ring-emerald-100",
  },
  {
    id: '4',
    title: "WARRANTY DETAILS",
    description: "Check each product listing for its warranty coverage and support information.",
    icon: RotateCcw,
    tone: "bg-amber-50 text-amber-700 ring-amber-100",
  },
];

export default function Services({ services = defaultServices }: ServicesProps) {
  return (
    <section aria-label="Shopping with PYNX" className="w-full border-y border-slate-200/80 bg-slate-50 px-4 py-10 sm:px-8 sm:py-14 lg:px-12">
      <div className="mx-auto max-w-7xl">
        <div className="mb-6 flex items-end justify-between gap-4 sm:mb-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-600">The PYNX standard</p>
            <h2 className="mt-2 text-xl font-semibold tracking-tight text-slate-950 sm:text-2xl">A better way to shop tech</h2>
          </div>
          <span className="hidden rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-500 sm:inline-flex">Shop with confidence</span>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {services.map(({ id, title, description, icon: Icon, tone }) => (
            <article key={id} className="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-blue-200 hover:shadow-md sm:p-6">
              <div className={`mb-5 flex h-12 w-12 items-center justify-center rounded-xl ring-1 transition-transform duration-200 group-hover:scale-105 ${tone}`}>
                <Icon aria-hidden="true" size={22} strokeWidth={1.8} />
              </div>
              <h3 className="text-xs font-bold tracking-[0.12em] text-slate-900">{title}</h3>
              <p className="mt-2.5 text-sm leading-6 text-slate-600">{description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
