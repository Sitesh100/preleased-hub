// Display label, e.g. "Hotel", "Boutique Hotel", "Hotel Land" (see PROPERTY_TYPE_OPTIONS in lib/propertyFields).
export type PropertyType = string;

export type PropertySource = "listings";
export type PropertyStatus = "Pre-Leased" | "Lease-Ready" | "Sale";

export interface PropertyDocument {
  id: string;
  document_file: string;
}

export interface Property {
  id: string;
  propertyCode?: string; // public listing reference, e.g. PH-1001
  slug: string;
  source: PropertySource;
  title: string;
  city: string;
  state: string;
  country: string;
  propertyType: PropertyType;
  areaInSqFt: number;
  totalPlotArea?: number;
  rooms?: number;
  propertyPrice: number;
  expectedMonthlyRent?: number;
  monthlyRent: number;
  roi: number;
  imageUrl: string;
  currency?: string;
  propertyStatus: PropertyStatus;
  statusLabel: string;
  listingType: number;
  description: string;
  highlights: string[];
  amenities: string[];
  leaseTerm: string;
  occupancyStatus: string;
  listedDate: string;
  createdAt?: string; // ISO, for sitemap lastmod / schema datePosted
  updatedAt?: string; // ISO, "last updated"
  documents?: PropertyDocument[];
  typeId: number; // API property_type
  isConfidential: boolean; // teaser only: no name, address, exact numbers or photos (enforced by the API)
  priceOnRequest: boolean; // price fields withheld by the owner
  keyRange: string | null; // e.g. "20–50 keys"
  api: ApiProperty; // the public API record, for the detail blocks (formatted via lib/propertyFields)
}

// Public API property (backend publicProperty). Missing / null = not provided.
export interface ApiProperty {
  [key: string]: unknown;
  field_sources?: Record<string, string>;
  is_confidential?: boolean;
  price_on_request?: boolean;
  verifications?: import("@/src/lib/verification").Verification[];
}

export function formatCurrency(amount: number, currency = "$"): string {
  return `${currency}${amount.toLocaleString(currency === "₹" ? "en-IN" : "en-US")}`;
}

export function formatLocation(property: Pick<Property, "city" | "state" | "country">) {
  return [property.city, property.state, property.country].filter(Boolean).join(", ");
}
