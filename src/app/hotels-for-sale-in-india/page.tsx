import type { Metadata } from "next";
import LandingPage from "@/src/components/seo/LandingPage";
import Link from "next/link";
import { relatedTo } from "@/src/lib/seoLinks";
import { getApprovedProperties } from "@/src/lib/site";
import { statePath, statesWithListings } from "@/src/lib/indianStates";

const path = "/hotels-for-sale-in-india";

export const metadata: Metadata = {
  title: "Hotels for Sale in India",
  description:
    "Explore hotels, resorts and boutique stays for sale across India. Review key count, location and asking price, then arrange a site visit with our team.",
  alternates: { canonical: path },
};

export default async function Page() {
  const states = statesWithListings(await getApprovedProperties());
  return (
    <LandingPage
      path={path}
      breadcrumb="Hotels for Sale"
      eyebrow="Buy a hospitality asset"
      heading="Hotels for sale in India"
      intro="Explore hotels, resorts and boutique stays available for acquisition across India. Each listing shows the information the owner has shared, and a PreleaseHub relationship manager helps you move from first interest to a site visit and commercial discussion."
      primaryCta={{ label: "Explore all properties", href: "/listings?intent=sell" }}
      secondaryCta={{ label: "Tell us your requirement", href: "/for-investors#requirement" }}
      listingType={1}
      listingsHeading="Hotels currently listed for sale"
      sections={[
        {
          heading: "What to look at before you shortlist a hotel",
          bullets: [
            "Location and demand drivers: business, leisure, pilgrimage or transit travel.",
            "Number of keys, room mix, restaurant, banquet and parking facilities.",
            "Operating status: operational, closed or under construction, and the current operator or brand.",
            "Asking price and price per key compared with similar assets in the same city.",
            "Licences, approvals and any capital expenditure needed before or after purchase.",
          ],
        },
        {
          heading: "How buying through PreleaseHub works",
          paragraphs: [
            "Open a property and click Show Interest. A relationship manager contacts you to understand your budget, purpose and timeline, then coordinates with the owner and arranges a physical or virtual visit where the owner agrees.",
            "PreleaseHub does not replace legal, financial or technical due diligence. Buyers should appoint independent advisers before signing or paying.",
          ],
        },
      ]}
      related={relatedTo(path)}
    >
      {states.length > 0 && (
        <section className="mt-14 max-w-3xl">
          <h2 className="font-display text-2xl font-semibold text-slate-900">Browse by state</h2>
          <ul className="mt-4 flex flex-wrap gap-2">
            {states.map((s) => (
              <li key={s.state}>
                <Link href={statePath(s.state)} className="inline-block rounded-full border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:border-slate-500">
                  {s.state} <span className="text-slate-400">({s.count})</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </LandingPage>
  );
}
