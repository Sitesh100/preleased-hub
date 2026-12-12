// Buyer / investor / operator requirements (Phase 3). Values mirror backend/src/lib/enums.js.
export type RequirementType = "buyer" | "investor" | "operator";

export const REQUIREMENT_TYPE_LABEL: Record<RequirementType, string> = {
  buyer: "Buyer",
  investor: "Investor",
  operator: "Operator",
};

export const COMMERCIAL_MODELS: { value: string; label: string; for: RequirementType[] }[] = [
  { value: "acquisition", label: "Outright purchase", for: ["buyer", "investor", "operator"] },
  { value: "pre_leased_purchase", label: "Pre-leased purchase (tenant in place)", for: ["buyer", "investor"] },
  { value: "lease", label: "Lease", for: ["operator"] },
  { value: "management_contract", label: "Management contract", for: ["operator"] },
  { value: "franchise", label: "Franchise", for: ["operator"] },
  { value: "revenue_share", label: "Revenue share", for: ["operator"] },
  { value: "joint_venture", label: "Joint venture", for: ["buyer", "investor", "operator"] },
];

export const PROPERTY_CONDITIONS = [
  { value: "ready_to_operate", label: "Ready to operate" },
  { value: "refurbishment_ok", label: "Refurbishment acceptable" },
  { value: "under_construction", label: "Under construction" },
  { value: "greenfield", label: "Greenfield / land" },
  { value: "any", label: "Open to any" },
];

export const REQUIREMENT_TIMELINES = [
  { value: "immediate", label: "Immediate" },
  { value: "within_3_months", label: "Within 3 months" },
  { value: "within_6_months", label: "Within 6 months" },
  { value: "longer", label: "Longer" },
];

export const REQUIREMENT_STATUS_LABEL: Record<string, string> = {
  new: "Received",
  in_review: "Under review",
  matching: "Matching properties",
  introduced: "Introduction made",
  closed: "Closed",
};

const label = (list: { value: string; label: string }[], v?: string | null) => list.find((o) => o.value === v)?.label ?? null;
export const conditionLabel = (v?: string | null) => label(PROPERTY_CONDITIONS, v);
export const timelineLabel = (v?: string | null) => label(REQUIREMENT_TIMELINES, v);
export const modelLabels = (vs: string[] = []) => vs.map((v) => label(COMMERCIAL_MODELS, v) ?? v);

// Fields shared by the public brief and the requester's own copy.
export interface RequirementBrief {
  id: string;
  type: RequirementType;
  locations: string;
  property_type_labels: string[];
  keys_min: number | null;
  keys_max: number | null;
  commercial_models: string[];
  budget_basis: "total" | "monthly_rent" | null;
  budget_min: number | null;
  budget_max: number | null;
  property_condition: string | null;
  timeline: string | null;
  posted_at?: string;
}

export interface MyRequirement extends RequirementBrief {
  status: string;
  company: string | null;
  extra_requirements: string | null;
  consent_to_share: boolean;
  is_public_brief: boolean;
  agent_name: string | null;
  created_at: string;
}

// ₹ amounts in crore (≥ 1 crore) or lakh, e.g. 80000000 → "₹8 crore", 500000 → "₹5 lakh".
export function inr(n: number) {
  const fmt = (v: number) => Number(v.toFixed(2)).toLocaleString("en-IN");
  return n >= 1e7 ? `₹${fmt(n / 1e7)} crore` : n >= 1e5 ? `₹${fmt(n / 1e5)} lakh` : `₹${n.toLocaleString("en-IN")}`;
}

const range = (min: number | null, max: number | null, fmt: (n: number) => string) =>
  min != null && max != null ? (min === max ? fmt(min) : `${fmt(min)}–${fmt(max)}`) : min != null ? `from ${fmt(min)}` : max != null ? `up to ${fmt(max)}` : null;

export const keysText = (r: Pick<RequirementBrief, "keys_min" | "keys_max">) => {
  const t = range(r.keys_min, r.keys_max, String);
  return t ? `${t} keys` : null;
};

export const budgetText = (r: Pick<RequirementBrief, "budget_min" | "budget_max" | "budget_basis">) => {
  const t = range(r.budget_min, r.budget_max, inr);
  return t ? `${t}${r.budget_basis === "monthly_rent" ? " a month" : ""}` : null;
};
