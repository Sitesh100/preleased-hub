// Visit records as the prospect and the lister see them (backend sharedVisit): Phase 4.
export interface SharedVisit {
  id: string;
  scheduled_at: string;
  mode: "physical" | "virtual";
  location_disclosure: "area_only" | "exact_address" | "shared_on_call";
  confirmation: "pending" | "confirmed";
  status: "scheduled" | "completed" | "cancelled" | "rescheduled";
  attendance: "attended" | "buyer_no_show" | "owner_no_show" | null;
  cancelled_by: "buyer" | "owner" | "preleasehub" | null;
}

export const whenIST = (iso: string) =>
  new Date(iso).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" });

export const MODE_LABEL = { physical: "Site visit", virtual: "Virtual meeting" } as const;
export const DISCLOSURE_LABEL = {
  area_only: "Area shared now; exact address before the visit",
  exact_address: "Exact address shared",
  shared_on_call: "Location shared on a call",
} as const;

export function visitState(v: SharedVisit): { label: string; tone: string } {
  if (v.status === "scheduled") return v.confirmation === "confirmed" ? { label: "Confirmed", tone: "bg-emerald-50 text-emerald-700" } : { label: "Awaiting confirmation", tone: "bg-amber-50 text-amber-700" };
  if (v.status === "completed") return v.attendance === "attended" ? { label: "Completed", tone: "bg-slate-100 text-slate-700" } : { label: "Did not go ahead", tone: "bg-slate-100 text-slate-600" };
  if (v.status === "rescheduled") return { label: "Rescheduled", tone: "bg-slate-100 text-slate-500" };
  return { label: `Cancelled${v.cancelled_by ? ` by ${v.cancelled_by === "preleasehub" ? "PreleaseHub" : v.cancelled_by}` : ""}`, tone: "bg-red-50 text-red-600" };
}
