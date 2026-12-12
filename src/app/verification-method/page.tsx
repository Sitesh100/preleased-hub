import type { Metadata } from "next";
import LandingPage from "@/src/components/seo/LandingPage";
import { relatedTo } from "@/src/lib/seoLinks";
import { VERIFICATION_DISCLAIMER, VERIFICATION_LEVELS } from "@/src/lib/verification";

const path = "/verification-method";

export const metadata: Metadata = {
  title: "How PreleaseHub Verifies Listings",
  description:
    "What each PreleaseHub verification label means, and what it does not mean: account, authority, documents, financials, site visit and independent due diligence.",
  alternates: { canonical: path },
};

export default function Page() {
  return (
    <LandingPage
      path={path}
      breadcrumb="Verification Method"
      eyebrow="Verification"
      heading="What our verification labels mean"
      intro="Every listing is reviewed by our team before it is published. Beyond that review, a listing shows a verification label only when that specific check has been completed and recorded, with the date it was done."
      primaryCta={{ label: "Explore properties", href: "/listings" }}
      secondaryCta={{ label: "How it works", href: "/how-it-works" }}
      showSteps={false}
      sections={[]}
      related={relatedTo(path)}
    >
      <section className="mt-14">
        <h2 className="font-display text-2xl font-semibold text-slate-900">Verification levels</h2>
        <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-200">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th scope="col" className="px-4 py-3">Label</th>
                <th scope="col" className="px-4 py-3">What it means</th>
                <th scope="col" className="px-4 py-3">What it does not mean</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {VERIFICATION_LEVELS.map((v) => (
                <tr key={v.level} className="align-top">
                  <th scope="row" className="whitespace-nowrap px-4 py-4 font-semibold text-slate-900">{v.label}</th>
                  <td className="px-4 py-4 text-slate-600">{v.meaning}</td>
                  <td className="px-4 py-4 text-slate-600">{v.notImplied}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <section className="mt-14 max-w-3xl">
        <h2 className="font-display text-2xl font-semibold text-slate-900">How labels are shown</h2>
        <ul className="mt-4 list-disc space-y-2 pl-5 text-slate-600">
          <li>A label appears only after the check is completed and recorded, with its date.</li>
          <li>Where a check covered specific documents or records, the listing names them.</li>
          <li>For confidential listings, only the label and date are public; details are shared after qualification.</li>
          <li>Checks not yet recorded are listed as such on each property page, so missing checks are visible.</li>
        </ul>
      </section>
      <section className="mt-14 max-w-3xl rounded-2xl bg-amber-50 p-6">
        <h2 className="text-sm font-semibold uppercase tracking-[0.12em] text-amber-800">Important</h2>
        <p className="mt-3 leading-relaxed text-amber-900">{VERIFICATION_DISCLAIMER}</p>
      </section>
    </LandingPage>
  );
}
