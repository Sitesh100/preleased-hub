import type { Metadata } from "next";
import LandingPage from "@/src/components/seo/LandingPage";
import { relatedTo } from "@/src/lib/seoLinks";

const path = "/find-hotel-operator";

export const metadata: Metadata = {
  title: "Find a Hotel Operator or Property in India",
  description:
    "Owners seeking a hotel operator and operators seeking their next property share requirements with PreleaseHub; we coordinate introductions with consent.",
  alternates: { canonical: path },
};

export default function Page() {
  return (
    <LandingPage
      path={path}
      breadcrumb="Hotel Operator Matching"
      eyebrow="Owners and operators"
      heading="Find a hotel operator, or your next property"
      intro="Owners want an operator that suits the property. Operators want a property that suits the brand. PreleaseHub collects requirements from both sides and coordinates introductions when the location, size and commercial model line up."
      primaryCta={{ label: "Owner: list your property", href: "/post-property" }}
      secondaryCta={{ label: "Operator: share your requirement", href: "/for-operators#requirement" }}
      sections={[
        {
          heading: "For operators: what to share",
          bullets: [
            "Preferred cities, states or destinations.",
            "Property type: business hotel, resort, boutique hotel, serviced apartment or homestay.",
            "Minimum and preferred number of keys.",
            "Commercial model: lease, management contract, franchise, revenue share or acquisition.",
            "Rent, deposit or capex budget, property condition and target opening date.",
          ],
        },
        {
          heading: "For owners: commercial models to consider",
          bullets: [
            "Fixed rent lease.",
            "Revenue share, or a minimum guarantee plus revenue share.",
            "Management contract with the owner retaining the business.",
            "Lease-and-operate, or a joint venture for new development.",
          ],
        },
        {
          heading: "How matching works",
          paragraphs: [
            "Our team reviews each brief and compares it with relevant properties and owner requirements available to us. When a suitable opportunity is identified, we coordinate an introduction with your permission. Confidential details are shared only with consent.",
          ],
        },
      ]}
      related={relatedTo(path)}
    />
  );
}
