import type { Metadata } from "next";
import LandingPage from "@/src/components/seo/LandingPage";
import RequirementBriefs from "@/src/components/requirements/RequirementBriefs";
import { relatedTo } from "@/src/lib/seoLinks";

const path = "/for-owners";

export const metadata: Metadata = {
  title: "For Hotel Owners: List, Sell or Lease Your Property",
  description:
    "Sell your hotel, lease your resort or find an operator. PreleaseHub presents your property clearly and coordinates relevant buyer and operator interest.",
  alternates: { canonical: path },
};

export default function Page() {
  return (
    <LandingPage
      path={path}
      breadcrumb="For Owners"
      eyebrow="For property owners"
      heading="List or lease your hospitality property"
      intro="Looking to sell your hotel, lease your resort or find an operator for your hospitality asset? PreleaseHub helps you present the property clearly and coordinate relevant buyer and operator interest."
      primaryCta={{ label: "List your property", href: "/post-property" }}
      secondaryCta={{ label: "Talk to our team", href: "/contact" }}
      sections={[
        {
          heading: "What we can help with",
          bullets: [
            "Property listing and presentation.",
            "Review of submitted details and documents.",
            "Relevant buyer and operator introductions.",
            "Site-visit scheduling.",
            "Meeting updates and follow-up.",
            "Negotiation and transaction coordination within the agreed service scope.",
          ],
        },
        {
          heading: "What you should keep ready",
          paragraphs: [
            "Basic property details, room and facility information, commercial expectations, proof of your authority to list, relevant licences and approvals, recent photos and any available operating or financial information.",
          ],
        },
        {
          heading: "Prefer not to advertise openly?",
          paragraphs: [
            "Choose a confidential listing. The public page then shows only the category, a broad location and a key range; the property name, exact location, photos and financials are shared only with qualified parties, with your approval.",
          ],
        },
        {
          heading: "What happens next",
          paragraphs: [
            "After submission, our team reviews the information, contacts you for missing details, confirms what can be shown publicly and explains the next steps. A submitted listing is not automatically a legally or financially verified asset.",
          ],
        },
      ]}
      related={relatedTo(path)}
    >
      <RequirementBriefs heading="What buyers and operators are looking for" />
    </LandingPage>
  );
}
