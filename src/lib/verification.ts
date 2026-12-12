// Verification levels (guide §6.6). Keys match backend VERIFICATION_LEVELS; a level shows only once an admin
// has recorded that check for the listing.
export type VerificationLevel = "identity" | "authority" | "documents" | "financials" | "site_visit" | "independent_dd";

export interface Verification {
  level: VerificationLevel;
  completed_on: string; // YYYY-MM-DD
  scope?: string | null; // absent on confidential listings
  professional?: string | null;
}

export const VERIFICATION_LEVELS: { level: VerificationLevel; label: string; meaning: string; notImplied: string }[] = [
  { level: "identity", label: "Account checked", meaning: "The lister's identity and contact details were checked.", notImplied: "Does not prove property ownership." },
  { level: "authority", label: "Authority checked", meaning: "Evidence of ownership or permission to market the property was reviewed.", notImplied: "Does not prove clean title or the absence of claims." },
  { level: "documents", label: "Documents reviewed", meaning: "Named documents were received and reviewed for a stated purpose.", notImplied: "Does not mean a full legal audit was completed." },
  { level: "financials", label: "Financial information reviewed", meaning: "Certain financial records were examined.", notImplied: "Does not mean the figures are audited or guaranteed." },
  { level: "site_visit", label: "Site visit completed", meaning: "A site visit took place on the stated date.", notImplied: "Does not mean structural or technical certification." },
  { level: "independent_dd", label: "Independent due diligence", meaning: "A qualified external professional completed a defined review.", notImplied: "Only shown with the scope, date and professional named." },
];

export const levelLabel = (l: string) => VERIFICATION_LEVELS.find((v) => v.level === l)?.label ?? l;

// Card badges: only the two checks the guide names for cards (§ "Badges on cards only with exact meaning").
export const CARD_BADGES: VerificationLevel[] = ["authority", "site_visit"];

export const VERIFICATION_DISCLAIMER =
  "Verification status explains the checks recorded by PreleaseHub. It is not a guarantee of title, statutory compliance, financial performance, future rent, operator solvency or investment returns. Buyers should complete independent legal, financial, technical and regulatory due diligence before committing to a transaction.";

export const formatDay = (d: string) =>
  new Date(`${d}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
