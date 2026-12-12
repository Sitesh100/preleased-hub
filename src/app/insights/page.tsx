import type { Metadata } from "next";
import Link from "next/link";
import { ARTICLES } from "@/src/content/insights";

export const metadata: Metadata = {
  title: "Insights & Guides on Hospitality Real Estate",
  description:
    "Practical guides for hotel owners, investors and operators in India: rental yield, hotel leasing, due diligence and investment metrics.",
  alternates: { canonical: "/insights" },
};

export default function InsightsPage() {
  return (
    <div className="mx-auto max-w-[1000px] px-4 py-12 sm:px-6 md:py-16">
      <h1 className="font-display text-3xl font-semibold text-slate-900 sm:text-5xl">Insights &amp; guides</h1>
      <p className="mt-4 max-w-2xl text-lg text-slate-600">
        Plain-language guides for hospitality property owners, investors and operators.
      </p>
      <ul className="mt-10 grid gap-6">
        {ARTICLES.map((a) => (
          <li key={a.slug} className="rounded-2xl border border-slate-200 p-6 hover:border-slate-400">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#C5A028]">{a.category}</p>
            <h2 className="mt-2 text-xl font-semibold text-slate-900">
              <Link href={`/insights/${a.slug}`} className="hover:text-blue-700">{a.title}</Link>
            </h2>
            <p className="mt-2 text-slate-600">{a.description}</p>
          </li>
        ))}
      </ul>
      <p className="mt-10 text-slate-600">
        New to the terms? Start with the <Link href="/glossary" className="font-semibold text-blue-700 hover:underline">hospitality glossary</Link>.
      </p>
    </div>
  );
}
