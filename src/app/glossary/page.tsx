import type { Metadata } from "next";
import Link from "next/link";
import JsonLd from "@/src/components/seo/JsonLd";
import { SITE_URL } from "@/src/lib/site";

export const metadata: Metadata = {
  title: "Hotel Glossary: ADR, RevPAR, GOP & Yield",
  description:
    "Simple definitions of hotel investment and leasing terms: ADR, occupancy, RevPAR, GOP, EBITDA, gross and net yield, lock-in, escalation, revenue share and more.",
  alternates: { canonical: "/glossary" },
};

const TERMS: [string, string][] = [
  ["ADR (Average Daily Rate)", "Room revenue divided by the number of rooms sold in a period. It shows the average price paid per occupied room."],
  ["Occupancy", "Rooms sold divided by rooms available in a period, shown as a percentage."],
  ["RevPAR (Revenue per Available Room)", "Room revenue divided by rooms available, or ADR × occupancy. It combines price and demand in one number."],
  ["GOP (Gross Operating Profit)", "Hotel revenue minus the direct operating expenses of running the hotel, before fixed charges such as rent, interest, depreciation and owner costs."],
  ["EBITDA", "Earnings before interest, tax, depreciation and amortisation. Used to compare operating profitability."],
  ["Key", "One lettable guest room or suite. A 40-key hotel has 40 rooms that can be sold."],
  ["Price per key", "Purchase price divided by the number of keys. A quick way to compare hotel values in the same market."],
  ["Gross rental yield", "Annual contractual rent ÷ purchase price × 100. It does not deduct costs, vacancy, tax or financing."],
  ["Net yield", "Annual rent minus the owner's costs (repairs, insurance, property tax, vacancy allowance) divided by the total cost of purchase."],
  ["Pre-leased property", "A property sold with an existing lease to a tenant or operator. Contracted rent is not the same as guaranteed cash collection."],
  ["Lock-in period", "The part of a lease during which neither or one of the parties cannot terminate without penalty."],
  ["Escalation", "The agreed periodic increase in rent, for example 5% every year or 15% every three years."],
  ["Security deposit", "An amount the lessee pays the owner at the start of a lease, refundable on the agreed terms."],
  ["Fixed rent", "A lease where the operator pays the same agreed rent regardless of hotel performance."],
  ["Revenue share", "A lease where the owner receives an agreed percentage of hotel revenue instead of, or in addition to, fixed rent."],
  ["Minimum guarantee (MG) + revenue share", "The owner receives the higher of a fixed minimum rent or an agreed share of revenue."],
  ["Management contract", "The owner keeps the hotel business and pays an operator fees to manage it under the operator's systems or brand."],
  ["Franchise", "The owner or operator runs the hotel under a brand name in exchange for franchise fees."],
  ["Capex (capital expenditure)", "Money spent on renovation, equipment or upgrades rather than day-to-day running costs."],
  ["Due diligence", "Independent legal, financial, technical and regulatory checks completed before a purchase or lease is signed."],
];

const slugify = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export default function GlossaryPage() {
  return (
    <div className="mx-auto max-w-[860px] px-4 py-12 sm:px-6 md:py-16">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "DefinedTermSet",
          name: "Hospitality Real Estate Glossary",
          url: `${SITE_URL}/glossary`,
          hasDefinedTerm: TERMS.map(([name, description]) => ({
            "@type": "DefinedTerm",
            name,
            description,
            url: `${SITE_URL}/glossary#${slugify(name)}`,
          })),
        }}
      />
      <h1 className="font-display text-3xl font-semibold text-slate-900 sm:text-5xl">Hospitality real estate glossary</h1>
      <p className="mt-4 text-lg text-slate-600">
        Plain definitions of the terms used in hotel sales, leases and investment analysis.
      </p>
      <dl className="mt-10 divide-y divide-slate-200">
        {TERMS.map(([term, def]) => (
          <div key={term} id={slugify(term)} className="scroll-mt-24 py-5">
            <dt className="font-semibold text-slate-900">{term}</dt>
            <dd className="mt-1 text-slate-600">{def}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-10 text-slate-600">
        See how these terms apply in practice:{" "}
        <Link href="/insights/how-to-calculate-hotel-rental-yield" className="font-semibold text-blue-700 hover:underline">
          how to calculate hotel rental yield
        </Link>
        .
      </p>
    </div>
  );
}
