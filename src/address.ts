import type { PropertyAddress } from "./types";

export const AU_STATES = [
  "NSW",
  "VIC",
  "QLD",
  "WA",
  "SA",
  "TAS",
  "ACT",
  "NT",
];

export const emptyAddress = (): PropertyAddress => ({
  street: "",
  suburb: "",
  state: "",
  postcode: "",
  country: "Australia",
});

export const formatAddress = (a: PropertyAddress): string => {
  const line2 = [a.suburb, a.state, a.postcode].filter(Boolean).join(" ");
  return [a.street, line2, a.country].filter(Boolean).join(", ");
};

export const shortAddress = (a: PropertyAddress): string => {
  const line2 = [a.suburb, a.state].filter(Boolean).join(" ");
  return [a.street, line2].filter(Boolean).join(", ");
};
