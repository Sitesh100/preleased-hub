"use client";

import { listedDate } from "@/src/lib/date";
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
  Zap,
  Home,
  DollarSign,
  Building2,
  ChevronLeft,
  ChevronRight,
  MapPin,
} from "lucide-react";
import { useGetFeaturedPropertiesQuery } from "@/src/redux/features/property/propertyApi";
import { Property, PropertyStatus, PropertyType } from "@/src/types/property";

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

const stats = [
  { num: "200+", label: "Assets listed" },
  { num: "₹50 Cr", label: "Deal volume" },
  { num: "98%", label: "Rent collected on time" },
];

/* ─── data ─────────────────────────────────────────────── */
const AUDIENCE = [
  {
    title: "Checked before it goes live",
    text: "Our team reviews title papers, the running lease and the photos of every listing. Unverified properties never reach the marketplace.",
    icon: ShieldCheck,
  },
  {
    title: "Talk to the owner, not a chain of brokers",
    text: "Your relationship manager connects you straight to the owner or operator, so terms don't change hands three times.",
    icon: Users,
  },
  {
    title: "Closures in weeks",
    text: "Site visits, documents and negotiation run through one agent. Suitable operator deals aim to close within 45 days.",
    icon: Zap,
  },
  {
    title: "Rent from day one",
    text: "Pre-leased assets come with a signed operator, a lock-in and escalation clauses, so income starts with the sale deed.",
    icon: KeyRound,
  },
  {
    title: "Numbers you can check",
    text: "Deposit, lock-in, escalation and yield are on every deal page — the same figures your agent walks you through.",
    icon: BadgeCheck,
  },
];

const features = [
  "Security deposit clarity",
  "Lock-in & escalation",
  "Payment mechanism",
  "Reserve logic",
  "Replacement support",
  "Renewal alerts",
];
 
const trustItems = [
  "Verified assets across 12+ cities",
  "Lease terms shown before you enquire",
  "End-to-end post-closure monitoring",
  "Dedicated relationship managers",
];

const FAQ = [
  {
    q: "What is PreleaseHub?",
    a: "PreleaseHub is a verified hospitality marketplace where sellers can list assets for sale or lease, investors can discover preleased opportunities, and operators can connect directly with owners.",
  },
  {
    q: "What is the 45-day operator deal promise?",
    a: "For suitable hospitality assets, PreleaseHub aims to connect owners with qualified operators and support faster deal movement, with a strong focus on closure assistance within 45 days.",
  },
  {
    q: "Who uses the platform?",
    a: "Sellers use it to list verified hospitality assets, investors use it to discover pre-leased property opportunities, and operators use it to connect directly with verified owners.",
  },
  {
    q: "Why does the platform ask for role-based login?",
    a: "Because sellers, investors, and operators each receive a distinct workflow, dashboard, and deal experience after login.",
  },
];

const journeys = [
  {
    icon: Home,
    title: "Owners and sellers",
    text: "Submit raw assets, complete verification, enter structuring queue, and track lead quality in real time.",
  },
  {
    icon: DollarSign,
    title: "Investors and buyers",
    text: "Access structured deal rooms with lock-in, deposit, yield, operator profile, and risk summary.",
  },
  {
    icon: Building2,
    title: "Operators and lessees",
    text: "Browse lease-ready hotels, register interest in one tap, and let your agent schedule visits and negotiate the rent.",
  },
];


/* ── API normalization helpers ── */
function toNum(v: unknown, fb = 0): number {
  const n = Number(v);
  return Number.isFinite(n) ? n : fb;
}
function toStr(v: unknown, fb: string): string {
  return typeof v === "string" && v.trim() ? v.trim() : fb;
}
function toPropertyType(v: unknown): PropertyType {
  const s = typeof v === "string" ? v.toLowerCase().trim() : String(v);
  if (s === "hotel" || s === "1") return "Hotel";
  if (s === "resort" || s === "2") return "Resort";
  if (s === "villa" || s === "3") return "Villa";
  if (s === "service apartment" || s === "service_apartment" || s === "4") return "Service Apartment";
  if (s === "holiday home" || s === "holiday_home" || s === "5") return "Holiday Home";
  return "Commercial";
}
function toPropertyStatus(v: unknown): PropertyStatus {
  const s = typeof v === "string" ? v.toLowerCase().trim() : String(v);
  if (s === "lease" || s === "lease-ready" || s === "2") return "Lease-Ready";
  if (s === "sell" || s === "sale" || s === "1") return "Sale";
  return "Pre-Leased";
}
function toImageUrl(v: unknown): string {
  if (Array.isArray(v) && v.length > 0) {
    const first = v[0];
    if (first && typeof first === "object") {
      const fp = (first as { document_file?: unknown }).document_file;
      if (typeof fp === "string" && fp.trim()) {
        if (fp.startsWith("http://") || fp.startsWith("https://")) return fp;
        return `${process.env.NEXT_PUBLIC_MEDIA_BASE_URL || ""}${fp}`;
      }
    }
  }
  return typeof v === "string" && v.trim() ? v : "";
}

