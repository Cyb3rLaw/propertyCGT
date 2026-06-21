import type { CGTMethod, CostItem, Property, TaxpayerProfile } from "./types";
import { shortAddress } from "./address";
import { indexationFactor } from "./indexation";

// Minimum CGT rate floor under the post-1 July 2027 regime
export const MINIMUM_CGT_RATE = 0.30;

// ---------- Cost-base presets ----------
export const ACQUISITION_PRESETS: { label: string; hint?: string }[] = [
  { label: "Stamp duty", hint: "Transfer duty on the purchase" },
  { label: "Legal / conveyancing fees" },
  { label: "Buyer's agent fee" },
  { label: "Building & pest inspection" },
  { label: "Loan establishment fees", hint: "Only if not claimed as a deduction" },
  { label: "LMI (lender's mortgage insurance)" },
  { label: "Title search & registration" },
];

export const IMPROVEMENT_PRESETS: { label: string; hint?: string }[] = [
  { label: "Renovation / extension" },
  { label: "Kitchen upgrade" },
  { label: "Bathroom renovation" },
  { label: "Landscaping / structural" },
];

export const DISPOSAL_PRESETS: { label: string; hint?: string }[] = [
  { label: "Agent's commission" },
  { label: "Marketing & advertising" },
  { label: "Legal fees on sale" },
  { label: "Conveyancing on sale" },
  { label: "Discharge of mortgage" },
];

// ---------- Tax brackets (AU resident, 2024-25 / 2025-26) ----------
interface Bracket {
  upTo: number; // inclusive upper bound (Infinity for top)
  rate: number;
  base: number; // tax payable up to start of this bracket
  start: number;
}

// 2024-25 Stage-3 (revised) – also applies 2025-26 unchanged
const AU_BRACKETS: Bracket[] = [
  { start: 0, upTo: 18200, rate: 0, base: 0 },
  { start: 18200, upTo: 45000, rate: 0.16, base: 0 },
  { start: 45000, upTo: 135000, rate: 0.3, base: 4288 },
  { start: 135000, upTo: 190000, rate: 0.37, base: 31288 },
  { start: 190000, upTo: Infinity, rate: 0.45, base: 51638 },
];

const MEDICARE_LEVY = 0.02; // 2 % (ignores low-income thresholds)

export function incomeTax(income: number): number {
  if (income <= 0) return 0;
  for (const b of AU_BRACKETS) {
    if (income <= b.upTo) {
      return b.base + (income - b.start) * b.rate;
    }
  }
  return 0;
}

export function marginalRate(income: number): number {
  for (const b of AU_BRACKETS) {
    if (income <= b.upTo) return b.rate;
  }
  return 0.45;
}

// ---------- Cost-item helper ----------
export const sumCosts = (items: CostItem[]): number =>
  items.reduce((s, i) => s + (Number.isFinite(i.amount) ? i.amount : 0), 0);

// ---------- Date helper ----------
export function monthsBetween(start: string, end: string): number {
  if (!start || !end) return 0;
  const s = new Date(start);
  const e = new Date(end);
  if (isNaN(s.getTime()) || isNaN(e.getTime())) return 0;
  const ms = e.getTime() - s.getTime();
  return ms / (1000 * 60 * 60 * 24 * 30.4375);
}

export function daysBetween(start: string, end: string): number {
  if (!start || !end) return 0;
  const s = new Date(start);
  const e = new Date(end);
  if (isNaN(s.getTime()) || isNaN(e.getTime())) return 0;
  return Math.round((e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24));
}

export function eligibleForDiscount(p: Property): boolean {
  // ATO rule: must hold the CGT asset for at least 12 months
  // (i.e. acquired ≥365 days before disposal). Same-day acquisitions count
  // the day after acquisition as day 1.
  return daysBetween(p.purchaseDate, p.saleDate) >= 365;
}

// ---------- Per-property result ----------
export interface PropertyResult {
  id: string;
  address: string;

  acquisitionTotal: number;
  improvementsTotal: number;
  disposalTotal: number;
  reductions: number;
  costBase: number; // nominal (un-indexed) cost base × share
  indexedCostBase: number; // CPI-adjusted cost base × share
  indexationFactor: number; // CPI(sale) / CPI(purchase), 3dp

  proceeds: number; // sale price (× ownership share)
  proceedsAfterCosts: number; // proceeds – disposal costs (informational)

  ownershipMonths: number;
  ownershipYears: number;
  ownershipShare: number;

