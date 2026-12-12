"use client";

import Image from "next/image";
import Link from "next/link";
import {
  motion,
  useInView,
  AnimatePresence,
  type Variants,
} from "framer-motion";
import { useRef, useState, useMemo } from "react";
import {
  Users,
  ShieldCheck,
  KeyRound,
  BadgeCheck,
  CalendarCheck,
  Home,
  DollarSign,
  Building2,
  ChevronLeft,
  ChevronRight,
  MapPin,
  ArrowRight,
} from "lucide-react";
import ContactFAQ from "@/src/components/contact/Contactfaq";
import { useGetFeaturedPropertiesQuery } from "@/src/redux/features/property/propertyApi";
import { normalizeApiProperties } from "@/src/lib/normalizeProperty";
import type { Property } from "@/src/types/property";

/* ─── shared animation factory ────────────────────────── */
function useFadeIn(threshold = 0.15) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: threshold });
  return { ref, inView };
}

const EASE = [0.22, 1, 0.36, 1] as const;

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 32, scale: 0.97 },
  visible: (i: number) => ({
    opacity: 1, y: 0, scale: 1,
    transition: { duration: 0.6, ease: EASE, delay: i * 0.1 },
  }),
};

/* ─── data (guide §7.1; only statements describing what the team actually does) ─── */
const CATEGORIES = [
  { title: "Hotels for Sale", text: "Operational and non-operational hotels available for acquisition.", href: "/hotels-for-sale-in-india" },
  { title: "Hotels for Lease", text: "Hospitality properties available for long-term lease and operation.", href: "/hotels-for-lease-in-india" },
  { title: "Pre-Leased Investments", text: "Properties with existing lease arrangements and disclosed rental information.", href: "/pre-leased-hotel-investments" },
  { title: "Resorts & Boutique Hotels", text: "Destination properties, boutique stays and resorts across India.", href: "/listings" },
] as const;

const JOURNEYS = [
  {
    icon: Home,
    title: "For owners",
    text: "Present your hotel or resort, share the commercial terms and receive coordinated interest from relevant buyers or operators.",
    cta: "List or lease your property",
    href: "/sell-your-hotel",
  },
  {
    icon: DollarSign,
    title: "For investors",
    text: "Discover hospitality assets, compare the information available and arrange a visit before moving to due diligence.",
    cta: "Explore investment opportunities",
    href: "/pre-leased-hotel-investments",
  },
  {
    icon: Building2,
    title: "For operators",
    text: "Share your expansion requirement and find properties that may fit your brand, location, size and commercial needs.",
    cta: "Submit your requirement",
    href: "/find-hotel-operator",
  },
] as const;

const STEPS = [
  "Discover a property or submit a requirement.",
  "Show Interest in a suitable opportunity.",
  "A PreleaseHub relationship manager contacts you and qualifies the requirement.",
  "The team coordinates with the owner and arranges a suitable meeting or site visit.",
  "The parties move to commercial discussions, documentation and closure, with support as agreed.",
] as const;

// What the team does today, and where its checks stop (guide §2.4, §6.6).
const WHAT_WE_DO = [
  { icon: ShieldCheck, title: "Listings reviewed before publishing", text: "Our team reviews each submitted listing before it goes live. A review checks the information supplied; it is not legal or financial due diligence." },
  { icon: Users, title: "A relationship manager on every enquiry", text: "When you click Show Interest, a relationship manager contacts you, understands your requirement and coordinates with the owner." },
  { icon: CalendarCheck, title: "Visits coordinated", text: "Physical or virtual site visits are arranged once the owner agrees, and both sides are kept updated." },
  { icon: KeyRound, title: "Lease terms disclosed", text: "Pre-leased listings show the rent, deposit and lock-in the owner has shared, so you can compare before you enquire." },
  { icon: BadgeCheck, title: "Hospitality only", text: "Hotels, resorts, villas and serviced apartments, with the details operators and investors need." },
] as const;

const HOME_POINTS = [
  "You see the lease terms the owner has shared before you enquire",
  "Gross yield on pre-leased listings is calculated from asking price and rent",
  "A relationship manager qualifies every enquiry before an introduction",
] as const;

