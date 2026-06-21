import type { PortfolioResult } from "../cgt";
import { fmtAUD, fmtPct } from "../cgt";
import type { TaxpayerProfile } from "../types";

interface Props {
  result: PortfolioResult;
  taxpayer: TaxpayerProfile;
}

export default function PortfolioSummary({ result, taxpayer }: Props) {
  const hasActivity =
    result.totalGrossGains > 0 ||
    result.totalCapitalLosses > 0 ||
    result.perProperty.length > 0;
  const isIndex = result.method === "indexation";

  return (
    <div className="sticky top-20 space-y-3">
      {/* Hero */}
      <div className="rounded-2xl bg-slate-900 p-5 text-white">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
            CGT payable
          </span>
          <span
            className={`rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider ${
              isIndex
                ? "bg-amber-400/20 text-amber-300"
                : "bg-emerald-400/20 text-emerald-300"
            }`}
          >
            {isIndex ? "Indexation" : "Discount"}
          </span>
        </div>
        <div className="mt-1 text-3xl font-bold tabular-nums">
          {fmtAUD(result.cgtPayable)}
        </div>
        <div className="mt-1 text-xs text-slate-400">
          {fmtPct(result.effectiveRate)} effective rate
          {isIndex && result.minimumTopUp > 0 && (
            <span className="ml-1.5 rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-amber-300">
              30% floor active
            </span>
          )}
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 border-t border-white/10 pt-3 text-xs">
          <div>
            <div className="text-slate-400">Net gain</div>
            <div className="mt-0.5 font-semibold tabular-nums text-white">
              {fmtAUD(result.netCapitalGain)}
            </div>
          </div>
          <div>
            <div className="text-slate-400">Cash kept</div>
            <div className="mt-0.5 font-semibold tabular-nums text-emerald-300">
              {fmtAUD(result.netCashAfterTax)}
            </div>
          </div>
        </div>
      </div>

      {!hasActivity ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center text-xs text-slate-500">
          Add purchase &amp; sale details to see your CGT estimate.
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 text-xs">
          {isIndex ? (
            <>
              <Row label="Nominal gains" value={fmtAUD(result.totalGrossGains)} muted />
              <Row
                label="Real (indexed) gains"
                value={fmtAUD(result.totalRealGains)}
                accent="amber"
              />
            </>
          ) : (
            <Row label="Gross gains" value={fmtAUD(result.totalGrossGains)} />
          )}
          <Row
            label="Losses"
            value={`− ${fmtAUD(result.totalCapitalLosses + result.carriedLosses)}`}
            muted={result.totalCapitalLosses + result.carriedLosses === 0}
          />
          {!isIndex && (
            <Row
              label="50% discount"
              value={`− ${fmtAUD(result.discountApplied)}`}
              muted={result.discountApplied === 0}
              accent="emerald"
            />
          )}
          <Divider />
          <Row
            label="Net capital gain"
            value={fmtAUD(result.netCapitalGain)}
            bold
          />
          <Divider />
          <Row
            label="Tax on income"
            value={fmtAUD(result.baselineTax)}
            muted
          />
          <Row
            label="Tax (marginal) with gain"
            value={fmtAUD(result.cgtMarginal)}
            muted
          />
          {isIndex && (
            <Row
              label="30% minimum tax"
              value={fmtAUD(result.cgtMinimum)}
              muted={result.minimumTopUp === 0}
              accent={result.minimumTopUp > 0 ? "amber" : undefined}
            />
          )}
          <Row
            label="CGT payable"
            value={fmtAUD(result.cgtPayable)}
            bold
            accent="indigo"
          />
          {taxpayer.includeMedicare && (
            <p className="mt-2 text-[10px] text-slate-400">
              Includes 2% Medicare levy
            </p>
          )}
        </div>
      )}

      {result.perProperty.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            By property
          </div>
          <div className="space-y-1.5">
            {result.perProperty.map((p, i) => (
              <div
                key={p.id}
                className="flex items-center justify-between text-xs"
              >
                <span className="min-w-0 flex-1 truncate pr-2 text-slate-600">
                  {p.address || `Property ${i + 1}`}
                  {isIndex && p.indexationFactor > 1 && (
                    <span className="ml-1.5 text-[10px] text-amber-600">
                      ×{p.indexationFactor.toFixed(3)}
                    </span>
                  )}
                </span>
                <span
                  className={`font-semibold tabular-nums ${
                    p.isLoss
                      ? "text-rose-600"
                      : (isIndex ? p.realGain : p.grossGain) > 0
                        ? "text-emerald-600"
                        : "text-slate-400"
                  }`}
                >
                  {p.isLoss ? "−" : ""}
                  {fmtAUD(Math.abs(isIndex ? p.realGain : p.grossGain))}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <p className="px-1 text-[10px] leading-relaxed text-slate-400">
        {isIndex
          ? "Indexation method applies to assets disposed of on or after 1 July 2027. Real gain uses CPI factor (rounded to 3dp). 30% minimum tax floor applies."
          : "Discount method applies to current sales. Held ≥ 12 months → 50% off the assessable gain."}
      </p>
    </div>
  );
}

function Row({
  label,
  value,
  bold,
  muted,
  accent,
}: {
  label: string;
  value: string;
  bold?: boolean;
  muted?: boolean;
  accent?: "emerald" | "indigo" | "amber";
}) {
  const vColor =
    accent === "emerald"
      ? "text-emerald-600"
      : accent === "indigo"
        ? "text-indigo-600"
        : accent === "amber"
          ? "text-amber-600"
          : muted
            ? "text-slate-400"
            : "text-slate-800";
  return (
    <div className="flex items-center justify-between py-1">
      <span
        className={
          bold
            ? "font-semibold text-slate-900"
            : muted
              ? "text-slate-400"
              : "text-slate-600"
        }
      >
        {label}
      </span>
      <span className={`tabular-nums ${vColor} ${bold ? "font-bold" : ""}`}>
        {value}
      </span>
    </div>
  );
}

function Divider() {
  return <div className="my-1.5 h-px bg-slate-100" />;
}
