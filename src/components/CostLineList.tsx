import type { CostItem } from "../types";
import { fmtAUD, sumCosts } from "../cgt";
import NumberInput from "./NumberInput";

interface Props {
  title: string;
  description?: string;
  accent?: "indigo" | "emerald" | "amber" | "rose";
  items: CostItem[];
  onChange: (items: CostItem[]) => void;
  presets: { label: string; hint?: string }[];
}

const ACCENT: Record<string, string> = {
  indigo: "bg-indigo-50 text-indigo-700 ring-indigo-100",
  emerald: "bg-emerald-50 text-emerald-700 ring-emerald-100",
  amber: "bg-amber-50 text-amber-700 ring-amber-100",
  rose: "bg-rose-50 text-rose-700 ring-rose-100",
};

const uid = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2);

export default function CostLineList({
  title,
  description,
  accent = "indigo",
  items,
  onChange,
  presets,
}: Props) {
  const update = (id: string, patch: Partial<CostItem>) =>
    onChange(items.map((x) => (x.id === id ? { ...x, ...patch } : x)));
  const remove = (id: string) => onChange(items.filter((x) => x.id !== id));
  const add = (label = "") =>
    onChange([...items, { id: uid(), label, amount: 0 }]);

  const total = sumCosts(items);
  const usedLabels = new Set(items.map((i) => i.label));
  const availablePresets = presets.filter((p) => !usedLabels.has(p.label));

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4">
      <div className="mb-3 flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h4 className="text-sm font-semibold text-slate-800">{title}</h4>
            <span
              className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold ring-1 ring-inset ${ACCENT[accent]}`}
            >
              {fmtAUD(total)}
            </span>
          </div>
          {description && (
            <p className="mt-0.5 text-[11px] text-slate-500">{description}</p>
          )}
        </div>
      </div>

      <div className="space-y-2">
        {items.length === 0 && (
          <p className="rounded-lg bg-slate-50 px-3 py-2 text-[11px] text-slate-400">
            No items yet — add from the suggestions below or create a custom row.
          </p>
        )}
        {items.map((item) => (
          <div key={item.id} className="flex items-center gap-2">
            <input
              value={item.label}
              onChange={(e) => update(item.id, { label: e.target.value })}
              placeholder="Description"
              className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 placeholder:text-slate-300 focus:border-indigo-300 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
            <div className="w-36 sm:w-40">
              <NumberInput
                value={item.amount}
                onChange={(v) => update(item.id, { amount: v })}
                prefix="$"
              />
            </div>
            <button
              onClick={() => remove(item.id)}
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-500"
              aria-label="Remove line"
            >
              <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
          </div>
        ))}
      </div>

      {availablePresets.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {availablePresets.map((p) => (
            <button
              key={p.label}
              onClick={() => add(p.label)}
              title={p.hint}
              className="inline-flex items-center gap-1 rounded-full border border-dashed border-slate-300 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-600 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
            >
              <svg
                className="h-3 w-3"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2.5}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 5v14M5 12h14" />
              </svg>
              {p.label}
            </button>
          ))}
          <button
            onClick={() => add("")}
            className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-600 transition hover:bg-slate-200"
          >
            + Custom
          </button>
        </div>
      )}
      {availablePresets.length === 0 && (
        <button
          onClick={() => add("")}
          className="mt-3 inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-600 transition hover:bg-slate-200"
        >
          + Custom line
        </button>
      )}
    </div>
  );
}