const FAQ = [
  {
    question: "What is PreleaseHub?",
    answer: "PreleaseHub is a hospitality real estate platform for India. Owners list hotels and resorts for sale or lease, investors discover pre-leased and operational assets, and operators find properties to lease or manage. Our team coordinates introductions and site visits.",
  },
  {
    question: "What happens after I click Show Interest?",
    answer: "An enquiry is created and assigned to a PreleaseHub relationship manager. They contact you to understand your budget, purpose and timeline, coordinate with the owner, and arrange a meeting or site visit when the owner agrees.",
  },
  {
    question: "Does PreleaseHub verify the properties?",
    answer: "Our team reviews each listing before it is published. That review checks the information the owner supplied; it is not a legal title check, a financial audit or a technical inspection. Buyers should complete independent due diligence before committing.",
  },
  {
    question: "Are rental income or returns guaranteed?",
    answer: "No. A pre-leased property has a contracted rent, but contracted rent is not guaranteed cash collection. Gross yield does not include expenses, vacancy, taxes or financing, and it is not a promise of return.",
  },
  {
    question: "Why do I need to log in?",
    answer: "Your contact details let the relationship manager follow up on your enquiry, and your dashboard shows the status of each enquiry or listing.",
  },
] as const;

function formatPrice(p: Property): string {
  const fmt = (n: number) =>
    n >= 10_000_000
      ? `₹${(n / 10_000_000).toFixed(2)} Cr`
      : n >= 100_000
      ? `₹${(n / 100_000).toFixed(1)} L`
      : `₹${n.toLocaleString("en-IN")}`;
  if (p.listingType === 1) return p.propertyPrice > 0 ? fmt(p.propertyPrice) : "On Request";
  if (p.listingType === 2) return p.monthlyRent > 0 ? `${fmt(p.monthlyRent)}/mo` : "On Request";
  if (p.listingType === 3) return p.monthlyRent > 0 ? `${fmt(p.monthlyRent)}/mo` : "On Request";
  return "On Request";
}

function listingLabel(type: number): string {
  if (type === 1) return "For Sale";
  if (type === 2) return "Lease-Ready";
  if (type === 3) return "Pre-Leased";
  return "Listed";
}

/* ── Skeleton card ── */
function SkeletonCard() {
  return (
    <div className="flex-shrink-0 w-full md:w-[calc(50%-14px)] rounded-3xl overflow-hidden border border-(--brand-blue-100) bg-white shadow-[0_22px_52px_rgba(61,127,197,0.09)] animate-pulse">
      <div className="h-64 bg-slate-200" />
      <div className="p-7 space-y-4">
        <div className="h-6 w-2/3 rounded-lg bg-slate-200" />
        <div className="h-4 w-1/3 rounded-lg bg-slate-100" />
        <div className="grid grid-cols-2 gap-3 mt-4">
          {[1, 2, 3, 4].map((n) => <div key={n} className="h-14 rounded-xl bg-slate-100" />)}
        </div>
        <div className="h-11 rounded-full bg-slate-200 mt-2" />
      </div>
    </div>
  );
}

