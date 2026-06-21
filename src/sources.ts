export interface Source {
  title: string;
  publisher: string;
  url: string;
  note?: string;
}

export const INDEXATION_SOURCES: Source[] = [
  {
    title: "Consumer Price Index, Australia (cat. 6401.0)",
    publisher: "Australian Bureau of Statistics",
    url: "https://www.abs.gov.au/statistics/economy/price-indexes-and-inflation/consumer-price-index-australia/latest-release",
    note: "Quarterly All-Groups CPI, weighted average of 8 capital cities. Used to compute the indexation factor.",
  },
  {
    title: "Re-referencing the quarterly Consumer Price Index",
    publisher: "Australian Bureau of Statistics",
    url: "https://www.abs.gov.au/statistics/detailed-methodology-information/information-papers/re-referencing-quarterly-consumer-price-index",
    note: "Methodology for converting between CPI reference periods (2011-12 = 100.0).",
  },
  {
    title:
      "2026-27 Federal Budget — CGT and housing tax reform (Tax Alert)",
    publisher: "PwC Australia",
    url: "https://www.pwc.com.au/tax/tax-alerts/cgt-and-housing-tax-reform.html",
    note: "Replacement of 50% CGT discount with cost-base indexation and a 30% minimum tax from 1 July 2027.",
  },
  {
    title: "Federal Budget — Investment measures",
    publisher: "PwC Australia",
    url: "https://www.pwc.com.au/insights/federal-budget-tax-analysis-and-insights/investment.html",
    note: "Transitional rules, new-housing carve-out, income-support exemption.",
  },
  {
    title: "Proposed Capital Gains Tax Changes Explained",
    publisher: "H&R Block Australia",
    url: "https://www.hrblock.com.au/tax-academy/proposed-capital-gains-tax-changes-australia",
    note: "Worked examples of indexation vs 50% discount.",
  },
  {
    title: "Capital Gains Tax Reform 2027: A Complete Guide",
    publisher: "Number Solutions",
    url: "https://www.numbersolutions.com.au/blog/capital-gains-tax-reform-2027-guide/",
    note: "Plain-English summary of the new regime, including 30% minimum tax floor.",
  },
  {
    title:
      "Australia CGT Changes 2026 — What happens after 1 July 2027",
    publisher: "Hudson Financial Planning",
    url: "https://hudsonfinancialplanning.com.au/resources/education-reports/australia-cgt-changes-2026/",
    note: "Scenario summary for personally held assets, including pre-2027 grandfathering.",
  },
];

export const DISCOUNT_SOURCES: Source[] = [
  {
    title: "CGT discount (current rules)",
    publisher: "Australian Taxation Office",
    url: "https://www.ato.gov.au/individuals-and-families/investments-and-assets/capital-gains-tax/working-out-your-capital-gain-or-loss/the-cgt-discount",
    note: "50% CGT discount for individuals on assets held ≥ 12 months.",
  },
  {
    title: "Cost base of a CGT asset",
    publisher: "Australian Taxation Office",
    url: "https://www.ato.gov.au/individuals-and-families/investments-and-assets/capital-gains-tax/calculating-your-cgt/cost-base-of-assets",
    note: "Five cost-base elements (acquisition, incidental, ownership, capital, title costs).",
  },
  {
    title: "Capital works deductions (Division 43)",
    publisher: "Australian Taxation Office",
    url: "https://www.ato.gov.au/individuals-and-families/investments-and-assets/rental-properties/rental-expenses-to-claim/capital-works-deductions",
    note: "Div 43 amounts claimed reduce the cost base of the asset on disposal.",
  },
  {
    title: "Main residence exemption",
    publisher: "Australian Taxation Office",
    url: "https://www.ato.gov.au/individuals-and-families/investments-and-assets/capital-gains-tax/property-and-capital-gains-tax/your-main-residence-home",
    note: "Full or partial PPOR exemption for the home.",
  },
  {
    title: "Individual income tax rates (resident)",
    publisher: "Australian Taxation Office",
    url: "https://www.ato.gov.au/tax-rates-and-codes/tax-rates-australian-residents",
    note: "2024-25 / 2025-26 resident marginal tax brackets used in this calculator.",
  },
];

export const ALL_SOURCES: Source[] = [
  ...DISCOUNT_SOURCES,
  ...INDEXATION_SOURCES,
];

export const APP_VERSION = "1.0";
export const APP_AUTHOR = "Kumar";
