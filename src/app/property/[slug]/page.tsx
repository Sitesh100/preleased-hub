import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PropertyDetailPage from "@/src/components/property/PropertyDetailPage";
import JsonLd from "@/src/components/seo/JsonLd";
import { getApprovedProperties, propertyPath, SITE_URL } from "@/src/lib/site";
import type { Property } from "@/src/types/property";

interface PropertyPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ id?: string | string[] }>;
}

// Old links carry ?source=listings&id=…; the slug alone is enough now, id is only a fallback.
async function findProperty(slug: string, id?: string | string[]) {
  const all = await getApprovedProperties();
  const rawId = Array.isArray(id) ? id[0] : id;
  return all.find((p) => p.slug === slug) ?? (rawId ? all.find((p) => p.id === rawId) : undefined);
}

// "Hotel for Sale in Udaipur" / "Resort for Lease in Shimla" / "Pre-Leased Hotel in Jaipur"
function headline(p: Property) {
  if (p.propertyStatus === "Sale") return `${p.propertyType} for Sale in ${p.city}`;
  if (p.propertyStatus === "Lease-Ready") return `${p.propertyType} for Lease in ${p.city}`;
  return `Pre-Leased ${p.propertyType} in ${p.city}`;
}

function summary(p: Property) {
  const bits = [p.rooms ? `${p.rooms} keys` : "", p.areaInSqFt ? `${p.areaInSqFt.toLocaleString("en-IN")} sq ft` : ""].filter(Boolean);
  const text = `${headline(p)}${bits.length ? ` · ${bits.join(" · ")}` : ""}. ${p.description.replace(/<[^>]*>/g, "")}`;
  return text.replace(/\s+/g, " ").slice(0, 155).trim();
}

export async function generateMetadata({ params, searchParams }: PropertyPageProps): Promise<Metadata> {
  const p = await findProperty((await params).slug, (await searchParams).id);
  if (!p) return { title: "Property not found", robots: { index: false } };
  const title = `${p.title} – ${headline(p)}`;
  const description = summary(p);
  return {
    title,
    description,
    alternates: { canonical: propertyPath(p) },
    // A confidential teaser has nothing worth indexing; it is also left out of the sitemap.
    ...(p.isConfidential && { robots: { index: false, follow: true } }),
    openGraph: { type: "website", title, description, url: propertyPath(p), images: [p.imageUrl ? { url: p.imageUrl, alt: p.title } : "/opengraph-image"] },
    twitter: { card: "summary_large_image", title, description, images: [p.imageUrl || "/opengraph-image"] },
  };
}

export default async function PropertyPage({ params, searchParams }: PropertyPageProps) {
  const p = await findProperty((await params).slug, (await searchParams).id);
  if (!p) notFound();

  const all = await getApprovedProperties();
  // Same type or city first, then anything else, so the block is never empty when other listings exist.
  const others = all.filter((r) => r.id !== p.id);
  const close = (r: Property) => r.typeId === p.typeId || r.city === p.city;
  const related = [...others.filter(close), ...others.filter((r) => !close(r))].slice(0, 3);

  const url = `${SITE_URL}${propertyPath(p)}`;
  const api = p.api;
  const price = p.priceOnRequest ? undefined : p.propertyStatus === "Lease-Ready" ? p.expectedMonthlyRent : p.propertyPrice;
  const amenities = ([
    ["has_pool", "Swimming pool"], ["has_restaurant", "Restaurant"], ["has_banquet", "Banquet / event space"],
    ["has_garden", "Garden"], ["staff_accommodation", "Staff accommodation"],
  ] as const).filter(([k]) => api[k] != null).map(([k, name]) => ({ "@type": "LocationFeatureSpecification", name, value: api[k] === true }));
  const listing = p.isConfidential ? null : {
    "@context": "https://schema.org",
    "@type": "RealEstateListing",
    name: p.title,
    description: p.description.replace(/<[^>]*>/g, ""),
    url,
    image: p.documents?.length ? p.documents.map((d) => d.document_file) : undefined,
    datePosted: p.createdAt,
    identifier: p.propertyCode || undefined,
    about: {
      "@type": p.propertyType === "Resort" ? "Resort" : p.typeId === 8 || p.typeId === 9 ? "Place" : "Hotel",
      name: p.title,
      numberOfRooms: p.rooms,
      floorSize: p.areaInSqFt ? { "@type": "QuantitativeValue", value: p.areaInSqFt, unitCode: "FTK" } : undefined,
      amenityFeature: amenities.length ? amenities : undefined,
      address: {
        "@type": "PostalAddress",
        addressLocality: p.city,
        addressRegion: typeof api.state === "string" && api.state ? api.state : undefined,
        addressCountry: "IN",
      },
      geo: api.latitude != null && api.longitude != null ? { "@type": "GeoCoordinates", latitude: api.latitude, longitude: api.longitude } : undefined,
    },
    offers: price
      ? {
          "@type": "Offer",
          price,
          priceCurrency: "INR",
          businessFunction: p.propertyStatus === "Lease-Ready" ? "http://purl.org/goodrelations/v1#LeaseOut" : "http://purl.org/goodrelations/v1#Sell",
          ...(p.propertyStatus === "Lease-Ready" && { priceSpecification: { "@type": "UnitPriceSpecification", price, priceCurrency: "INR", unitText: "MONTH" } }),
        }
      : undefined,
  };
  const breadcrumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Properties", item: `${SITE_URL}/listings` },
      { "@type": "ListItem", position: 3, name: p.title, item: url },
    ],
  };

  return (
    <>
      {listing && <JsonLd data={listing} />}
      <JsonLd data={breadcrumbs} />
      <PropertyDetailPage property={p} backHref="/listings" backLabel="Listings" related={related} />
    </>
  );
}
