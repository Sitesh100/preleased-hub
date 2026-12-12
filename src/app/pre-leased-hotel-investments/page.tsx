import type { Metadata } from "next";
import LandingPage from "@/src/components/seo/LandingPage";
import { relatedTo } from "@/src/lib/seoLinks";

const path = "/pre-leased-hotel-investments";

export const metadata: Metadata = {
  title: "Pre-Leased Hotel Investments in India",
  description:
    "Explore pre-leased hotels and resorts in India with disclosed lease terms. Understand gross yield, lock-in and operator details before due diligence.",
  alternates: { canonical: path },
};

export default function Page() {
  return (
    <LandingPage
      path={path}
      breadcrumb="Pre-Leased Investments"
      eyebrow="Invest in hospitality"
      heading="Pre-leased hotel investments in India"
      intro="Explore pre-leased hospitality assets with disclosed lease terms, operator information and available investment data. A pre-leased property already has a lease agreement with an operator, so you can review the contracted rent before you buy."
      primaryCta={{ label: "See pre-leased properties", href: "/listings?intent=preleased" }}
      secondaryCta={{ label: "How to calculate rental yield", href: "/insights/how-to-calculate-hotel-rental-yield" }}
      listingType={3}
      listingsHeading="Pre-leased hospitality assets"
      sections={[
        {
          heading: "Gross yield is a starting point, not a return",
          paragraphs: [
            "Gross rental yield = annual contractual rent ÷ purchase price × 100. For example, a property priced at ₹5 crore with annual rent of ₹40 lakh has a gross yield of 8%.",
            "This simple figure does not include expenses, vacancy, taxes, financing costs, capital expenditure or rent default. It is not a net yield and it is not a promise of return.",
          ],
        },
        {
          heading: "What to check in a pre-leased hotel",
          bullets: [
            "Is the rent actually being paid on time?",
            "How long is the lease, what is the lock-in and what are the termination rights?",
            "Who is the operator, how experienced are they and what deposit have they paid?",
            "Who pays for repairs, insurance, property tax and capital expenditure?",
            "Is the property lawfully approved and licensed for hospitality use?",
          ],
        },
        {
          heading: "Important",
          paragraphs: [
            "Investment returns are not guaranteed. Buyers should complete independent legal, financial, technical and regulatory due diligence before committing to a transaction.",
          ],
        },
      ]}
      related={relatedTo(path)}
    />
  );
}
