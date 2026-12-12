import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Disclaimer",
  description:
    "What PreleaseHub's listing review covers and what it does not, and why buyers should complete independent due diligence before any hospitality property transaction.",
  alternates: { canonical: "/disclaimer" },
};

// Wording from the content guide (§2.3, §6.6, §7.3). Final text to be confirmed by PreleaseHub's legal adviser.
const SECTIONS: { heading: string; body: string[] }[] = [
  {
    heading: "What our review covers",
    body: [
      "Property information on PreleaseHub is supplied by owners or their authorised representatives. Our team reviews each listing before it is published. That review checks the information supplied; it is not a legal title check, a financial audit, a valuation or a technical inspection.",
      "Where a listing shows a specific check, the check describes only what was recorded by PreleaseHub. It is not a guarantee of title, statutory compliance, financial performance, future rent, operator solvency or investment returns.",
    ],
  },
  {
    heading: "Rent, yield and returns",
    body: [
      "A pre-leased property has a contracted rent under its lease agreement. Contracted rent is not the same as guaranteed cash collection. Hospitality assets carry vacancy, operator, market, repair, capital expenditure, legal and lease risks.",
      "Gross rental yield is annual contractual rent divided by the purchase price. It does not include expenses, vacancy, taxes, financing costs, capital expenditure or rent default. It is not a net yield and it is not a promise of return. Calculators and estimates on this website are illustrative only.",
    ],
  },
  {
    heading: "Due diligence",
    body: [
      "Buyers, lessees and operators should complete independent legal, financial, technical and regulatory due diligence, using appropriately qualified professionals, before signing any agreement or making any payment.",
    ],
  },
  {
    heading: "Our role",
    body: [
      "PreleaseHub helps coordinate introductions, property visits and transaction discussions between interested parties, within the scope of service agreed with each party. Content on this website, including guides and insights, is educational and is not investment, legal or tax advice.",
    ],
  },
];

export default function DisclaimerPage() {
  return (
    <div className="mx-auto max-w-[800px] px-4 py-12 sm:px-6 md:py-16">
      <h1 className="font-display text-3xl font-semibold text-slate-900 sm:text-4xl">Disclaimer</h1>
      {SECTIONS.map((s) => (
        <section key={s.heading} className="mt-10">
          <h2 className="text-xl font-semibold text-slate-900">{s.heading}</h2>
          {s.body.map((t) => (
            <p key={t} className="mt-3 leading-relaxed text-slate-600">{t}</p>
          ))}
        </section>
      ))}
      <p className="mt-10 text-slate-600">
        Questions? <Link href="/contact" className="font-semibold text-blue-700 hover:underline">Contact our team</Link>.
      </p>
    </div>
  );
}
