import type { Metadata } from "next";
import LandingPage from "@/src/components/seo/LandingPage";
import RequirementBriefs from "@/src/components/requirements/RequirementBriefs";
import RequirementForm from "@/src/components/requirements/RequirementForm";
import YieldCalculator from "@/src/components/requirements/YieldCalculator";
import { relatedTo } from "@/src/lib/seoLinks";

const path = "/for-investors";

export const metadata: Metadata = {
  title: "Hospitality Real Estate Investment Opportunities in India",
  description:
    "Explore operational hotels, resorts and pre-leased hospitality assets. Compare keys, price, rent and lease terms, and see where each figure came from.",
  alternates: { canonical: path },
};

export default function Page() {
  return (
    <LandingPage
      path={path}
      breadcrumb="For Investors"
      eyebrow="For investors and buyers"
      heading="Find a hospitality asset that fits your investment plan"
      intro="Explore operational hotels, resorts and pre-leased hospitality assets across India. PreleaseHub helps investors discover relevant properties, understand the commercial information available and coordinate introductions and site visits before moving to due diligence."
      primaryCta={{ label: "Explore investment opportunities", href: "/listings" }}
      secondaryCta={{ label: "Submit your investment requirement", href: "#requirement" }}
      listingType={3}
      listingsHeading="Pre-leased hospitality assets"
      sections={[
        {
          heading: "What you can evaluate",
          bullets: [
            "Property fundamentals: location, number of keys, land and built-up area, condition and facilities.",
            "Lease fundamentals: rent, deposit, tenure, lock-in, escalation, termination rights and other obligations.",
            "Operator fundamentals: operator identity, experience, existing agreement and counterparty strength.",
            "Investment fundamentals: asking price, annual rent, price per key, capex, expenses, vacancy and lease risk.",
            "Information quality: what the owner supplied, what documents were reviewed, what was calculated and what remains unknown.",
          ],
        },
        {
          heading: "Know what the numbers mean",
          paragraphs: [
            "Every financial figure on a PreleaseHub listing shows whether it was supplied by the owner, supported by a document, calculated from disclosed inputs or taken from a published source. Missing figures are marked as not provided.",
          ],
        },
        {
          heading: "Services",
          bullets: [
            "Hospitality property discovery and shortlisting.",
            "Pre-leased asset comparisons.",
            "Property visit and owner-meeting coordination.",
            "Financial information collection and organisation.",
            "Independent legal, technical and financial due diligence through separately engaged professionals, where available.",
          ],
        },
        {
          heading: "Important",
          paragraphs: [
            "Investment returns are not guaranteed. Gross yield is not net yield. Buyers should conduct independent legal, financial, technical and regulatory due diligence before signing or paying.",
          ],
        },
      ]}
      related={relatedTo(path)}
    >
      <div className="mt-14 max-w-4xl">
        <YieldCalculator />
      </div>
      <RequirementBriefs heading="Current buyer and investor requirements" type="investor" />
      <div className="mt-14 max-w-4xl">
        <RequirementForm types={["investor", "buyer"]} heading="Submit your investment requirement" />
      </div>
    </LandingPage>
  );
}