/* ── Featured property card ── */
function FeaturedCard({ prop, index, animate }: { prop: Property; index: number; animate: boolean }) {
  const detailHref = `/property/${prop.slug}`;
  return (
    <motion.article
      key={prop.id}
      variants={cardVariants}
      initial="hidden"
      animate={animate ? "visible" : "hidden"}
      custom={index}
      className="flex-shrink-0 w-full md:w-[calc(50%-14px)] group overflow-hidden rounded-3xl border border-(--brand-blue-100) bg-white shadow-[0_22px_52px_rgba(61,127,197,0.09)] transition hover:-translate-y-1 hover:shadow-[0_28px_62px_rgba(61,127,197,0.14)]"
    >
      <div className="relative overflow-hidden">
        {prop.imageUrl ? (
          <Image
            src={prop.imageUrl}
            alt={prop.title}
            width={720}
            height={288}
            className="h-56 w-full object-cover transition duration-700 group-hover:scale-105 sm:h-64 lg:h-72"
          />
        ) : (
          <div className="h-56 w-full bg-slate-100 flex items-center justify-center sm:h-64 lg:h-72">
            <Building2 className="h-12 w-12 text-slate-300" />
          </div>
        )}
        <div className="absolute inset-0 bg-linear-to-t from-black/50 to-transparent" />
        <span className="absolute left-4 top-4 rounded-full bg-(--ink-900) px-3 py-1 text-xs font-semibold text-white">
          {listingLabel(prop.listingType)}
        </span>
      </div>

      <div className="p-7">
        <h3 className="font-display text-2xl font-semibold text-(--navy) leading-tight">{prop.title}</h3>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-(--slate-500)">
          <MapPin className="h-3.5 w-3.5 shrink-0" />
          {prop.city}{prop.state ? `, ${prop.state}` : ""}
        </p>

        <div className="mt-5 grid grid-cols-2 gap-3">
          {[
            ["Pricing", formatPrice(prop)],
            ["Gross yield", prop.roi > 0 ? `${prop.roi.toFixed(2)}%` : listingLabel(prop.listingType)],
            ["Property Type", prop.propertyType],
            ["Area", prop.areaInSqFt > 0 ? `${prop.areaInSqFt.toLocaleString("en-IN")} sq ft` : "N/A"],
          ].map(([k, v]) => (
            <div key={k} className="rounded-xl border border-(--brand-blue-100) bg-(--brand-blue-50) p-3.5">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-(--slate-400)">{k}</p>
              <p className="mt-1 text-sm font-medium text-(--navy)">{v}</p>
            </div>
          ))}
        </div>

        <Link
          href={detailHref}
          className="mt-6 inline-flex w-full items-center justify-center rounded-full bg-(--ink-900) py-3 text-sm font-semibold text-white transition hover:bg-(--ink-700)"
        >
          View property →
        </Link>
      </div>
    </motion.article>
  );
}

/* ── Slider wrapper ── */
function FeaturedSlider({ properties, animate }: { properties: Property[]; animate: boolean }) {
  const [page, setPage] = useState(0);
  const [dir, setDir] = useState(1);
  const perPage = 2;
  const totalPages = Math.ceil(properties.length / perPage);

  const pageItems = properties.slice(page * perPage, page * perPage + perPage);

  function go(next: number) {
    setDir(next > page ? 1 : -1);
    setPage(next);
  }

  const sliderVariants: Variants = {
    enter: (d: number) => ({ x: d > 0 ? "60%" : "-60%", opacity: 0 }),
    center: { x: 0, opacity: 1, transition: { duration: 0.5, ease: EASE } },
    exit: (d: number) => ({ x: d > 0 ? "-60%" : "60%", opacity: 0, transition: { duration: 0.4, ease: EASE } }),
  };

  return (
    <div className="mt-10">
      <div className="relative overflow-hidden">
        <AnimatePresence mode="wait" custom={dir}>
          <motion.div
            key={page}
            custom={dir}
            variants={sliderVariants}
            initial="enter"
            animate="center"
            exit="exit"
            className="flex gap-7"
          >
            {pageItems.map((prop, i) => (
              <FeaturedCard key={prop.id} prop={prop} index={i} animate={animate} />
            ))}
          </motion.div>
        </AnimatePresence>
      </div>

      {totalPages > 1 && (
        <div className="mt-8 flex items-center justify-center gap-4">
          <button
            onClick={() => go(Math.max(0, page - 1))}
            disabled={page === 0}
            aria-label="Previous"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-(--brand-blue-200) bg-white text-(--navy) shadow-sm transition hover:border-(--ink-900) hover:bg-(--ink-900) hover:text-white disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <div className="flex items-center gap-2">
            {Array.from({ length: totalPages }).map((_, i) => (
              <button
                key={i}
                onClick={() => go(i)}
                aria-label={`Go to page ${i + 1}`}
                className={`h-2 rounded-full transition-all duration-300 ${
                  i === page
                    ? "w-6 bg-(--ink-900)"
                    : "w-2 bg-(--brand-blue-200) hover:bg-(--brand-blue-400)"
                }`}
              />
            ))}
          </div>

          <button
            onClick={() => go(Math.min(totalPages - 1, page + 1))}
            disabled={page === totalPages - 1}
            aria-label="Next"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-(--brand-blue-200) bg-white text-(--navy) shadow-sm transition hover:border-(--ink-900) hover:bg-(--ink-900) hover:text-white disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      )}
    </div>
  );
}

