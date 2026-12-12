// Server-rendered SEO landing page: heading, plain-language copy, real matching listings and related links.
import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import JsonLd from "@/src/components/seo/JsonLd";
import { getApprovedProperties, propertyPath, SITE_URL } from "@/src/lib/site";
import { formatCurrency, type Property } from "@/src/types/property";

// Managed journey from the content guide (§7.1); shared by every landing page.
const STEPS = [
  "Discover a property or submit your requirement.",
  "Click Show Interest on a suitable opportunity.",
  "A PreleaseHub relationship manager contacts you to understand your budget, purpose and timeline.",
  "The team coordinates with the owner and arranges a meeting or site visit, physical or virtual.",
  "The parties move to commercial discussions, documentation and closure, with support as agreed.",
];

export interface LandingSection {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
}

export interface LandingLink {
  label: string;
  href: string;
}

interface LandingPageProps {
  path: string;
  breadcrumb: string;
  eyebrow: string;
  heading: string;
  intro: string;
  primaryCta: LandingLink;
  secondaryCta?: LandingLink;
  listingType?: 1 | 2 | 3; // 1 Sale, 2 Lease, 3 Pre-Leased; omit for pages without inventory
  listingsHeading?: string;
  sections: LandingSection[];
  related: LandingLink[];
  children?: ReactNode; // page-specific blocks (calculator, briefs, forms) after the sections
  showSteps?: boolean; // the how-it-works page has its own table
  listings?: Property[]; // pre-filtered inventory (state pages); otherwise all of `listingType`
  parent?: LandingLink; // extra breadcrumb level between Home and this page
}

function priceLine(p: Property) {
  if (p.propertyStatus === "Sale") return p.propertyPrice ? `Asking price ${formatCurrency(p.propertyPrice, "₹")}` : "Price on request";
  if (p.propertyStatus === "Lease-Ready") return p.monthlyRent ? `Monthly rent ${formatCurrency(p.monthlyRent, "₹")}` : "Rent on request";
  return p.monthlyRent ? `Contracted rent ${formatCurrency(Math.round(p.monthlyRent), "₹")}/month` : "Rent details on request";
}

function MiniCard({ p }: { p: Property }) {
  return (
    <Link
      href={propertyPath(p)}
      className="group overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:border-slate-400"
    >
      <div className="relative aspect-[4/3] bg-slate-100">
        {p.imageUrl ? (
          <Image src={p.imageUrl} alt={`${p.title}, ${p.city}`} fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center text-xs text-slate-500">No image available</div>
        )}
      </div>
      <div className="p-4">
        <h3 className="font-semibold text-slate-900 group-hover:text-blue-700">{p.title}</h3>
        <p className="mt-1 text-sm text-slate-500">
          {p.propertyType} · {p.city}
          {p.rooms ? ` · ${p.rooms} keys` : ""}
        </p>
        <p className="mt-2 text-sm font-medium text-slate-800">{priceLine(p)}</p>
      </div>
    </Link>
  );
}

export default async function LandingPage(props: LandingPageProps) {
  const { path, breadcrumb, eyebrow, heading, intro, primaryCta, secondaryCta, listingType, listingsHeading, sections, related, children, showSteps = true, parent } = props;
  const listings = props.listings ?? (listingType ? (await getApprovedProperties()).filter((p) => p.listingType === listingType) : []);
  const trail = [...(parent ? [parent] : []), { label: breadcrumb, href: path }];

  const breadcrumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      ...trail.map((t, i) => ({ "@type": "ListItem", position: i + 2, name: t.label, item: `${SITE_URL}${t.href}` })),
    ],
  };

  return (
    <div className="mx-auto max-w-[1240px] px-4 py-12 sm:px-6 md:py-16">
      <JsonLd data={breadcrumbs} />
      <nav aria-label="Breadcrumb" className="text-sm text-slate-500">
        <Link href="/" className="hover:text-slate-800">Home</Link> <span aria-hidden>/</span>{" "}
        {parent && <><Link href={parent.href} className="hover:text-slate-800">{parent.label}</Link> <span aria-hidden>/</span>{" "}</>}
        {breadcrumb}
      </nav>

      <header className="mt-6 max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#C5A028]">{eyebrow}</p>
        <h1 className="mt-3 font-display text-3xl font-semibold leading-tight text-slate-900 sm:text-5xl">{heading}</h1>
        <p className="mt-5 text-lg leading-relaxed text-slate-600">{intro}</p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link href={primaryCta.href} className="rounded-full bg-slate-900 px-6 py-3 text-sm font-semibold text-white hover:bg-slate-700">
            {primaryCta.label}
          </Link>
          {secondaryCta && (
            <Link href={secondaryCta.href} className="rounded-full border border-slate-300 px-6 py-3 text-sm font-semibold text-slate-800 hover:border-slate-500">
              {secondaryCta.label}
            </Link>
          )}
        </div>
      </header>

      {(listingType || props.listings) && (
        <section className="mt-14">
          <h2 className="font-display text-2xl font-semibold text-slate-900">{listingsHeading}</h2>
          {listings.length ? (
            <>
              <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {listings.slice(0, 6).map((p) => <MiniCard key={p.id} p={p} />)}
              </div>
              {listings.length > 6 && (
                <Link href="/listings" className="mt-6 inline-block text-sm font-semibold text-blue-700 hover:underline">
                  View all {listings.length} properties →
                </Link>
              )}
            </>
          ) : (
            <p className="mt-4 rounded-2xl border border-dashed border-slate-300 p-6 text-slate-600">
              No matching property is published right now.{" "}
              <Link href="/for-investors#requirement" className="font-semibold text-blue-700 hover:underline">
                Register your requirement
              </Link>{" "}
              and our team will search its network for you.
            </p>
          )}
        </section>
      )}

      {sections.map((s) => (
        <section key={s.heading} className="mt-14 max-w-3xl">
          <h2 className="font-display text-2xl font-semibold text-slate-900">{s.heading}</h2>
          {s.paragraphs?.map((t) => (
            <p key={t} className="mt-4 leading-relaxed text-slate-600">{t}</p>
          ))}
          {s.bullets && (
            <ul className="mt-4 list-disc space-y-2 pl-5 text-slate-600">
              {s.bullets.map((b) => <li key={b}>{b}</li>)}
            </ul>
          )}
        </section>
      ))}

      {children}

      {showSteps && (
      <section className="mt-14 max-w-3xl">
        <h2 className="font-display text-2xl font-semibold text-slate-900">How PreleaseHub works</h2>
        <ol className="mt-4 list-decimal space-y-2 pl-5 text-slate-600">
          {STEPS.map((step) => <li key={step}>{step}</li>)}
        </ol>
        <p className="mt-4 text-sm text-slate-500">
          PreleaseHub coordinates introductions and visits. It does not replace independent legal, financial or
          technical due diligence, and no rent, return or transaction outcome is guaranteed.
        </p>
      </section>
      )}

      <section className="mt-14 rounded-2xl bg-slate-50 p-6">
        <h2 className="text-sm font-semibold uppercase tracking-[0.12em] text-slate-500">Related</h2>
        <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
          {related.map((l) => (
            <li key={l.href}>
              <Link href={l.href} className="text-sm font-semibold text-blue-700 hover:underline">{l.label}</Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
