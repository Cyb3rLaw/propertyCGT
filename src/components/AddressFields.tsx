import type { PropertyAddress } from "../types";
import { AU_STATES } from "../address";

interface Props {
  value: PropertyAddress;
  onChange: (a: PropertyAddress) => void;
}

export default function AddressFields({ value, onChange }: Props) {
  const set = <K extends keyof PropertyAddress>(
    key: K,
    v: PropertyAddress[K],
  ) => onChange({ ...value, [key]: v });

  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4">
      <div className="mb-3 flex items-center gap-2">
        <svg
          className="h-4 w-4 text-slate-500"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
          <circle cx="12" cy="10" r="3" />
        </svg>
        <h4 className="text-sm font-semibold text-slate-800">
          Property address
        </h4>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-6">
        <Field label="Street address" span={6}>
          <input
            value={value.street}
            onChange={(e) => set("street", e.target.value)}
            placeholder="e.g. 12 Sunshine Avenue"
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 placeholder:text-slate-300 focus:border-indigo-300 focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
        </Field>
        <Field label="Suburb / city" span={3}>
          <input
            value={value.suburb}
            onChange={(e) => set("suburb", e.target.value)}
            placeholder="Bondi"
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 placeholder:text-slate-300 focus:border-indigo-300 focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
        </Field>
        <Field label="State" span={2}>
          <select
            value={value.state}
            onChange={(e) => set("state", e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:border-indigo-300 focus:outline-none focus:ring-2 focus:ring-indigo-100"
          >
            <option value="">—</option>
            {AU_STATES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Postcode" span={1}>
          <input
            value={value.postcode}
            onChange={(e) => set("postcode", e.target.value)}
            placeholder="2026"
            inputMode="numeric"
            maxLength={4}
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 placeholder:text-slate-300 focus:border-indigo-300 focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
        </Field>
        <Field label="Country" span={6}>
          <input
            value={value.country}
            onChange={(e) => set("country", e.target.value)}
            placeholder="Australia"
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 placeholder:text-slate-300 focus:border-indigo-300 focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
        </Field>
      </div>
    </div>
  );
}

function Field({
  label,
  span,
  children,
}: {
  label: string;
  span: 1 | 2 | 3 | 6;
  children: React.ReactNode;
}) {
  const spanClass: Record<number, string> = {
    1: "sm:col-span-1",
    2: "sm:col-span-2",
    3: "sm:col-span-3",
    6: "sm:col-span-6",
  };
  return (
    <label className={`block ${spanClass[span]}`}>
      <span className="mb-1 block text-[11px] font-medium text-slate-600">
        {label}
      </span>
      {children}
    </label>
  );
}