/* ── Section label ── */
function SectionLabel({
  children,
  invert = false,
}: {
  children: React.ReactNode;
  invert?: boolean;
}) {
  return (
    <p className={`mb-4 text-[14px] font-medium ${invert ? "text-white/70" : "text-(--brand-blue-500)"}`}>
      {children}
    </p>
  );
}

/* ═══════════════════════════════════════════════════════════
   Homepage sections, composed in guide §6.1.2 order by app/page.tsx
   ═══════════════════════════════════════════════════════════ */

export function CategoriesSection() {
  return (
    <section className="mx-auto max-w-7xl px-4 pt-20 sm:px-6 lg:px-12">
      <SectionLabel>Explore hospitality real estate</SectionLabel>
      <h2 className="font-display text-3xl font-semibold leading-[1.1] text-(--navy) sm:text-4xl">
        Find the right type of property
      </h2>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {CATEGORIES.map((c) => (
          <li key={c.title}>
            <Link
              href={c.href}
              className="group flex h-full flex-col rounded-2xl border border-(--brand-blue-100) bg-white p-6 transition hover:-translate-y-0.5 hover:border-(--brand-blue-300)"
            >
              <span className="font-display text-[1.2rem] font-semibold text-(--navy)">{c.title}</span>
              <span className="mt-2 flex-1 text-[15px] leading-relaxed text-(--slate-500)">{c.text}</span>
              <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-(--brand-blue-700)">
                Explore <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function JourneysSection() {
  const { ref, inView } = useFadeIn();
  return (
    <section ref={ref} className="mx-auto max-w-7xl px-4 pt-24 sm:px-6 lg:px-12">
      <SectionLabel>Choose your journey</SectionLabel>
      <h2 className="font-display text-4xl font-semibold leading-[1.05] text-(--navy) sm:text-5xl">
        Built for three types of users
      </h2>
      <ul className="mt-10 grid gap-6 md:grid-cols-3">
        {JOURNEYS.map(({ icon: Icon, title, text, cta, href }, i) => (
          <motion.li
            key={title}
            variants={cardVariants}
            initial="hidden"
            animate={inView ? "visible" : "hidden"}
            custom={i}
            className="flex flex-col rounded-3xl border border-(--brand-blue-100) bg-white p-7 shadow-[0_22px_52px_rgba(61,127,197,0.07)]"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-(--brand-blue-50) text-(--brand-blue-500)">
              <Icon className="h-5 w-5" strokeWidth={1.6} />
            </span>
            <h3 className="mt-5 font-display text-[1.35rem] font-semibold text-(--navy)">{title}</h3>
            <p className="mt-2 flex-1 text-[15px] leading-relaxed text-(--slate-500)">{text}</p>
            <Link href={href} className="group mt-6 inline-flex items-center gap-1.5 text-[15px] font-semibold text-(--brand-blue-700)">
              {cta} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </motion.li>
        ))}
      </ul>
    </section>
  );
}

export function FeaturedSection() {
  const { ref, inView } = useFadeIn();
  const { data, isLoading } = useGetFeaturedPropertiesQuery();
  const featured = useMemo(() => normalizeApiProperties(data), [data]);

  return (
    <section className="bg-white pb-24 pt-24">
      <div ref={ref} className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-12">
        <SectionLabel>Featured properties</SectionLabel>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.6 }}>
          <h2 className="font-display text-4xl font-semibold leading-[1.05] text-(--navy) sm:text-5xl">
            Hospitality properties on PreleaseHub
          </h2>
          <p className="mt-4 max-w-[52ch] text-[17px] leading-relaxed text-(--slate-500)">
            Selected from approved listings. Sign in to see the full details and show interest.
          </p>
        </motion.div>

        {isLoading ? (
          <div className="mt-10 flex gap-7 overflow-hidden">
            <SkeletonCard />
            <SkeletonCard />
          </div>
        ) : featured.length === 0 ? (
          <div className="mt-10 flex flex-col items-center justify-center rounded-3xl border border-(--brand-blue-100) bg-(--brand-blue-50) py-16 text-center">
            <Building2 className="mb-4 h-10 w-10 text-(--brand-blue-300)" />
            <p className="text-base font-medium text-(--navy)">No featured property right now.</p>
            <p className="mt-1 text-sm text-(--slate-500)">Tell us what you need and our team will search its network.</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link href="/listings" className="rounded-full bg-(--ink-900) px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-(--ink-700)">
                Browse all listings →
              </Link>
              <Link href="/contact" className="rounded-full border border-(--brand-blue-200) px-6 py-2.5 text-sm font-semibold text-(--navy) transition hover:border-(--ink-900)">
                Register your requirement
              </Link>
            </div>
          </div>
        ) : (
          <FeaturedSlider properties={featured} animate={inView} />
        )}
      </div>
    </section>
  );
}

export function HowItWorksSection() {
  const { ref, inView } = useFadeIn();
  return (
    <section id="how-it-works" ref={ref} className="grain relative scroll-mt-24 overflow-hidden bg-(--brand-blue-50) py-24 sm:py-28">
      <div className="relative mx-auto grid max-w-7xl gap-14 px-6 lg:grid-cols-2 lg:gap-20 lg:px-12">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.65, ease: EASE }}>
          <SectionLabel>How PreleaseHub works</SectionLabel>
          <h2 className="font-display text-4xl font-semibold leading-[1.05] text-(--navy) sm:text-5xl">
            From discovery to a managed introduction
          </h2>
          <ol className="mt-10 divide-y divide-(--brand-blue-200) border-y border-(--brand-blue-200)">
            {STEPS.map((step, i) => (
              <li key={step} className="flex items-start gap-5 py-5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-(--navy) text-sm font-semibold text-white tabular-nums">{i + 1}</span>
                <p className="pt-1.5 text-[16px] leading-relaxed text-(--ink-700)">{step}</p>
              </li>
            ))}
          </ol>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.65, ease: EASE, delay: 0.12 }}
          className="rounded-[28px] bg-(--navy) p-8 text-white shadow-[0_30px_60px_rgba(7,19,39,0.25)] sm:p-10"
        >
          <p className="font-display text-[1.6rem] font-semibold">More than a listing</p>
          <p className="mt-3 text-[15px] leading-relaxed text-white/70">
            Hospitality properties need more context than a normal property listing. PreleaseHub organises information
            about room capacity, facilities, operating status, lease terms and available financial information, and
            helps coordinate qualified introductions and site visits.
          </p>
          <ul className="mt-8 space-y-6">
            {WHAT_WE_DO.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex gap-4">
                <Icon className="mt-0.5 h-5 w-5 shrink-0 text-[#5ee39a]" strokeWidth={1.75} />
                <div>
                  <p className="text-[15px] font-semibold">{title}</p>
                  <p className="mt-1 text-[14px] leading-relaxed text-white/65">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </motion.div>
      </div>
    </section>
  );
}