function normalizeFeaturedProperties(payload: unknown): Property[] {
  const raw =
    payload && typeof payload === "object" && "data" in payload
      ? (payload as { data?: unknown }).data
      : payload;
  if (!Array.isArray(raw)) return [];

  return raw
    .filter((item): item is Record<string, unknown> => !!item && typeof item === "object")
    .map((item, i) => {
      const id = toStr(item.id, `F-${i + 1}`);
      const listingType = toNum(item.listing_type, 0);
      const annualRent = toNum(item.annual_rental_income, 0);
      const sellingPrice = toNum(item.selling_price, 0);
      const expectedMonthlyRent = toNum(item.expected_monthly_rent, 0);
      const monthlyRent = listingType === 3 ? annualRent / 12 : expectedMonthlyRent;
      const roi = listingType === 3 && sellingPrice > 0 ? (annualRent / sellingPrice) * 100 : 0;
      const propertyStatus = toPropertyStatus(listingType);
      return {
        id,
        slug: toStr(item.slug, `${id.toLowerCase().replace(/\s+/g, "-")}-${i + 1}`),
        source: "listings" as const,
        title: toStr(item.property_name, `Property ${i + 1}`),
        city: toStr(item.city, "India"),
        state: toStr(item.location, toStr(item.state, "")),
        country: toStr(item.country, "India"),
        propertyType: toPropertyType(item.property_type),
        areaInSqFt: toNum(item.built_up_area, 0),
        rooms: toNum(item.rooms, 0) || undefined,
        propertyPrice: sellingPrice,
        monthlyRent,
        roi,
        imageUrl: toImageUrl(item.documents),
        currency: "₹",
        propertyStatus,
        statusLabel: toStr(item.status, propertyStatus),
        listingType,
        description: toStr(item.property_description, ""),
        highlights: [],
        amenities: [],
        leaseTerm: toStr(item.lock_in_period, "N/A"),
        occupancyStatus: "N/A",
        listedDate: listedDate(item.created_at),
      };
    });
}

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
  const detailHref = `/property/${prop.slug}?source=listings&id=${prop.id}`;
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
            ["Yield / ROI", prop.roi > 0 ? `${prop.roi.toFixed(2)}%` : listingLabel(prop.listingType)],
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
          View Deal →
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

