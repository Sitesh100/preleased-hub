import type { Metadata } from "next";
import LandingPage from "@/src/components/seo/LandingPage";
import { relatedTo } from "@/src/lib/seoLinks";

const path = "/how-it-works";

export const metadata: Metadata = {
  title: "How PreleaseHub Works: From Discovery to Introduction",
  description:
    "Six steps from finding a hospitality property to closing: what you do and what PreleaseHub does at each stage, including visits and due diligence.",
  alternates: { canonical: path },
};

// Guide §6.6 + §7.5: what the customer does and what PreleaseHub does at each step.
const STEPS: [string, string, string][] = [
  ["Discover", "Browse properties or submit your investment or operator requirement.", "Shows relevant opportunities and records your search criteria."],
  ["Show Interest", "Select an opportunity and tell us what you are looking for.", "Creates a lead and routes it to the right relationship manager."],
  ["Qualify & Connect", "Explain your budget, preferred transaction, timeline and decision process.", "Contacts you, confirms suitability and coordinates with the owner."],
  ["Visit", "Attend a physical or virtual meeting, subject to availability and confirmation.", "Schedules the visit, confirms attendance and records feedback."],
  ["Evaluate & Negotiate", "Review the available information, ask questions, discuss terms and engage independent advisers for legal, financial and technical checks.", "Coordinates communication between the parties."],
  ["Close", "Proceed with documentation and closure with your advisers.", "Tracks the agreed milestones and charges only the fees set out in the applicable signed agreement."],
];

export default function Page() {
  return (
    <LandingPage
      path={path}
      breadcrumb="How It Works"
      eyebrow="How it works"
      heading="From property discovery to a well-managed introduction"
      intro="Hospitality properties need more context than a normal property listing. Here is what you do, and what the PreleaseHub team does, at each step."
      primaryCta={{ label: "Explore properties", href: "/listings" }}
      secondaryCta={{ label: "List your property", href: "/post-property" }}
      showSteps={false}
      sections={[]}
      related={relatedTo(path)}
    >
      <section className="mt-14">
        <h2 className="font-display text-2xl font-semibold text-slate-900">Six steps</h2>
        <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-200">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th scope="col" className="px-4 py-3">Step</th>
                <th scope="col" className="px-4 py-3">What you do</th>
                <th scope="col" className="px-4 py-3">What PreleaseHub does</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {STEPS.map(([step, you, us], i) => (
                <tr key={step} className="align-top">
                  <th scope="row" className="whitespace-nowrap px-4 py-4 font-semibold text-slate-900">{i + 1}. {step}</th>
                  <td className="px-4 py-4 text-slate-600">{you}</td>
                  <td className="px-4 py-4 text-slate-600">{us}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <section className="mt-14 max-w-3xl">
        <h2 className="font-display text-2xl font-semibold text-slate-900">What a review does and does not mean</h2>
        <p className="mt-4 leading-relaxed text-slate-600">
          Listings are reviewed by our team before they are published. A review explains what was checked; it is not a guarantee
          of title, statutory compliance, financial performance, future rent, operator solvency or investment returns. Complete
          independent legal, financial, technical and regulatory due diligence before committing to a transaction.
        </p>
      </section>
    </LandingPage>
  );
}
