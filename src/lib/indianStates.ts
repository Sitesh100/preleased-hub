// States and union territories of India — same list and spelling as the backend (enums.js INDIAN_STATES).
import type { Property } from "@/src/types/property";

export const INDIAN_STATES = [
  "Andaman and Nicobar Islands", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chandigarh", "Chhattisgarh",
  "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jammu and Kashmir",
  "Jharkhand", "Karnataka", "Kerala", "Ladakh", "Lakshadweep", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya",
  "Mizoram", "Nagaland", "Odisha", "Puducherry", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura",
  "Uttar Pradesh", "Uttarakhand", "West Bengal",
] as const;

export const stateSlug = (s: string) => s.toLowerCase().replace(/\s+/g, "-");
export const stateFromSlug = (slug: string) => INDIAN_STATES.find((s) => stateSlug(s) === slug);
export const statePath = (s: string) => `/hotels-for-sale/${stateSlug(s)}`;

// Listings a buyer can purchase: for sale (1) and pre-leased (3).
export const forSaleIn = (all: Property[], state: string) =>
  all.filter((p) => (p.listingType === 1 || p.listingType === 3) && p.api?.state === state);

// States with at least one purchasable listing, most listings first.
export function statesWithListings(all: Property[]) {
  return INDIAN_STATES.map((s) => ({ state: s, count: forSaleIn(all, s).length }))
    .filter((x) => x.count > 0)
    .sort((a, b) => b.count - a.count || a.state.localeCompare(b.state));
}
