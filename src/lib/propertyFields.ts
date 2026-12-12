// One description of every listing field: drives the listing form, the property page and the completeness
// meter. Field keys are the API's (backend/src/lib/properties.js); keep labels and options in step with it.

export const PROPERTY_TYPE_OPTIONS = [
  { value: 1, label: "Hotel" },
  { value: 6, label: "Boutique Hotel" },
  { value: 2, label: "Resort" },
  { value: 3, label: "Villa" },
  { value: 4, label: "Service Apartment" },
  { value: 5, label: "Holiday Home" },
  { value: 7, label: "Homestay" },
  { value: 10, label: "Hospitality Business" },
  { value: 8, label: "Hotel Land" },
  { value: 9, label: "Development Opportunity" },
] as const;

export const typeLabel = (v: unknown) => PROPERTY_TYPE_OPTIONS.find((o) => o.value === Number(v))?.label ?? "Hospitality property";

// Land / development: no rooms or built-up area yet; plot area is required instead (same rule as the API).
export const LAND_TYPES = [8, 9];
export const isLand = (type: unknown) => LAND_TYPES.includes(Number(type));
// Types where restaurants, banquets and a room mix are usual questions.
const HOTEL_LIKE = [1, 2, 4, 6, 10];

export const LISTING_TYPE_LABEL: Record<number, string> = { 1: "For sale", 2: "For lease", 3: "Pre-leased sale" };

export const SOURCE_LABEL: Record<string, string> = {
  owner_supplied: "Owner supplied",
  document_reviewed: "Document reviewed",
  platform_calculated: "Platform calculated",
  official_source: "Official source",
  not_provided: "Not provided",
};

export const LISTER_ROLES = [
  { value: "owner", label: "Owner" },
  { value: "director", label: "Director / partner of the owning company" },
  { value: "authorised_representative", label: "Authorised representative" },
  { value: "broker", label: "Broker" },
  { value: "mandate_holder", label: "Mandate holder" },
] as const;

export type FieldKind = "int" | "money" | "decimal" | "pct" | "text" | "longtext" | "yesno" | "select";

export interface FieldDef {
  key: string;
  label: string;
  kind: FieldKind;
  unit?: string;
  placeholder?: string;
  hint?: string;
  options?: readonly { value: string; label: string }[];
  // Shown only when this returns true (defaults to always).
  show?: (type: number | null, listingType: number) => boolean;
}

const notLand = (type: number | null) => !isLand(type);
const hotelLike = (type: number | null) => type == null || HOTEL_LIKE.includes(type);
const leased = (_: number | null, listingType: number) => listingType === 2 || listingType === 3;

export const OPERATIONAL_STATUS = [
  { value: "operational", label: "Operational" },
  { value: "non_operational", label: "Not operational" },
  { value: "under_construction", label: "Under construction" },
] as const;

export const LEASE_STRUCTURE = [
  { value: "fixed_rent", label: "Fixed rent" },
  { value: "revenue_share", label: "Revenue share" },
  { value: "mg_plus_revenue_share", label: "Minimum guarantee + revenue share" },
  { value: "management_contract", label: "Management contract" },
  { value: "lease_and_operate", label: "Lease and operate" },
  { value: "joint_venture", label: "Joint venture" },
  { value: "other", label: "Other" },
] as const;

export const PHYSICAL: FieldDef[] = [
  { key: "floors", label: "Floors", kind: "int", placeholder: "e.g. 4", show: notLand },
  { key: "property_age", label: "Property age", kind: "int", unit: "years", placeholder: "e.g. 12", show: notLand },
  {
    key: "room_mix", label: "Room mix", kind: "text", placeholder: "e.g. 30 deluxe, 10 suites, 2 villas",
    hint: "Room categories and how many of each", show: (t) => notLand(t) && hotelLike(t),
  },
  { key: "has_restaurant", label: "Restaurant", kind: "yesno", show: notLand },
  { key: "restaurant_covers", label: "Restaurant seating", kind: "int", unit: "covers", placeholder: "e.g. 80", show: (t) => notLand(t) && hotelLike(t) },
  { key: "has_banquet", label: "Banquet / event space", kind: "yesno", show: (t) => notLand(t) && hotelLike(t) },
  { key: "banquet_capacity", label: "Banquet capacity", kind: "int", unit: "guests", placeholder: "e.g. 300", show: (t) => notLand(t) && hotelLike(t) },
  { key: "has_pool", label: "Swimming pool", kind: "yesno", show: notLand },
  { key: "has_garden", label: "Garden / lawn", kind: "yesno", show: notLand },
  { key: "parking_slots", label: "Parking", kind: "int", unit: "cars", placeholder: "e.g. 40" },
  { key: "staff_accommodation", label: "Staff accommodation", kind: "yesno", show: notLand },
];

export const OPERATING: FieldDef[] = [
  { key: "operational_status", label: "Operating status", kind: "select", options: OPERATIONAL_STATUS, show: notLand },
  { key: "current_operator", label: "Current operator", kind: "text", placeholder: "Company running the property today", show: notLand },
  { key: "current_brand", label: "Current brand", kind: "text", placeholder: "e.g. an independent or a chain brand", show: notLand },
  {
    key: "licence_status", label: "Licences and approvals", kind: "longtext",
    placeholder: "e.g. Hotel licence, FSSAI, fire NOC (valid till 2027), excise", show: notLand,
  },
];

