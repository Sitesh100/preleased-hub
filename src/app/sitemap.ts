import type { MetadataRoute } from "next";
import { ARTICLES } from "@/src/content/insights";
import { getApprovedProperties, propertyPath, SITE_URL } from "@/src/lib/site";
import { SEO_PAGES } from "@/src/lib/seoLinks";
import { statePath, statesWithListings } from "@/src/lib/indianStates";

export const revalidate = 3600; // new approved listings appear within the hour

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = ["/", "/listings", "/post-property", "/about", "/contact", "/disclaimer", "/how-it-works", ...SEO_PAGES.map((l) => l.href)];
  const properties = await getApprovedProperties();

  return [
    ...pages.map((path) => ({ url: `${SITE_URL}${path === "/" ? "" : path}` })),
    // Only states with a live listing; empty ones are noindex.
    ...statesWithListings(properties).map((s) => ({ url: `${SITE_URL}${statePath(s.state)}` })),
    ...ARTICLES.map((a) => ({ url: `${SITE_URL}/insights/${a.slug}`, lastModified: a.updated })),
    // Confidential teasers are noindex and left out.
    ...properties.filter((p) => !p.isConfidential).map((p) => ({
      url: `${SITE_URL}${propertyPath(p)}`,
      lastModified: p.updatedAt ?? p.createdAt,
      images: p.imageUrl ? [p.imageUrl] : undefined,
    })),
  ];
}
