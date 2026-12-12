import type { Metadata } from "next";
import LandingPage from "@/src/components/seo/LandingPage";
import { relatedTo } from "@/src/lib/seoLinks";

const path = "/hotels-for-lease-in-india";

export const metadata: Metadata = {
  title: "Hotels for Lease in India",
  description:
    "Find hotels and resorts for long-term lease across India. Compare monthly rent, deposit, lock-in and facilities, then arrange a visit with our team.",
  alternates: { canonical: path },
};

export default function Page() {
  return (
    <LandingPage
      path={path}
      breadcrumb="Hotels for Lease"
      eyebrow="Lease and operate"
      heading="Hotels for lease in India"
      intro="Looking to take a hotel or resort on lease and operate it? Browse hospitality properties available for long-term lease, review the commercial terms the owner has shared and let a PreleaseHub relationship manager coordinate a site visit."
      primaryCta={{ label: "See lease-ready hotels", href: "/listings?intent=lease" }}
      secondaryCta={{ label: "Submit your expansion requirement", href: "/for-operators#requirement" }}
      listingType={2}
      listingsHeading="Hotels currently available for lease"
      sections={[
        {
          heading: "Lease terms to compare",
          bullets: [
            "Monthly rent and the rent structure: fixed rent, revenue share, or minimum guarantee plus revenue share.",
            "Security deposit, lease tenure, lock-in period and annual escalation.",
            "Who pays for repairs, capital expenditure, insurance and property tax.",
            "Furniture, fixtures and equipment included with the property.",
            "Licences needed to operate and whether they can be transferred.",
          ],
        },
        {
          heading: "Fit matters as much as rent",
          paragraphs: [
            "A property only works for an operator if the location, key count, guest segment and capex budget match the brand. Share your requirement and our team will compare it with properties and owner requirements available to us.",
          ],
        },
      ]}
      related={relatedTo(path)}
    />
  );
}