export function HomeFAQ() {
  return (
    <>
      <div className="mx-auto max-w-7xl px-4 pb-16 pt-24 sm:px-6 lg:px-12">
        <ContactFAQ
          title="Before you ask"
          intro="Hospitality deals involve large amounts and long leases, so the details matter. Here is how we work."
          points={HOME_POINTS}
          faqs={FAQ}
        />
      </div>
      <section className="mx-auto max-w-7xl px-4 pb-28 sm:px-6 lg:px-12">
        <div className="flex flex-col items-start justify-between gap-6 rounded-[28px] bg-(--navy) px-8 py-10 text-white sm:px-12 md:flex-row md:items-center">
          <div>
            <h2 className="font-display text-3xl font-semibold">Ready to take the next step?</h2>
            <p className="mt-2 text-white/70">List a property, explore available assets or tell us what your business needs.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/listings" className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-(--navy) transition hover:bg-(--brand-blue-50)">
              Explore properties
            </Link>
            <Link href="/post-property" className="rounded-full border border-white/30 px-6 py-3 text-sm font-semibold text-white transition hover:border-white">
              List your property
            </Link>
            <Link href="/find-hotel-operator" className="rounded-full border border-white/30 px-6 py-3 text-sm font-semibold text-white transition hover:border-white">
              Submit a requirement
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
