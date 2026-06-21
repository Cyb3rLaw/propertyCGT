import { useEffect, useRef, useState } from "react";
import type { PortfolioResult } from "../cgt";
import type { Property, TaxpayerProfile } from "../types";
import { exportToPDF, exportToExcel } from "../export";

interface Props {
  properties: Property[];
  taxpayer: TaxpayerProfile;
  result: PortfolioResult;
}

export default function ExportMenu({ properties, taxpayer, result }: Props) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const handle = (fn: () => void) => {
    fn();
    setOpen(false);
  };

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((s) => !s)}
        className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-800"
      >
        <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="7 10 12 15 17 10" />
          <line x1="12" y1="15" x2="12" y2="3" />
        </svg>
        Export
        <svg className={`h-3 w-3 transition ${open ? "rotate-180" : ""}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {open && (
        <div className="absolute right-0 z-20 mt-1.5 w-44 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
          <button
            onClick={() => handle(() => exportToPDF(properties, taxpayer, result))}
            className="flex w-full items-center gap-2.5 px-3 py-2 text-left text-xs font-medium text-slate-700 transition hover:bg-rose-50 hover:text-rose-700"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-rose-100 text-[10px] font-bold text-rose-700">
              PDF
            </span>
            <div>
              <div className="text-xs font-semibold">PDF report</div>
              <div className="text-[10px] text-slate-400">Formatted, printable</div>
            </div>
          </button>
          <div className="h-px bg-slate-100" />
          <button
            onClick={() => handle(() => exportToExcel(properties, taxpayer, result))}
            className="flex w-full items-center gap-2.5 px-3 py-2 text-left text-xs font-medium text-slate-700 transition hover:bg-emerald-50 hover:text-emerald-700"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-emerald-100 text-[10px] font-bold text-emerald-700">
              XLS
            </span>
            <div>
              <div className="text-xs font-semibold">Excel workbook</div>
              <div className="text-[10px] text-slate-400">3 sheets · editable</div>
            </div>
          </button>
        </div>
      )}
    </div>
  );
}
