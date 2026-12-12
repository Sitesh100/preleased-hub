import type { Metadata } from "next";
import { notFound } from "next/navigation";
import LandingPage from "@/src/components/seo/LandingPage";
import { relatedTo } from "@/src/lib/seoLinks";
import { getApprovedProperties } from "@/src/lib/site";
import { forSaleIn, stateFromSlug, statePath, stateSlug, statesWithListings } from "@/src/lib/indianStates";

interface Props {
  params: Promise<{ state: string }>;
}

// Pre-built for states with listings; other valid states render on request (noindex while empty).
export async function generateStaticParams() {
  return statesWithListings(await getApprovedProperties()).map((s) => ({ state: stateSlug(s.state) }));
}

async function load(params: Props["params"]) {
  const state = stateFromSlug((await params).state);
  if (!state) notFound();
  const all = await getApprovedProperties();
  return { state, listings: forSaleIn(all, state), others: statesWithListings(all).filter((s) => s.state !== state) };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { state, listings } = await load(params);
  return {
    title: `Hotels for Sale in ${state}`,
    // ≤160 chars even for the longest state name.
    description: `Hotels, resorts and pre-leased hotels for sale in ${state}: keys, location and price, with site visits arranged by PreleaseHub.`,
    alternates: { canonical: statePath(state) },
    // A state page with nothing listed is thin: keep it out of search until a listing goes live.
    ...(listings.length === 0 && { robots: { index: false, follow: true } }),
  };
}

export default async function Page({ params }: Props) {
  const { state, listings, others } = await load(params);
  const path = statePath(state);
  return (
    <LandingPage
      path={path}
      parent={{ label: "Hotels for Sale", href: "/hotels-for-sale-in-india" }}
      breadcrumb={state}
      eyebrow="Buy a hospitality asset"
      heading={`Hotels for sale in ${state}`}
      intro={`Hotels, resorts and pre-leased hospitality assets currently listed for sale in ${state}. Each listing shows what the owner has shared and our team has reviewed; a PreleaseHub relationship manager helps you move from first interest to a site visit and commercial discussion.`}
      primaryCta={{ label: "Explore all properties", href: "/listings?intent=sell" }}
      secondaryCta={{ label: "Tell us your requirement", href: "/for-investors#requirement" }}
      listings={listings}
      listingsHeading={`${listings.length} ${listings.length === 1 ? "property" : "properties"} for sale in ${state}`}
      sections={[]}
      related={[
        ...others.map((s) => ({ label: `Hotels for sale in ${s.state}`, href: statePath(s.state) })),
        ...relatedTo(path),
      ]}
    />
  );
}