  grossGain: number; // proceeds − nominal cost base
  realGain: number; // proceeds − indexed cost base
  ppoReduction: number;
  assessableBeforeDiscount: number; // (nominal) after PPOR, before discount
  isLoss: boolean;
  discountEligible: boolean;
  discountApplied: number; // dollar amount
  discountedGain: number; // taxable amount under DISCOUNT method
  indexedAssessable: number; // taxable amount under INDEXATION method
}

export function computeProperty(p: Property): PropertyResult {
  const share = p.ownershipShare > 0 ? p.ownershipShare : 1;

  const acquisitionTotal = sumCosts(p.acquisitionCosts);
  const improvementsTotal = sumCosts(p.capitalImprovements);
  const disposalTotal = sumCosts(p.disposalCosts);
  const reductions = (p.capitalWorksDeductions || 0) + (p.otherCostBaseReductions || 0);

  // ── Nominal cost base ────────────────────────────────────
  const costBaseFull =
    p.purchasePrice + acquisitionTotal + improvementsTotal + disposalTotal - reductions;
  const costBase = costBaseFull * share;
  const proceeds = p.salePrice * share;
  const proceedsAfterCosts = (p.salePrice - disposalTotal) * share;
  const grossGain = proceeds - costBase;
  const isLoss = grossGain < 0;

  // ── Indexed cost base ───────────────────────────────────
  // ATO methodology: indexation applies to cost-base elements 1, 2, 4 & 5
  // (NOT element 3 – costs of ownership) and NOT to disposal costs which
  // are current-dollar amounts. Simplification: improvements are indexed
  // from the purchase date (we don't track individual improvement dates).
  const factor =
    p.purchaseDate && p.saleDate
      ? indexationFactor(p.purchaseDate, p.saleDate)
      : 1;
  const indexableBase =
    (p.purchasePrice + acquisitionTotal + improvementsTotal) * factor;
  const indexedCostBaseFull = indexableBase + disposalTotal - reductions;
  const indexedCostBase = indexedCostBaseFull * share;
  const realGain = proceeds - indexedCostBase;

  // ── PPOR exemption (rough, user-supplied %) ─────────────
  const ppoPct = p.wasMainResidence
    ? Math.min(100, Math.max(0, p.mainResidenceExemptionPct)) / 100
    : 0;
  const ppoReduction = isLoss ? 0 : grossGain * ppoPct;
  const assessableBeforeDiscount = grossGain - ppoReduction;

  // ── Method-specific assessable amounts ──────────────────
  const discountEligible = !isLoss && eligibleForDiscount(p);
  const discountApplied =
    discountEligible && assessableBeforeDiscount > 0
      ? assessableBeforeDiscount * 0.5
      : 0;
  const discountedGain = isLoss
    ? grossGain // losses pass through (no discount)
    : assessableBeforeDiscount - discountApplied;

  // Under indexation, real gain replaces gross gain. PPOR exemption is
  // applied proportionally to the real gain (same exempt percentage).
  const indexedAssessable = isLoss
    ? realGain
    : realGain > 0
      ? realGain * (1 - ppoPct)
      : realGain;

  const months = monthsBetween(p.purchaseDate, p.saleDate);

  return {
    id: p.id,
    address: shortAddress(p.address) || p.nickname,
    acquisitionTotal,
    improvementsTotal,
    disposalTotal,
    reductions,
    costBase,
    indexedCostBase,
    indexationFactor: factor,
    proceeds,
    proceedsAfterCosts,
    ownershipMonths: months,
    ownershipYears: months / 12,
    ownershipShare: share,
    grossGain,
    realGain,
    ppoReduction,
    assessableBeforeDiscount,
    isLoss,
    discountEligible,
    discountApplied,
    discountedGain,
    indexedAssessable,
  };
}

// ---------- Portfolio result ----------
export interface PortfolioResult {
  method: CGTMethod;
  perProperty: PropertyResult[];

  // Pool totals (positive numbers)
  totalGrossGains: number; // sum of all positive gross gains (after PPOR)
  totalRealGains: number; // sum of all positive real (post-CPI) gains
  totalCapitalLosses: number; // magnitude
  carriedLosses: number;

  // Pre-deduction pool used in calc (depends on method)
  poolBeforeAdjustment: number;
  netGainBeforeAdjustment: number; // pool – losses
  discountApplied: number; // dollar value of 50% discount
  netCapitalGain: number; // amount added to assessable income

