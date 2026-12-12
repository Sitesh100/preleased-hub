import type { Metadata } from "next";
import LandingPage from "@/src/components/seo/LandingPage";
import { relatedTo } from "@/src/lib/seoLinks";

const path = "/sell-your-hotel";

export const metadata: Metadata = {
  title: "Sell or Lease Your Hotel in India",
  description:
    "Selling or leasing your hotel or resort? List it on PreleaseHub to reach buyers, investors and hotel operators, with our team coordinating visits.",
  alternates: { canonical: path },
};

export default function Page() {
  return (
    <LandingPage
      path={path}
      breadcrumb="Sell Your Hotel"
      eyebrow="For owners"
      heading="Sell or lease your hotel"
      intro="Present your hotel, resort or hospitality asset to potential buyers, investors and operating partners. Whether you are considering an outright sale, a long-term lease or selling a pre-leased property, PreleaseHub helps you organise the property information and coordinate relevant introductions."
      primaryCta={{ label: "List your property", href: "/post-property" }}
      secondaryCta={{ label: "Talk to our team", href: "/contact" }}
      sections={[
        {
          heading: "What we can help with",
          bullets: [
            "Property listing and presentation.",
            "Review of the details and documents you submit.",
            "Introductions to relevant buyers and operators.",
            "Site-visit scheduling, meeting updates and follow-up.",
            "Negotiation and transaction coordination within the agreed service scope.",
          ],
        },
        {
          heading: "What to keep ready",
          paragraphs: [
            "Basic property details, room and facility information, your commercial expectations, proof of your authority to list, relevant licences and approvals, recent photos and any operating or financial information you can share.",
          ],
        },
        {
          heading: "What happens after you submit",
          paragraphs: [
            "Our team reviews the information, contacts you for anything missing, confirms what can be shown publicly and explains the next steps. A submitted listing is not automatically a legally or financially verified asset.",
          ],
        },
      ]}
      related={relatedTo(path)}
    />
  );
}
