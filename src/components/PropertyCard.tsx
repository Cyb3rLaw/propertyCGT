import { useState } from "react";
import type { CGTMethod, CostItem, Property } from "../types";
import {
  ACQUISITION_PRESETS,
  DISPOSAL_PRESETS,
  IMPROVEMENT_PRESETS,
  computeProperty,
  daysBetween,
  fmtAUD,
} from "../cgt";
import { AU_STATES } from "../address";
import NumberInput from "./NumberInput";

interface Props {
  property: Property;
  index: number;
  method: CGTMethod;
  onChange: (p: Property) => void;
  onRemove: () => void;
}

const uid = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2);

export default function PropertyCard({
  property,
  index,
  method,
  onChange,
  onRemove,
}: Props) {
  const isIndex = method === "indexation";
  const set = <K extends keyof Property>(key: K, value: Property[K]) =>
    onChange({ ...property, [key]: value });
  const setAddr = <K extends keyof Property["address"]>(
    key: K,
    value: Property["address"][K],
  ) => onChange({ ...property, address: { ...property.address, [key]: value } });

  const [showAdvanced, setShowAdvanced] = useState(false);
  const result = computeProperty(property);
  const days = daysBetween(property.purchaseDate, property.saleDate);
  const years = days / 365.25;
  const eligible = days >= 365;

  return (
    <section className="rounded-2xl border border-slate-200 bg-white">
      {/* ── Header ──────────────────────────────────── */}
      <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-3">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-xs font-semibold text-slate-600">
          {index + 1}
        </span>
        <input
          value={property.nickname}
          onChange={(e) => set("nickname", e.target.value)}
          placeholder="Property name"
          className="min-w-0 flex-1 border-0 bg-transparent text-sm font-semibold text-slate-900 placeholder:text-slate-400 focus:outline-none"
        />
        <GainPill
          gain={isIndex ? result.realGain : result.grossGain}
          isLoss={result.isLoss}
          eligible={eligible}
          hasDates={days > 0}
        />
        <button
          onClick={onRemove}
          className="rounded-md p-1.5 text-slate-300 transition hover:bg-rose-50 hover:text-rose-500"
          aria-label="Remove"
        >
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div className="space-y-4 p-4">
        {/* ── Address (compact, single line) ─────────── */}
        <div className="grid grid-cols-12 gap-2">
          <input
            value={property.address.street}
            onChange={(e) => setAddr("street", e.target.value)}
            placeholder="Street address"
            className="col-span-12 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm placeholder:text-slate-400 focus:border-indigo-300 focus:outline-none focus:ring-1 focus:ring-indigo-200 sm:col-span-6"
          />
          <input
            value={property.address.suburb}
            onChange={(e) => setAddr("suburb", e.target.value)}
            placeholder="Suburb"
            className="col-span-6 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm placeholder:text-slate-400 focus:border-indigo-300 focus:outline-none focus:ring-1 focus:ring-indigo-200 sm:col-span-3"
          />
          <select
            value={property.address.state}
            onChange={(e) => setAddr("state", e.target.value)}
            className="col-span-3 rounded-lg border border-slate-200 bg-white px-2 py-2 text-sm focus:border-indigo-300 focus:outline-none focus:ring-1 focus:ring-indigo-200 sm:col-span-2"
          >
            <option value="">State</option>
            {AU_STATES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <input
            value={property.address.postcode}
            onChange={(e) => setAddr("postcode", e.target.value)}
            placeholder="Postcode"
            inputMode="numeric"
            maxLength={4}
            className="col-span-3 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm placeholder:text-slate-400 focus:border-indigo-300 focus:outline-none focus:ring-1 focus:ring-indigo-200 sm:col-span-1"
          />
        </div>

        {/* ── Purchase / Sale ─────────────────────────── */}
        <div className="grid grid-cols-2 gap-2">
          <Pair label="Purchased" color="emerald">
            <input
              type="date"
              value={property.purchaseDate}
              onChange={(e) => set("purchaseDate", e.target.value)}
              className="w-full rounded-md border border-slate-200 bg-white px-2 py-1.5 text-xs focus:border-emerald-300 focus:outline-none focus:ring-1 focus:ring-emerald-200"
            />
            <NumberInput
              value={property.purchasePrice}
              onChange={(v) => set("purchasePrice", v)}
              prefix="$"
            />
          </Pair>
          <Pair label="Sold" color="indigo">
            <input
              type="date"
              value={property.saleDate}
              onChange={(e) => set("saleDate", e.target.value)}
              className="w-full rounded-md border border-slate-200 bg-white px-2 py-1.5 text-xs focus:border-indigo-300 focus:outline-none focus:ring-1 focus:ring-indigo-200"
            />
            <NumberInput
              value={property.salePrice}
              onChange={(v) => set("salePrice", v)}
              prefix="$"
            />
          </Pair>
        </div>

        {/* ── Cost-base quick add ─────────────────────── */}
        <QuickCosts
          label="Acquisition costs"
          accent="emerald"
          presets={ACQUISITION_PRESETS}
          items={property.acquisitionCosts}
          onChange={(v) => set("acquisitionCosts", v)}
        />
        <QuickCosts
          label="Capital improvements"
          accent="violet"
          presets={IMPROVEMENT_PRESETS}
          items={property.capitalImprovements}
          onChange={(v) => set("capitalImprovements", v)}
        />
        <QuickCosts
          label="Selling costs"
          accent="amber"
          presets={DISPOSAL_PRESETS}
          items={property.disposalCosts}
          onChange={(v) => set("disposalCosts", v)}
        />

        {/* ── Advanced toggle ─────────────────────────── */}
        <button
          onClick={() => setShowAdvanced((s) => !s)}
          className="flex w-full items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-100"
        >
          <span>Advanced (reductions, ownership share, PPOR)</span>
          <svg
            className={`h-3.5 w-3.5 transition ${showAdvanced ? "rotate-180" : ""}`}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </button>

        {showAdvanced && (
          <div className="grid grid-cols-1 gap-3 rounded-xl bg-slate-50 p-3 sm:grid-cols-2">
            <Mini label="Capital works deductions" hint="Div 43 claimed">
              <NumberInput
                value={property.capitalWorksDeductions}
                onChange={(v) => set("capitalWorksDeductions", v)}
                prefix="$"
              />
            </Mini>
            <Mini label="Other reductions">
              <NumberInput
                value={property.otherCostBaseReductions}
                onChange={(v) => set("otherCostBaseReductions", v)}
                prefix="$"
              />
            </Mini>
            <Mini label="Your ownership %">
              <div className="flex items-center rounded-lg border border-slate-200 bg-white px-2 py-1.5">
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={Math.round((property.ownershipShare || 1) * 100)}
                  onChange={(e) =>
                    set(
                      "ownershipShare",
                      Math.max(0.01, Math.min(1, Number(e.target.value) / 100)),
                    )
                  }
                  className="w-full bg-transparent text-right text-sm tabular-nums focus:outline-none"
                />
                <span className="pl-1 text-xs text-slate-400">%</span>
              </div>
            </Mini>
            <Mini label="Main-residence exemption">
              <label className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs">
                <input
                  type="checkbox"
                  checked={property.wasMainResidence}
                  onChange={(e) => set("wasMainResidence", e.target.checked)}
                  className="h-3.5 w-3.5 rounded border-slate-300 text-indigo-600"
                />
                <span className="flex-1">PPOR for part of period</span>
                {property.wasMainResidence && (
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={property.mainResidenceExemptionPct}
                    onChange={(e) =>
                      set("mainResidenceExemptionPct", Number(e.target.value))
                    }
                    className="w-12 rounded border border-slate-200 px-1 text-right tabular-nums focus:outline-none"
                  />
                )}
                {property.wasMainResidence && (
                  <span className="text-slate-400">%</span>
                )}
              </label>
            </Mini>
          </div>
        )}

        {/* ── Summary footer ──────────────────────────── */}
        {days > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 px-4 py-2.5 text-xs">
            <div className="flex items-center gap-3 text-slate-600">
              <span>
                Held <strong className="text-slate-900">{years.toFixed(1)} yrs</strong>
              </span>
              <span className="text-slate-300">·</span>
              {isIndex ? (
                <span>
                  Indexed cost base{" "}
                  <strong className="text-slate-900">
                    {fmtAUD(result.indexedCostBase)}
                  </strong>
                  <span className="ml-1 text-[10px] text-amber-600">
                    (×{result.indexationFactor.toFixed(3)})
                  </span>
                </span>
              ) : (
                <span>
                  Cost base{" "}
                  <strong className="text-slate-900">
                    {fmtAUD(result.costBase)}
                  </strong>
                </span>
              )}
            </div>
            <div className="flex items-center gap-3">
              {isIndex ? (
                eligible ? (
                  <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-700">
                    CPI indexed
                  </span>
                ) : (
                  <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                    No indexation (under 12 mo)
                  </span>
                )
              ) : (
                result.discountEligible && (
                  <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                    50% discount
                  </span>
                )
              )}
              <span className="text-slate-600">
                Assessable{" "}
                <strong className="text-indigo-700">
                  {fmtAUD(
                    isIndex ? result.indexedAssessable : result.discountedGain,
                  )}
                </strong>
              </span>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

/* ───────────────── helpers ───────────────── */

function GainPill({
  gain,
  isLoss,
  eligible,
  hasDates,
}: {
  gain: number;
  isLoss: boolean;
  eligible: boolean;
  hasDates: boolean;
}) {
  if (!hasDates || gain === 0) return null;
  return (
    <span
      className={`rounded-full px-2.5 py-1 text-xs font-semibold tabular-nums ${
        isLoss
          ? "bg-rose-50 text-rose-700"
          : eligible
            ? "bg-emerald-50 text-emerald-700"
            : "bg-amber-50 text-amber-700"
      }`}
    >
      {isLoss ? "−" : "+"}
      {fmtAUD(Math.abs(gain))}
    </span>
  );
}

function Pair({
  label,
  color,
  children,
}: {
  label: string;
  color: "emerald" | "indigo";
  children: React.ReactNode;
}) {
  const dot = color === "emerald" ? "bg-emerald-500" : "bg-indigo-500";
  return (
    <div className="space-y-1.5">
      <div className="flex items-center gap-1.5">
        <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />
        <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
          {label}
        </span>
      </div>
      <div className="space-y-1.5">{children}</div>
    </div>
  );
}

function Mini({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-[11px] font-medium text-slate-600">
        {label}
        {hint && <span className="ml-1 text-slate-400">· {hint}</span>}
      </span>
      {children}
    </label>
  );
}

/* ───────────────── Quick-add cost rows ───────────────── */

const ACCENT_BG: Record<string, string> = {
  emerald: "text-emerald-700",
  violet: "text-violet-700",
  amber: "text-amber-700",
};

function QuickCosts({
  label,
  accent,
  presets,
  items,
  onChange,
}: {
  label: string;
  accent: "emerald" | "violet" | "amber";
  presets: { label: string; hint?: string }[];
  items: CostItem[];
  onChange: (items: CostItem[]) => void;
}) {
  const total = items.reduce((s, i) => s + (i.amount || 0), 0);
  const used = new Set(items.map((i) => i.label));
  const remainingPresets = presets.filter((p) => !used.has(p.label));

  const add = (label = "") =>
    onChange([...items, { id: uid(), label, amount: 0 }]);
  const update = (id: string, patch: Partial<CostItem>) =>
    onChange(items.map((x) => (x.id === id ? { ...x, ...patch } : x)));
  const remove = (id: string) => onChange(items.filter((x) => x.id !== id));

  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <span className={`text-[11px] font-semibold uppercase tracking-wide ${ACCENT_BG[accent]}`}>
          {label}
        </span>
        <span className="text-[11px] tabular-nums text-slate-500">
          {fmtAUD(total)}
        </span>
      </div>

      {items.length > 0 && (
        <div className="mb-1.5 space-y-1">
          {items.map((it) => (
            <div key={it.id} className="flex items-center gap-1.5">
              <input
                value={it.label}
                onChange={(e) => update(it.id, { label: e.target.value })}
                placeholder="Description"
                className="min-w-0 flex-1 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs placeholder:text-slate-300 focus:border-indigo-300 focus:outline-none focus:ring-1 focus:ring-indigo-200"
              />
              <div className="w-28 sm:w-32">
                <NumberInput
                  value={it.amount}
                  onChange={(v) => update(it.id, { amount: v })}
                  prefix="$"
                />
              </div>
              <button
                onClick={() => remove(it.id)}
                className="rounded p-1 text-slate-300 hover:bg-rose-50 hover:text-rose-500"
                aria-label="Remove"
              >
                <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="flex flex-wrap gap-1">
        {remainingPresets.map((p) => (
          <button
            key={p.label}
            onClick={() => add(p.label)}
            title={p.hint}
            className="rounded-md bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-600 transition hover:bg-slate-200 hover:text-slate-900"
          >
            + {p.label}
          </button>
        ))}
        <button
          onClick={() => add("")}
          className="rounded-md border border-dashed border-slate-300 px-2 py-1 text-[11px] font-medium text-slate-500 transition hover:border-slate-400 hover:text-slate-700"
        >
          + Custom
        </button>
      </div>
    </div>
  );
}