  // Tax
  baselineTax: number; // tax on income alone
  taxWithGain: number; // tax on income + net capital gain
  cgtMarginal: number; // marginal-rate CGT (= taxWithGain − baselineTax)
  cgtMinimum: number; // 30% × netCapitalGain (indexation only)
  minimumTopUp: number; // amount minimum exceeds marginal
  cgtPayable: number; // final CGT actually payable
  effectiveRate: number; // cgtPayable / total economic gain
  netCashAfterTax: number;
}

export function computePortfolio(
  properties: Property[],
  taxpayer: TaxpayerProfile,
): PortfolioResult {
  const method = taxpayer.method;
  const perProperty = properties.map(computeProperty);

  // ── Pool gains/losses depending on method ──────────────
  let nominalGainsPool = 0;
  let realGainsPool = 0;
  let lossesPool = 0; // magnitudes – use nominal losses for both methods
  for (const r of perProperty) {
    if (r.isLoss) {
      lossesPool += -r.grossGain;
      continue;
    }
    if (r.assessableBeforeDiscount > 0)
      nominalGainsPool += r.assessableBeforeDiscount;
    if (r.indexedAssessable > 0) realGainsPool += r.indexedAssessable;
  }

  const totalGrossGains = nominalGainsPool;
  const totalRealGains = realGainsPool;
  const totalCapitalLosses = lossesPool;
  const carriedLosses = Math.max(0, taxpayer.carriedLosses || 0);
  const allLosses = lossesPool + carriedLosses;

  const poolBeforeAdjustment =
    method === "indexation" ? realGainsPool : nominalGainsPool;
  const netGainBeforeAdjustment = Math.max(0, poolBeforeAdjustment - allLosses);

  // ── Apply method-specific adjustment ──────────────────
  let discountApplied = 0;
  let netCapitalGain = netGainBeforeAdjustment;

  if (method === "discount") {
    let discountableShare = 0;
    if (nominalGainsPool > 0) {
      const discountableGains = perProperty
        .filter((r) => !r.isLoss && r.discountEligible)
        .reduce((s, r) => s + r.assessableBeforeDiscount, 0);
      discountableShare = discountableGains / nominalGainsPool;
    }
    const discountableRemaining = netGainBeforeAdjustment * discountableShare;
    discountApplied = discountableRemaining * 0.5;
    netCapitalGain = netGainBeforeAdjustment - discountApplied;
  }
  // For indexation: net capital gain = real gain pool − losses (no further discount)

  // ── Tax calculation ───────────────────────────────────
  const baselineTaxRaw = incomeTax(taxpayer.annualIncome);
  const baselineTax =
    baselineTaxRaw +
    (taxpayer.includeMedicare ? taxpayer.annualIncome * MEDICARE_LEVY : 0);
  const incomeWithGain = taxpayer.annualIncome + netCapitalGain;
  const taxWithGainRaw = incomeTax(incomeWithGain);
  const taxWithGain =
    taxWithGainRaw +
    (taxpayer.includeMedicare ? incomeWithGain * MEDICARE_LEVY : 0);

  const cgtMarginal = Math.max(0, taxWithGain - baselineTax);

  // 30% minimum tax floor (post-1 July 2027 regime)
  const cgtMinimum =
    method === "indexation" ? netCapitalGain * MINIMUM_CGT_RATE : 0;
  const minimumTopUp = Math.max(0, cgtMinimum - cgtMarginal);
  const cgtPayable = method === "indexation"
    ? Math.max(cgtMarginal, cgtMinimum)
    : cgtMarginal;

  const totalEconomicGain = perProperty.reduce((s, r) => s + r.grossGain, 0);
  const netCashAfterTax = totalEconomicGain - cgtPayable;

  return {
    method,
    perProperty,
    totalGrossGains,
    totalRealGains,
    totalCapitalLosses,
    carriedLosses,
    poolBeforeAdjustment,
    netGainBeforeAdjustment,
    discountApplied,
    netCapitalGain,
    baselineTax,
    taxWithGain,
    cgtMarginal,
    cgtMinimum,
    minimumTopUp,
    cgtPayable,
    effectiveRate: totalEconomicGain > 0 ? cgtPayable / totalEconomicGain : 0,
    netCashAfterTax,
  };
}

// ---------- Formatters ----------
export const fmtAUD = (n: number) =>
  new Intl.NumberFormat("en-AU", {
    style: "currency",
    currency: "AUD",
    maximumFractionDigits: 2,
  }).format(n);

export const fmtPct = (n: number) =>
  new Intl.NumberFormat("en-AU", {
    style: "percent",
    maximumFractionDigits: 1,
  }).format(n);

export const fmtDate = (s: string) => {
  if (!s) return "—";
  const d = new Date(s);
  if (isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-AU", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};
