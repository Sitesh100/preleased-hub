import type { Metadata } from "next";
import LandingPage from "@/src/components/seo/LandingPage";
import RequirementForm from "@/src/components/requirements/RequirementForm";
import { relatedTo } from "@/src/lib/seoLinks";

const path = "/for-operators";

export const metadata: Metadata = {
  title: "For Hotel Operators: Find Your Next Hospitality Property",
  description:
    "Expanding into a new city or taking over a hotel? Share your operator requirement and PreleaseHub coordinates introductions to suitable properties.",
  alternates: { canonical: path },
};

export default function Page() {
  return (
    <LandingPage
      path={path}
      breadcrumb="For Operators"
      eyebrow="For hotel operators and brands"
      heading="Find your next hospitality property"
      intro="Looking to expand into a new city, take over an operating hotel or manage a new hospitality asset? PreleaseHub helps operators discover properties available for lease, management arrangements and strategic operating partnerships."
      primaryCta={{ label: "Submit your operator requirement", href: "#requirement" }}
      secondaryCta={{ label: "Browse properties for lease", href: "/hotels-for-lease-in-india" }}
      listingType={2}
      listingsHeading="Properties available for lease"
      sections={[
        {
          heading: "Tell us your requirement",
          paragraphs: [
            "Preferred city or destination, hotel category, preferred number of rooms, commercial budget, lease or management preference, capex capacity, required amenities and target opening date. You can submit a brief even when no current listing fits.",
          ],
        },
        {
          heading: "What happens after you submit",
          paragraphs: [
            "Our team reviews your brief and compares it with relevant properties and owner requirements available to us. When a suitable opportunity is identified, we coordinate an introduction with your permission. Your company and contact details are not shared with an owner without your consent.",
          ],
        },
      ]}
      related={relatedTo(path)}
    >
      <div className="mt-14 max-w-4xl">
        <RequirementForm types={["operator"]} heading="Submit your operator requirement" />
      </div>
    </LandingPage>
  );
}
