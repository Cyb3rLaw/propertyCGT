import { useMemo, useState } from "react";
import type { CGTMethod, Property, TaxpayerProfile } from "./types";
import { computePortfolio } from "./cgt";
import { emptyAddress } from "./address";
import PropertyCard from "./components/PropertyCard";
import PortfolioSummary from "./components/PortfolioSummary";
import ExportMenu from "./components/ExportMenu";
import SourcesPanel from "./components/SourcesPanel";
import { APP_AUTHOR } from "./sources";

const uid = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2);

const newProperty = (): Property => ({
  id: uid(),
  nickname: "",
  address: emptyAddress(),
  purchaseDate: "",
  purchasePrice: 0,
  saleDate: "",
  salePrice: 0,
  acquisitionCosts: [],
  capitalImprovements: [],
  disposalCosts: [],
  capitalWorksDeductions: 0,
  otherCostBaseReductions: 0,
  wasMainResidence: false,
  mainResidenceExemptionPct: 0,
  ownershipShare: 1,
});

const demoProperty = (): Property => ({
  id: uid(),
  nickname: "Property",
  address: {
    street: "12 Sunshine Avenue",
    suburb: "Bondi",
    state: "NSW",
    postcode: "2026",
    country: "Australia",
  },
  purchaseDate: "2018-03-15",
  purchasePrice: 850000,
  saleDate: "2025-06-20",
  salePrice: 1450000,
  acquisitionCosts: [
    { id: uid(), label: "Stamp duty", amount: 33990 },
    { id: uid(), label: "Legal / conveyancing fees", amount: 1800 },
  ],
  capitalImprovements: [
    { id: uid(), label: "Kitchen upgrade", amount: 28000 },
  ],
  disposalCosts: [
    { id: uid(), label: "Agent's commission", amount: 29000 },
    { id: uid(), label: "Legal fees on sale", amount: 1500 },
  ],
  capitalWorksDeductions: 12000,
  otherCostBaseReductions: 0,
  wasMainResidence: false,
  mainResidenceExemptionPct: 0,
  ownershipShare: 1,
});

export default function App() {
  const [taxpayer, setTaxpayer] = useState<TaxpayerProfile>({
    annualIncome: 120000,
    includeMedicare: true,
    carriedLosses: 0,
    method: "discount",
  });
  const [properties, setProperties] = useState<Property[]>([demoProperty()]);

  const result = useMemo(
    () => computePortfolio(properties, taxpayer),
    [properties, taxpayer],
  );

  const update = (p: Property) =>
    setProperties((prev) => prev.map((x) => (x.id === p.id ? p : x)));
  const remove = (id: string) =>
    setProperties((prev) => prev.filter((x) => x.id !== id));
  const add = () => setProperties((prev) => [...prev, newProperty()]);
  const reset = () => setProperties([newProperty()]);

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-white">
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 12 12 3l9 9" />
                <path d="M5 10v10h14V10" />
              </svg>
            </div>
            <div>
              <h1 className="text-sm font-bold text-slate-900">
                Property CGT
              </h1>
              <p className="text-[10px] text-slate-500">Australian resident calculator</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <MethodToggle
              value={taxpayer.method}
              onChange={(m) => setTaxpayer({ ...taxpayer, method: m })}
            />
            <button
              onClick={reset}
              className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
            >
              Reset
            </button>
            <ExportMenu
              properties={properties}
              taxpayer={taxpayer}
              result={result}
            />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-5 sm:px-6 sm:py-8">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-5">
          {/* Inputs */}
          <div className="space-y-4 lg:col-span-3">
            {/* Properties */}
            <div className="space-y-3">
              {properties.map((p, i) => (
                <PropertyCard
                  key={p.id}
                  property={p}
                  index={i}
                  method={taxpayer.method}
                  onChange={update}
                  onRemove={() => remove(p.id)}
                />
              ))}

              <button
                onClick={add}
                className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-slate-300 bg-white px-4 py-3 text-xs font-semibold text-slate-600 transition hover:border-slate-400 hover:text-slate-900"
              >
                <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 5v14M5 12h14" />
                </svg>
                Add another property
              </button>
            </div>

            <SourcesPanel method={taxpayer.method} />
          </div>

          {/* Results */}
          <div className="lg:col-span-2">
            <PortfolioSummary result={result} taxpayer={taxpayer} />
          </div>
        </div>
      </main>

      <footer className="mx-auto max-w-6xl px-4 pb-8 pt-2 text-center">
        <div className="text-[10px] text-slate-400">
          Estimate only · not financial or tax advice ·{" "}
          {taxpayer.method === "indexation"
            ? "Indexation method (post-1 Jul 2027 regime)"
            : "50% discount method (current rules)"}
        </div>
        <div className="mt-1 text-[10px] font-medium text-slate-500">
          Built &amp; concept by{" "}
          <span className="font-semibold text-slate-700">{APP_AUTHOR}</span>
        </div>
      </footer>
    </div>
  );
}

function MethodToggle({
  value,
  onChange,
}: {
  value: CGTMethod;
  onChange: (m: CGTMethod) => void;
}) {
  const opts: { v: CGTMethod; label: string; sub: string }[] = [
    { v: "discount", label: "Discount", sub: "Current" },
    { v: "indexation", label: "Indexation", sub: "From Jul 2027" },
  ];
  return (
    <div
      className="flex rounded-lg bg-slate-100 p-0.5"
      role="tablist"
      aria-label="Calculation method"
    >
      {opts.map((o) => {
        const active = value === o.v;
        return (
          <button
            key={o.v}
            onClick={() => onChange(o.v)}
            className={`relative rounded-md px-2.5 py-1 text-[11px] font-semibold transition ${
              active
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-500 hover:text-slate-700"
            }`}
            title={`${o.label} method – ${o.sub}`}
          >
            {o.label}
            <span
              className={`ml-1 text-[9px] font-medium ${
                active ? "text-slate-400" : "text-slate-400"
              }`}
            >
              · {o.sub}
            </span>
          </button>
        );
      })}
    </div>
  );
}


