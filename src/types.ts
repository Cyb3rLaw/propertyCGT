export interface CostItem {
  id: string;
  label: string;
  amount: number;
}

export interface PropertyAddress {
  street: string;
  suburb: string;
  state: string;
  postcode: string;
  country: string;
}

export interface Property {
  id: string;
  nickname: string; // short label
  address: PropertyAddress;
  purchaseDate: string; // ISO yyyy-mm-dd
  purchasePrice: number;
  saleDate: string;
  salePrice: number;

  // 1st & 2nd elements of cost base – acquisition costs
  acquisitionCosts: CostItem[];

  // 3rd element – capital improvements (always added)
  capitalImprovements: CostItem[];

  // 4th element – costs of disposal
  disposalCosts: CostItem[];

  // Reductions to cost base
  capitalWorksDeductions: number; // Div 43 claimed → reduces cost base
  otherCostBaseReductions: number; // e.g. depreciation balancing items

  // Use details
  wasMainResidence: boolean;
  mainResidenceExemptionPct: number; // 0–100 (rough partial PPOR if applicable)

  // Optional: ownership share (1 = 100%)
  ownershipShare: number;
}

export type CGTMethod = "discount" | "indexation";

export interface TaxpayerProfile {
  // Australian resident marginal income (excluding capital gain)
  annualIncome: number;
  includeMedicare: boolean;
  // Optional carried-forward capital losses
  carriedLosses: number;
  // Calculation method
  method: CGTMethod;
}

export interface AppState {
  taxpayer: TaxpayerProfile;
  properties: Property[];
}