// Price fields live in the form's commercial step (they depend on the transaction type); listed here for display.
export const COMMERCIAL: FieldDef[] = [
  { key: "lease_tenure", label: "Lease tenure", kind: "text", placeholder: "e.g. 15 years", show: leased },
  { key: "escalation", label: "Rent escalation", kind: "text", placeholder: "e.g. 15% every 3 years", show: leased },
  { key: "lease_structure", label: "Lease structure", kind: "select", options: LEASE_STRUCTURE, show: leased },
  { key: "revenue_share_terms", label: "Revenue share terms", kind: "longtext", placeholder: "e.g. higher of ₹12 lakh/month or 18% of revenue", show: leased },
  { key: "ffe_included", label: "Furniture, fixtures & equipment included", kind: "yesno", show: notLand },
];

export const FINANCIAL: FieldDef[] = [
  { key: "adr", label: "Average daily rate (ADR)", kind: "money", placeholder: "e.g. 6,500", show: notLand },
  { key: "occupancy_pct", label: "Occupancy", kind: "pct", placeholder: "e.g. 68", show: notLand },
  { key: "revpar", label: "RevPAR", kind: "money", placeholder: "e.g. 4,400", hint: "Revenue per available room", show: notLand },
  { key: "annual_revenue", label: "Annual revenue", kind: "money", placeholder: "e.g. 7,20,00,000", show: notLand },
  { key: "gop", label: "Gross operating profit (GOP)", kind: "money", placeholder: "e.g. 2,10,00,000", hint: "Negative if a loss", show: notLand },
  { key: "capex_required", label: "Capex required", kind: "money", placeholder: "e.g. 1,50,00,000", hint: "Investment needed before or after handover" },
  { key: "financial_period", label: "Period these figures cover", kind: "text", placeholder: "e.g. FY 2025-26", show: notLand },
];

export const PRICE_FIELDS: FieldDef[] = [
  { key: "selling_price", label: "Asking price", kind: "money", show: (_, l) => l === 1 || l === 3 },
  { key: "expected_monthly_rent", label: "Expected monthly rent", kind: "money", show: (_, l) => l === 2 },
  { key: "security_deposit", label: "Security deposit", kind: "money", show: (_, l) => l === 2 },
  { key: "annual_rental_income", label: "Annual rent from the operator", kind: "money", show: (_, l) => l === 3 },
  { key: "lock_in_period", label: "Lock-in period", kind: "text", show: (_, l) => l === 3 },
];

export const visible = (defs: FieldDef[], type: number | null, listingType: number) =>
  defs.filter((d) => !d.show || d.show(type, listingType));

const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;

// Display text for a stored value; null when the value was not provided.
export function formatField(def: FieldDef, v: unknown): string | null {
  if (v == null || v === "") return null;
  switch (def.kind) {
    case "yesno": return v ? "Yes" : "No";
    case "money": return Number(v) < 0 ? `−${inr(Math.abs(Number(v)))}` : inr(Number(v));
    case "pct": return `${Number(v)}%`;
    case "int": return `${Number(v).toLocaleString("en-IN")}${def.unit ? ` ${def.unit}` : ""}`;
    case "select": return def.options?.find((o) => o.value === v)?.label ?? String(v);
    default: return String(v);
  }
}

// Completeness meter while the owner types. Mirrors completeness() in backend/src/lib/serializers.js,
// which the dashboard and admin show once the listing is saved.
export function completeness(v: Record<string, unknown>, photos: number) {
  const has = (k: string) => v[k] != null && v[k] !== "";
  const type = Number(v.property_type) || null;
  const lt = Number(v.listing_type);
  const land = isLand(type);
  const checks: [string, boolean][] = [
    ["Name, city and location", has("property_name") && has("city") && has("location")],
    ["State", has("state")],
    ["Description", String(v.property_description ?? "").trim().length >= 80],
    ["At least 3 photos", photos >= 3],
    ["Plot area", has("total_plot_area")],
    ...(land ? [] : ([
      ["Rooms / keys", has("rooms")],
      ["Built-up area", has("built_up_area")],
      ...(hotelLike(type) && type != null ? ([["Room mix", has("room_mix")]] as [string, boolean][]) : []),
      ["Floors", has("floors")],
      ["Property age", has("property_age")],
      ["Restaurant and pool details", has("has_restaurant") && has("has_pool")],
      ["Parking", has("parking_slots")],
      ["Operating status", has("operational_status")],
      ["Licences and approvals", has("licence_status")],
    ] as [string, boolean][])),
    ...(lt === 1 || lt === 3 ? [["Asking price", has("selling_price")] as [string, boolean]] : []),
    ...(lt === 2 ? ([["Expected rent", has("expected_monthly_rent")], ["Security deposit", has("security_deposit")]] as [string, boolean][]) : []),
    ...(lt === 3 ? ([["Annual rent from the operator", has("annual_rental_income")], ["Lock-in period", has("lock_in_period")], ["Current operator", has("current_operator")]] as [string, boolean][]) : []),
    ...(lt === 2 || lt === 3 ? ([["Lease tenure", has("lease_tenure")], ["Rent escalation", has("escalation")], ["Lease structure", has("lease_structure")]] as [string, boolean][]) : []),
    ...(!land && v.operational_status === "operational"
      ? ([["Average daily rate (ADR)", has("adr")], ["Occupancy", has("occupancy_pct")], ["Annual revenue", has("annual_revenue")], ["Financial period", has("financial_period")]] as [string, boolean][])
      : []),
  ];
  const missing = checks.filter(([, ok]) => !ok).map(([label]) => label);
  return { percent: Math.round(((checks.length - missing.length) / checks.length) * 100), missing };
}
