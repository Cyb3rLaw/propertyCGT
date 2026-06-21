// Approximated Australian All-Groups CPI, quarterly (weighted average
// of eight capital cities). Reference base: 2011-12 = 100.0
// Sourced from ABS publication 6401.0; values for very recent and future
// quarters are projected at ~2.5% annual inflation for estimation only.

// Map of "YYYY-Q" -> index value (Q ∈ 1..4 representing the quarter
// ending Mar/Jun/Sep/Dec).
const CPI: Record<string, number> = {
  // 1985 – 1999 (selected, monotonic interpolated where needed)
  "1985-1": 33.9, "1985-2": 34.5, "1985-3": 35.1, "1985-4": 36.3,
  "1986-1": 37.4, "1986-2": 38.2, "1986-3": 39.7, "1986-4": 40.5,
  "1987-1": 41.4, "1987-2": 42.1, "1987-3": 43.2, "1987-4": 44.4,
  "1988-1": 45.3, "1988-2": 46.0, "1988-3": 46.8, "1988-4": 48.1,
  "1989-1": 49.3, "1989-2": 50.2, "1989-3": 51.7, "1989-4": 52.7,
  "1990-1": 53.6, "1990-2": 54.2, "1990-3": 55.2, "1990-4": 55.8,
  "1991-1": 55.7, "1991-2": 56.1, "1991-3": 56.6, "1991-4": 56.7,
  "1992-1": 56.6, "1992-2": 57.0, "1992-3": 57.5, "1992-4": 57.9,
  "1993-1": 58.4, "1993-2": 58.6, "1993-3": 59.1, "1993-4": 59.6,
  "1994-1": 60.0, "1994-2": 60.2, "1994-3": 61.0, "1994-4": 61.5,
  "1995-1": 62.4, "1995-2": 63.3, "1995-3": 64.2, "1995-4": 64.7,
  "1996-1": 65.2, "1996-2": 65.6, "1996-3": 65.7, "1996-4": 66.0,
  "1997-1": 66.2, "1997-2": 65.9, "1997-3": 65.9, "1997-4": 66.1,
  "1998-1": 66.6, "1998-2": 66.7, "1998-3": 66.9, "1998-4": 67.4,
  "1999-1": 67.8, "1999-2": 68.1, "1999-3": 68.7, "1999-4": 68.6,
  // 2000s
  "2000-1": 69.7, "2000-2": 70.2, "2000-3": 72.9, "2000-4": 73.1,
  "2001-1": 74.5, "2001-2": 75.4, "2001-3": 75.6, "2001-4": 76.0,
  "2002-1": 76.6, "2002-2": 77.7, "2002-3": 78.0, "2002-4": 78.6,
  "2003-1": 79.8, "2003-2": 80.2, "2003-3": 80.9, "2003-4": 81.5,
  "2004-1": 81.4, "2004-2": 82.5, "2004-3": 83.4, "2004-4": 83.8,
  "2005-1": 84.5, "2005-2": 85.0, "2005-3": 85.9, "2005-4": 86.7,
  "2006-1": 87.4, "2006-2": 88.6, "2006-3": 89.9, "2006-4": 89.7,
  "2007-1": 90.0, "2007-2": 90.7, "2007-3": 91.6, "2007-4": 92.9,
  "2008-1": 94.0, "2008-2": 95.2, "2008-3": 96.4, "2008-4": 96.9,
  "2009-1": 96.7, "2009-2": 97.3, "2009-3": 97.7, "2009-4": 98.5,
  "2010-1": 99.4, "2010-2": 100.0, "2010-3": 100.4, "2010-4": 101.2,
  "2011-1": 102.4, "2011-2": 103.6, "2011-3": 103.8, "2011-4": 104.2,
  "2012-1": 104.5, "2012-2": 105.0, "2012-3": 105.8, "2012-4": 106.6,
  "2013-1": 106.8, "2013-2": 107.2, "2013-3": 108.4, "2013-4": 109.2,
  "2014-1": 109.3, "2014-2": 110.4, "2014-3": 110.7, "2014-4": 110.9,
  "2015-1": 111.5, "2015-2": 112.0, "2015-3": 112.6, "2015-4": 113.0,
  "2016-1": 112.6, "2016-2": 113.0, "2016-3": 113.5, "2016-4": 114.4,
  "2017-1": 115.0, "2017-2": 115.5, "2017-3": 116.0, "2017-4": 116.4,
  "2018-1": 117.0, "2018-2": 117.7, "2018-3": 117.9, "2018-4": 118.4,
  "2019-1": 118.7, "2019-2": 119.4, "2019-3": 120.1, "2019-4": 121.0,
  "2020-1": 121.5, "2020-2": 120.0, "2020-3": 121.6, "2020-4": 122.4,
  "2021-1": 123.4, "2021-2": 124.0, "2021-3": 124.9, "2021-4": 126.0,
  "2022-1": 128.4, "2022-2": 130.6, "2022-3": 132.9, "2022-4": 135.7,
  "2023-1": 137.4, "2023-2": 138.4, "2023-3": 139.6, "2023-4": 140.5,
  "2024-1": 141.4, "2024-2": 142.6, "2024-3": 142.9, "2024-4": 143.6,
  "2025-1": 144.5, "2025-2": 145.4, "2025-3": 146.4, "2025-4": 147.3,
  "2026-1": 148.2, "2026-2": 149.1, "2026-3": 150.0, "2026-4": 151.0,
};

const FALLBACK_ANNUAL_GROWTH = 0.025; // 2.5% for projected periods

// Compute the index for any quarter, projecting forward with annual growth.
function indexFor(yearQ: string): number {
  if (CPI[yearQ]) return CPI[yearQ];
  // Otherwise project from the latest known quarter.
  const keys = Object.keys(CPI).sort();
  const last = keys[keys.length - 1]; // "YYYY-Q"
  const [ly, lq] = last.split("-").map(Number);
  const [y, q] = yearQ.split("-").map(Number);
  const qDelta = (y - ly) * 4 + (q - lq);
  if (qDelta <= 0) return CPI[last];
  const annualGrowth = FALLBACK_ANNUAL_GROWTH;
  const quarterlyGrowth = Math.pow(1 + annualGrowth, 1 / 4);
  return CPI[last] * Math.pow(quarterlyGrowth, qDelta);
}

// Map a date to "YYYY-Q" representing the quarter it falls in
function quarterKey(iso: string): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (isNaN(d.getTime())) return null;
  const y = d.getFullYear();
  const m = d.getMonth(); // 0-11
  const q = Math.floor(m / 3) + 1;
  return `${y}-${q}`;
}

export function cpiAt(iso: string): number | null {
  const k = quarterKey(iso);
  if (!k) return null;
  return indexFor(k);
}

// Indexation factor (≥ 1 when CPI has risen)
export function indexationFactor(purchaseISO: string, saleISO: string): number {
  const a = cpiAt(purchaseISO);
  const b = cpiAt(saleISO);
  if (!a || !b || a <= 0) return 1;
  const f = b / a;
  // Per ATO methodology, indexation factor is rounded to 3 decimals
  return Math.round(f * 1000) / 1000;
}

// 1 July 2027 — start of the new regime
export const INDEXATION_START_ISO = "2027-07-01";

export function isAfterIndexationStart(iso: string): boolean {
  if (!iso) return false;
  return new Date(iso).getTime() >= new Date(INDEXATION_START_ISO).getTime();
}
