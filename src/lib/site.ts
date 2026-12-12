// Server-side site constants + data loading for SEO pages (metadata, sitemap, server-rendered listings).
import { cache } from "react";
import { normalizeApiProperties } from "@/src/lib/normalizeProperty";
import type { Property } from "@/src/types/property";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://preleasehub.com").replace(/\/$/, "");
export const SITE_NAME = "PreleaseHub";
export const SITE_DESCRIPTION =
  "Discover, buy, sell and lease hotels, resorts and pre-leased hospitality assets across India. PreleaseHub connects owners, investors and operators with structured property information and dedicated transaction assistance.";
// <=160 chars for search snippets; the longer one is used in Organization schema.
export const SITE_META_DESCRIPTION =
  "Buy, sell and lease hotels, resorts and pre-leased hospitality assets across India. PreleaseHub connects owners, investors and operators.";
export const CONTACT_EMAIL = "connect@preleasehub.com";
export const SOCIAL_LINKS = ["https://instagram.com/preleasehub"];

const API = process.env.API_BASE_URL || process.env.NEXT_PUBLIC_API_BASE_URL || "";

// Approved public listings. Revalidated every 5 min; an API outage yields [] instead of a failed build/page.
export const getApprovedProperties = cache(async (): Promise<Property[]> => {
  try {
    const res = await fetch(`${API}/user/v1/property/listing/approve_property_view/`, { next: { revalidate: 300 } });
    if (!res.ok) return [];
    return normalizeApiProperties(await res.json());
  } catch {
    return [];
  }
});

export const propertyPath = (p: Pick<Property, "slug">) => `/property/${p.slug}`;

// Published, anonymised buyer / investor / operator briefs (Phase 3). [] when none or the API is down.
export async function getRequirementBriefs(type?: "buyer" | "investor" | "operator") {
  try {
    const res = await fetch(`${API}/user/v1/requirement/public_requirement_briefs/${type ? `?type=${type}` : ""}`, { next: { revalidate: 300 } });
    if (!res.ok) return [];
    return ((await res.json()).data ?? []) as import("@/src/lib/requirements").RequirementBrief[];
  } catch {
    return [];
  }
}
