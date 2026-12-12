// Insights articles. Add an entry here to publish: the index, article page, sitemap and schema pick it up.
// Every article must be original, cite sources with year for market data, and be reviewed before publishing.
import type { ReactNode } from "react";
import Link from "next/link";

export interface Article {
  slug: string;
  title: string; // H1
  metaTitle: string;
  description: string;
  published: string; // ISO date
  updated: string; // ISO date
  category: string;
  body: ReactNode;
  // Required whenever the article quotes market data (guide §11): named source + year, linked.
  sources?: { title: string; publisher: string; year: number; url: string }[];
}

const h2 = "mt-10 font-display text-2xl font-semibold text-slate-900";
const p = "mt-4 leading-relaxed text-slate-700";

export const ARTICLES: Article[] = [
  {
    slug: "how-to-calculate-hotel-rental-yield",
    title: "How to Calculate Rental Yield on a Pre-Leased Hotel",
    metaTitle: "Hotel Rental Yield: How to Calculate It",
    description:
      "Learn how to calculate gross rental yield on a leased hotel, what costs to check and why gross yield is not the same as net return.",
    published: "2026-12-12",
    updated: "2026-12-12",
    category: "Hospitality investment",
    body: (
      <>
        <p className={p}>
          <strong>Short answer:</strong> gross rental yield = annual contractual rent ÷ purchase price × 100. A hotel
          offered at ₹5 crore with monthly rent of ₹4 lakh (₹48 lakh a year) has a gross yield of 9.6%. That figure is a
          starting point only. It ignores expenses, vacancy, taxes, financing and capital expenditure.
        </p>
        <p className={p}>
          A pre-leased hotel may look attractive because it already has a tenant and a rent agreement. But the rent
          figure alone does not tell an investor how much the property may earn after costs and risks.
        </p>

        <h2 className={h2}>What is gross rental yield?</h2>
        <p className={p}>
          Gross rental yield compares annual contractual rent with the purchase price of the property. It does not
          deduct expenses, vacancy, taxes, financing costs or capital expenditure.
        </p>
        <p className={p}>
          <strong>Formula:</strong> Gross rental yield = Annual rent ÷ Purchase price × 100.
        </p>

        <h2 className={h2}>Worked example</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <tbody>
              {[
                ["Asking price", "₹5,00,00,000 (₹5 crore)"],
                ["Monthly rent (per lease agreement)", "₹4,00,000"],
                ["Annual rent", "₹48,00,000"],
                ["Gross yield", "₹48 lakh ÷ ₹5 crore × 100 = 9.6%"],
              ].map(([k, v]) => (
                <tr key={k} className="border-b border-slate-200">
                  <th className="py-2 pr-4 font-medium text-slate-600">{k}</th>
                  <td className="py-2 text-slate-900">{v}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className={p}>This is only a gross calculation based on the stated rent and asking price.</p>

        <h2 className={h2}>What should the investor check next?</h2>
        <ul className="mt-4 list-disc space-y-2 pl-5 text-slate-700">
          <li>Is the rent actually being paid on time?</li>
          <li>How long is the lease agreement valid?</li>
          <li>What is the lock-in period and what are the termination rights?</li>
          <li>Who pays for repairs, insurance, property tax, maintenance and capital expenditure?</li>
          <li>Does the tenant have a deposit and what are the refund terms?</li>
          <li>What happens if the operator closes or defaults?</li>
          <li>Is the lease enforceable and is the property lawfully used for hospitality?</li>
        </ul>

        <h2 className={h2}>Gross yield is not net return</h2>
        <p className={p}>
          Estimate the likely ownership costs and test different scenarios. The result may be lower than the gross
          yield. If the property becomes vacant, the rent may stop while some costs continue.
        </p>

        <h2 className={h2}>Next step</h2>
        <p className={p}>
          <Link href="/pre-leased-hotel-investments" className="font-semibold text-blue-700 hover:underline">
            Explore pre-leased hospitality properties
          </Link>{" "}
          and compare the lease information available for each opportunity, or read the{" "}
          <Link href="/glossary" className="font-semibold text-blue-700 hover:underline">
            hospitality investment glossary
          </Link>
          .
        </p>
        <p className="mt-8 rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
          This is educational content, not investment advice or a property valuation.
        </p>
      </>
    ),
  },
];

export const getArticle = (slug: string) => ARTICLES.find((a) => a.slug === slug);