/* ═══════════════════════════════════════════════════════════ */
export default function FeaturesSection() {

  /* ── 1. AUDIENCE CARDS ── */
  const { ref: audRef, inView: audIn } = useFadeIn();


  /* ── 3. FEATURED DEALS ── */
  const { ref: dealRef, inView: dealIn } = useFadeIn();
  const { data: featuredData, isLoading: featuredLoading } = useGetFeaturedPropertiesQuery();
  const featuredProperties = useMemo(() => normalizeFeaturedProperties(featuredData), [featuredData]);

  /* ── 4. PLATFORM PATHS ── */
  const { ref: whyRef, inView: whyIn } = useFadeIn();

  /* ── 5. TRUST + FAQ ── */
  const { ref: trustRef, inView: trustIn } = useFadeIn();

  return (
    <>
      {/* ─── WHY PRELEASEHUB: heading pinned left, points flow right ── */}
      <section className="mx-auto max-w-7xl px-4 pb-20 pt-24 sm:px-6 lg:px-12 lg:pb-28 lg:pt-32">
        <div ref={audRef} className="grid gap-14 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={audIn ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, ease: EASE }}
            className="lg:sticky lg:top-28 lg:self-start"
          >
            <SectionLabel>Why owners, investors and operators use us</SectionLabel>
            <h2 className="font-display text-4xl font-semibold leading-[1.05] text-(--navy) sm:text-5xl">
              A hospitality marketplace that does the checking for you
            </h2>
            <p className="mt-5 max-w-[46ch] text-[17px] leading-relaxed text-(--slate-500)">
              Hotels, resorts and villas trade on lease terms, not just price. PreleaseHub verifies those terms and puts an agent beside you until the deal closes.
            </p>
            <Link
              href="/listings"
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-(--navy) px-6 py-3.5 text-sm font-semibold text-white shadow-[0_10px_28px_rgba(7,19,39,0.22)] transition hover:-translate-y-0.5 hover:bg-(--navy-light) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--brand-blue-500) focus-visible:ring-offset-2 active:scale-[0.98]"
            >
              Browse verified listings <ChevronRight className="h-4 w-4" />
            </Link>
          </motion.div>

          <ul className="grid gap-x-10 sm:grid-cols-2">
            {AUDIENCE.map((item, i) => (
              <motion.li
                key={item.title}
                variants={cardVariants}
                initial="hidden"
                animate={audIn ? "visible" : "hidden"}
                custom={i}
                className={`border-t border-(--brand-blue-200) py-8 ${i === 0 ? "sm:col-span-2" : ""}`}
              >
                <item.icon className="h-6 w-6 text-(--brand-blue-500)" strokeWidth={1.6} />
                <h3 className={`mt-4 font-display font-semibold text-(--navy) ${i === 0 ? "text-[1.75rem]" : "text-[1.3rem]"}`}>{item.title}</h3>
                <p className={`mt-2 leading-relaxed text-(--slate-500) ${i === 0 ? "max-w-[56ch] text-[16px]" : "text-[15px]"}`}>{item.text}</p>
              </motion.li>
            ))}
          </ul>
        </div>
      </section>

      {/* ─── FEATURED DEALS ────────────────────────────────── */}
      <section className="bg-white pb-28 pt-24">
        <div ref={dealRef} className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-12">
          <SectionLabel>Verified opportunities</SectionLabel>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={dealIn ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6 }}
          >
            <h2 className="font-display text-4xl font-semibold leading-[1.05] text-(--navy) sm:text-5xl">
              Featured deals this week
            </h2>
            <p className="mt-4 max-w-[52ch] text-[17px] leading-relaxed text-(--slate-500)">
              Hand-picked from verified listings. Sign in as an investor or operator to see the full lease terms.
            </p>
          </motion.div>

          {featuredLoading ? (
            <div className="mt-10 flex gap-7 overflow-hidden">
              <SkeletonCard />
              <SkeletonCard />
            </div>
          ) : featuredProperties.length === 0 ? (
            <div className="mt-10 flex flex-col items-center justify-center rounded-3xl border border-(--brand-blue-100) bg-(--brand-blue-50) py-16 text-center">
              <Building2 className="h-10 w-10 text-(--brand-blue-300) mb-4" />
              <p className="text-base font-medium text-(--navy)">No featured properties available right now.</p>
              <p className="mt-1 text-sm text-(--slate-500)">Check back soon for curated hospitality deals.</p>
              <Link
                href="/listings"
                className="mt-6 inline-flex items-center gap-1.5 rounded-full bg-(--ink-900) px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-(--ink-700)"
              >
                Browse all listings →
              </Link>
            </div>
          ) : (
            <FeaturedSlider properties={featuredProperties} animate={dealIn} />
          )}
        </div>
      </section>

      {/* ─── PLATFORM PATHS (Owners · Investors · Operators) ── */}
      <section ref={whyRef} className="grain relative overflow-hidden bg-(--brand-blue-50) py-24 sm:py-28">
        <div className="relative mx-auto max-w-7xl px-6 lg:px-12">
          <div className="grid gap-14 lg:grid-cols-2 lg:items-start lg:gap-20">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={whyIn ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.65, ease: EASE }}
            >
              <SectionLabel>One platform, three ways in</SectionLabel>
              <h2 className="font-display text-4xl font-semibold leading-[1.05] text-(--navy) sm:text-5xl">
                Three journeys.<br />
                <span className="italic font-normal text-(--brand-blue-500)">One verified deal room.</span>
              </h2>
              <p className="mt-5 max-w-[46ch] text-[16px] leading-relaxed text-(--slate-500)">
                Sellers get their asset packaged and in front of serious buyers. Investors see the rent before the price. Operators find hotels ready to run.
              </p>

              <ol className="mt-10 divide-y divide-(--brand-blue-200) border-y border-(--brand-blue-200)">
                {journeys.map(({ icon: Icon, title, text }) => (
                  <li key={title} className="flex items-start gap-5 py-6">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-(--brand-blue-500) shadow-[0_6px_18px_rgba(40,83,141,0.12)]">
                      <Icon className="h-5 w-5" strokeWidth={1.6} />
                    </span>
                    <div>
                      <p className="font-display text-[1.2rem] font-semibold text-(--navy)">{title}</p>
                      <p className="mt-1 text-[15px] leading-relaxed text-(--slate-500)">{text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={whyIn ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.65, ease: EASE, delay: 0.12 }}
              className="lg:mt-14"
            >
              <dl className="grid grid-cols-3 gap-px overflow-hidden rounded-2xl bg-(--brand-blue-200)">
                {stats.map(({ num, label }) => (
                  <div key={label} className="bg-white px-5 py-6">
                    <dd className="font-display text-[2.1rem] font-semibold leading-none text-(--navy) tabular-nums">{num}</dd>
                    <dt className="mt-2 text-[13px] text-(--slate-500)">{label}</dt>
                  </div>
                ))}
              </dl>

              <div className="mt-6 rounded-[28px] bg-(--navy) p-8 text-white shadow-[0_30px_60px_rgba(7,19,39,0.25)]">
                <div className="flex items-center gap-3">
                  <ShieldCheck className="h-5 w-5 text-[#5ee39a]" strokeWidth={1.75} />
                  <p className="font-display text-[1.35rem] font-semibold">What every deal page shows</p>
                </div>
                <p className="mt-3 text-[15px] leading-relaxed text-white/65">
                  The lease terms that protect your rent, in one place — and after closing we keep tracking rent, renewals and operator changes for you.
                </p>
                <ul className="mt-6 grid grid-cols-2 gap-x-6 gap-y-3">
                  {features.map((point, i) => (
                    <motion.li
                      key={point}
                      variants={cardVariants}
                      initial="hidden"
                      animate={whyIn ? "visible" : "hidden"}
                      custom={i}
                      className="flex items-center gap-2.5 text-[14px] text-white/85"
                    >
                      <BadgeCheck className="h-4 w-4 shrink-0 text-[#5ee39a]" strokeWidth={1.75} />
                      {point}
                    </motion.li>
                  ))}
                </ul>
              </div>

              <ul className="mt-8 grid gap-3 sm:grid-cols-2">
                {trustItems.map((item) => (
                  <li key={item} className="flex items-center gap-2.5 text-[14px] text-(--ink-700)">
                    <span className="h-1.5 w-1.5 rounded-full bg-(--brand-blue-500)" />
                    {item}
                  </li>
                ))}
              </ul>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ─── TRUST + FAQ ───────────────────────────────────── */}
      <section ref={trustRef} className="mx-auto max-w-7xl px-4 pb-28 pt-24 sm:px-6 lg:px-12">
        <div className="grid gap-16 lg:grid-cols-2">

          {/* Trust list */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={trustIn ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6 }}
          >
            <SectionLabel>Before you ask</SectionLabel>
            <h2 className="font-display text-4xl font-semibold leading-[1.05] text-(--navy) sm:text-5xl">
              Built for deals that run for a decade
            </h2>

            <ul className="mt-10 divide-y divide-(--brand-blue-100) border-y border-(--brand-blue-100)">
              {[
                ["You see the lease first", "Lock-in, escalation and deposit are shown before the price conversation starts."],
                ["Yield is worked out for you", "Every pre-leased listing shows its rent and yield, so you can compare deals like for like."],
                ["Only serious enquiries reach owners", "Buyers and operators sign in and are qualified by an agent before any introduction."],
              ].map(([title, text], i) => (
                <motion.li
                  key={title}
                  variants={cardVariants}
                  initial="hidden"
                  animate={trustIn ? "visible" : "hidden"}
                  custom={i}
                  className="flex gap-4 py-5"
                >
                  <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-(--brand-blue-500)" strokeWidth={1.6} />
                  <div>
                    <p className="font-semibold text-(--navy)">{title}</p>
                    <p className="mt-1 text-[15px] leading-relaxed text-(--slate-500)">{text}</p>
                  </div>
                </motion.li>
              ))}
            </ul>
          </motion.div>

          {/* FAQ */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={trustIn ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.12 }}
          >
            <h2 className="font-display text-[1.9rem] font-semibold text-(--navy) lg:mt-9">
              Common questions
            </h2>

            <div className="mt-10 space-y-3">
              {FAQ.map((item) => (
                <details
                  key={item.q}
                  className="group rounded-2xl border border-(--brand-blue-100) bg-white px-5 py-4 transition-shadow open:shadow-[0_18px_40px_rgba(40,83,141,0.10)]"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-lg text-[15px] font-semibold text-(--navy) marker:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--brand-blue-500)">
                    {item.q}
                    <span className="text-lg font-light text-(--slate-400) transition group-open:rotate-45">+</span>
                  </summary>
                  <p className="mt-3 text-[15px] leading-relaxed text-(--slate-500)">{item.a}</p>
                </details>
              ))}
            </div>
          </motion.div>
        </div>
      </section>
    </>
  );
}