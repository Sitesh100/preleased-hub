// API property rows -> the UI's Property shape. Shared by server pages (SEO) and client components.
import { listedDate } from "@/src/lib/date";
import { ApiProperty, Property, PropertyStatus } from "@/src/types/property";
import { typeLabel } from "@/src/lib/propertyFields";

function toNumber(value: unknown, fallback = 0): number {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

function toText(value: unknown, fallback: string): string {
  return typeof value === "string" && value.trim() ? value.trim() : fallback;
}

function toPropertyStatus(value: unknown): PropertyStatus {
  const v = typeof value === "string" ? value.toLowerCase().trim() : String(value);
  if (v === "lease" || v === "lease-ready" || v === "2") return "Lease-Ready";
  if (v === "sell" || v === "sale" || v === "1") return "Sale";
  return "Pre-Leased";
}

const mediaUrl = (path: string) =>
  path.startsWith("http://") || path.startsWith("https://") ? path : `${process.env.NEXT_PUBLIC_MEDIA_BASE_URL || ""}${path}`;

export function normalizeApiProperties(payload: unknown): Property[] {
  const data = payload && typeof payload === "object" && "data" in payload ? (payload as { data?: unknown }).data : payload;
  if (!Array.isArray(data)) return [];

  const out: Property[] = [];
  data.forEach((item, index) => {
    if (!item || typeof item !== "object") return;
    const p = item as Record<string, unknown>;
    const id = toText(p.id, `API-${index + 1}`);
    const listingType = toNumber(p.listing_type, 0);
    const propertyStatus = toPropertyStatus(listingType);
    const annualRentalIncome = toNumber(p.annual_rental_income, 0);
    const sellingPrice = toNumber(p.selling_price, 0);
    const expectedMonthlyRent = toNumber(p.expected_monthly_rent, 0);
    const documents = (Array.isArray(p.documents) ? p.documents : [])
      .filter((d): d is { id: string; document_file: string } =>
        d && typeof d === "object" && typeof d.document_file === "string" && d.document_file.trim() !== "")
      .map((d) => ({ id: String(d.id ?? ""), document_file: mediaUrl(d.document_file) }));

    out.push({
      id,
      propertyCode: toText(p.property_code, ""),
      slug: toText(p.slug, `${id.toLowerCase().replace(/\s+/g, "-")}-${index + 1}`),
      source: "listings",
      title: toText(p.property_name, `Property ${index + 1}`),
      city: toText(p.city, "Unknown City"),
      state: toText(p.location, toText(p.state, "")),
      country: toText(p.country, "India"),
      propertyType: toText(p.property_type_label, typeLabel(p.property_type)),
      areaInSqFt: toNumber(p.built_up_area, 0),
      totalPlotArea: toNumber(p.total_plot_area, 0) || undefined,
      rooms: toNumber(p.rooms, 0) || undefined,
      propertyPrice: sellingPrice,
      expectedMonthlyRent: expectedMonthlyRent || undefined,
      monthlyRent: listingType === 3 ? annualRentalIncome / 12 : expectedMonthlyRent,
      roi: listingType === 3 && sellingPrice > 0 ? (annualRentalIncome / sellingPrice) * 100 : 0,
      imageUrl: documents[0]?.document_file ?? "",
      currency: "₹",
      propertyStatus,
      statusLabel: toText(p.status, propertyStatus),
      listingType,
      description: toText(p.property_description, ""),
      highlights: [],
      amenities: [],
      leaseTerm: toText(p.lock_in_period, "N/A"),
      occupancyStatus: "N/A",
      listedDate: listedDate(p.created_at),
      createdAt: typeof p.created_at === "string" ? p.created_at : undefined,
      updatedAt: typeof p.updated_at === "string" ? p.updated_at : undefined,
      documents,
      typeId: toNumber(p.property_type, 0),
      isConfidential: p.is_confidential === true,
      priceOnRequest: p.price_on_request === true,
      keyRange: typeof p.key_range === "string" ? p.key_range : null,
      api: p as ApiProperty,
    });
  });
  return out;
}
