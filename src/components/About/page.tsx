"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, BadgeCheck, Building2, Check, FileText, Headset, KeyRound, UserRound, X } from "lucide-react";

const INCOME = "#1f8a5b"; // used only for rent and income

// ─── Content ─────────────────────────────────────────────────────────────────
const STEPS = [
  { title: "An operator leases the hotel", body: "A hotel company signs a multi-year lease, runs the property and pays the owner a fixed monthly rent." },
  { title: "The owner lists it here", body: "The property comes onto PreleaseHub with the lease still in place. Our team checks the listing before it goes live." },
  { title: "You buy it, the lease comes with it", body: "The operator keeps running the hotel and, under the existing lease, pays the rent to you as the new owner." },
] as const;

const COMPARE = [
  { row: "When income starts", empty: "Only after you find and sign an operator", pre: "Rent is already contracted under the existing lease" },
  { row: "Who runs the hotel", empty: "You find, hire and manage someone", pre: "The operator already running it" },
  { row: "How much it will earn", empty: "Unknown until a deal is signed", pre: "Written in the lease you can review before buying" },
  { row: "Risk of sitting empty", empty: "Yours from day one", pre: "Lower while the lock-in period runs" },
] as const;

const AUDIENCES = [
  {
    icon: KeyRound,
    who: "Investors and buyers",
    what: "Browse hotels and resorts that already have an operator paying rent. Compare rent and lock-in before you enquire.",
    cta: "See pre-leased hotels",
    href: "/listings?intent=preleased",
  },
  {
    icon: Building2,
    who: "Operators",
    what: "Find properties whose owners want a hotel company to lease and run them. Our team coordinates the introduction with the owner.",
    cta: "See properties for lease",
    href: "/listings?intent=lease",
  },
  {
    icon: UserRound,
    who: "Owners and sellers",
    what: "List a hospitality property to sell, lease or sell with a tenant in place, in front of buyers who are looking for exactly that.",
    cta: "List your property",
    href: "/post-property",
  },
] as const;

const PROMISES = [
  { icon: BadgeCheck, title: "Listings are reviewed", body: "Every property is reviewed by our team before it appears on the site. A review is not legal or financial due diligence." },
  { icon: Headset, title: "A real person follows up", body: "Each enquiry is assigned to a PreleaseHub agent who coordinates between you and the owner." },
  { icon: FileText, title: "Hospitality only", body: "Hotels, resorts, villas, serviced apartments and holiday homes. Nothing else to wade through." },
] as const;

// ─── Deal diagram: the one moving part of the page ───────────────────────────
function DealDiagram() {
  const reduce = useReducedMotion();
  return (
    <figure className="relative overflow-hidden rounded-[28px] bg-(--navy) p-6 text-white shadow-[0_30px_60px_-30px_rgba(7,19,39,0.6)] sm:p-8">
      <figcaption className="text-[15px] font-medium text-white/70">How a pre-leased deal pays you</figcaption>

      <div className="relative mt-8 grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-4">
        {/* Operator */}
        <div className="flex flex-col items-center text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/15">
            <Building2 className="h-6 w-6" />
          </span>
          <span className="mt-3 text-[14px] font-semibold">Hotel operator</span>
          <span className="text-[12px] text-white/60">runs the property</span>
        </div>

        {/* Rent flow */}
        <div className="relative w-24 sm:w-40">
          <div className="h-px w-full bg-white/20" />
          {[0, 1, 2].map((i) => (
            <motion.span
              key={i}
              className="absolute top-1/2 -mt-[9px] flex h-[18px] items-center rounded-full px-1.5 text-[10px] font-semibold"
              style={{ background: INCOME }}
              initial={{ left: "0%", opacity: 0 }}
              animate={reduce ? { left: `${20 + i * 30}%`, opacity: 1 } : { left: ["0%", "80%"], opacity: [0, 1, 1, 0] }}
              transition={reduce ? { duration: 0 } : { duration: 3, repeat: Infinity, delay: i, ease: "linear", times: [0, 0.15, 0.85, 1] }}
            >
              ₹
            </motion.span>
          ))}
          <span className="absolute left-1/2 top-4 -translate-x-1/2 whitespace-nowrap text-[12px] font-medium" style={{ color: "#7fd6ad" }}>
            monthly rent
          </span>
        </div>

        {/* You */}
        <div className="flex flex-col items-center text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl ring-2" style={{ background: "rgba(31,138,91,0.18)", boxShadow: `0 0 0 2px ${INCOME}` }}>
            <KeyRound className="h-6 w-6" style={{ color: "#7fd6ad" }} />
          </span>
          <span className="mt-3 text-[14px] font-semibold">You, the owner</span>
          <span className="text-[12px] text-white/60">after you buy</span>
        </div>
      </div>

      <ol className="mt-10 space-y-5 border-t border-white/10 pt-6">
        {STEPS.map((s, i) => (
          <li key={s.title} className="grid grid-cols-[28px_1fr] gap-3">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-[13px] font-semibold tabular-nums">{i + 1}</span>
            <div>
              <p className="text-[15px] font-semibold">{s.title}</p>
              <p className="mt-0.5 text-[14px] leading-relaxed text-white/65">{s.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </figure>
  );
}

// ─── Page ────────────────────────────────────────────────────────────────────
export default function About() {
  return (
    <main className="bg-(--brand-blue-50)">
      {/* Hero + diagram */}
      <section className="mx-auto grid max-w-7xl gap-12 px-6 pb-16 pt-12 md:pt-16 lg:grid-cols-[1.05fr_1fr] lg:items-center lg:gap-16">
        <div>
          <p className="text-[15px] font-medium text-(--brand-blue-700)">About PreleaseHub</p>
          <h1 className="mt-3 font-display text-[2.6rem] font-semibold leading-[1.05] text-(--navy) sm:text-[3.4rem]">
            Making hospitality property transactions more organised
          </h1>
          <p className="mt-6 max-w-[34rem] text-[17px] leading-relaxed text-slate-600">
            PreleaseHub is a specialist hospitality real estate platform. We work with property owners, investors,
            developers and hotel operators who want to buy, sell, lease or manage hospitality assets.
          </p>
          <p className="mt-4 max-w-[34rem] text-[17px] leading-relaxed text-slate-600">
            Room configuration, operating condition, lease structure, licences, utilities, operator fit and financial
            performance all affect whether an asset is suitable. PreleaseHub brings this information into a structured
            process and helps coordinate relevant introductions, property visits and transaction discussions.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link
              href="/listings?intent=preleased"
              className="inline-flex items-center gap-2 rounded-full bg-(--navy) px-6 py-3 text-[15px] font-semibold text-white transition hover:bg-(--navy-light) active:translate-y-px"
            >
              Browse pre-leased hotels <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/#earnings" className="text-[15px] font-semibold text-(--brand-blue-700) underline-offset-4 hover:underline">
              Estimate rent and gross yield
            </Link>
          </div>
        </div>
        <DealDiagram />
      </section>

      {/* Comparison */}
      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-6 py-16 md:py-20">
          <h2 className="max-w-3xl font-display text-[2rem] font-semibold leading-tight text-(--navy) sm:text-[2.4rem]">
            Why investors choose pre&#8209;leased over an empty hotel
          </h2>
          <p className="mt-3 max-w-2xl text-[16px] leading-relaxed text-slate-600">
            Same kind of property. The difference is whether someone is already paying to run it.
          </p>

          <div className="mt-10 overflow-hidden rounded-2xl border border-(--brand-blue-200)">
            <div className="hidden grid-cols-[1fr_1.2fr_1.2fr] bg-(--brand-blue-50) text-[14px] font-semibold text-(--navy) md:grid">
              <div className="px-6 py-4" />
              <div className="px-6 py-4 text-slate-500">Buying an empty hotel</div>
              <div className="px-6 py-4" style={{ color: INCOME }}>Buying pre-leased</div>
            </div>
            {COMPARE.map((c) => (
              <div key={c.row} className="grid border-t border-(--brand-blue-100) first:border-t-0 md:grid-cols-[1fr_1.2fr_1.2fr] md:first:border-t">
                <div className="px-6 pb-1 pt-5 text-[15px] font-semibold text-(--navy) md:py-5">{c.row}</div>
                <div className="flex gap-2.5 px-6 py-2 text-[15px] text-slate-500 md:py-5">
                  <X className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                  <span><span className="font-medium md:hidden">Empty: </span>{c.empty}</span>
                </div>
                <div className="flex gap-2.5 px-6 pb-5 pt-2 text-[15px] font-medium text-slate-800 md:bg-[#f3faf6] md:py-5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0" style={{ color: INCOME }} />
                  <span><span className="md:hidden" style={{ color: INCOME }}>Pre-leased: </span>{c.pre}</span>
                </div>
              </div>
            ))}
          </div>
          <p className="mt-4 text-[13px] text-slate-500">
            Rent and lock-in differ for every property. Contracted rent is not guaranteed income: review the lease, the operator and the termination terms, and complete independent due diligence before you commit.
          </p>
        </div>
      </section>

      {/* Audiences */}
      <section className="mx-auto max-w-7xl px-6 py-16 md:py-20">
        <h2 className="font-display text-[2rem] font-semibold leading-tight text-(--navy) sm:text-[2.4rem]">Who comes here, and what they do</h2>
        <div className="mt-10 grid gap-10 md:grid-cols-3 md:gap-0 md:divide-x md:divide-(--brand-blue-200)">
          {AUDIENCES.map(({ icon: Icon, who, what, cta, href }) => (
            <div key={who} className="md:px-8 md:first:pl-0 md:last:pr-0">
              <Icon className="h-6 w-6 text-(--brand-blue-500)" />
              <h3 className="mt-4 text-[19px] font-semibold text-(--navy)">{who}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-slate-600">{what}</p>
              <Link href={href} className="group mt-5 inline-flex items-center gap-1.5 text-[15px] font-semibold text-(--brand-blue-700)">
                {cta}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Promise */}
      <section className="mx-auto max-w-7xl px-6 pb-4">
        <div className="grid gap-10 rounded-[28px] bg-(--navy-mid) px-6 py-10 text-white sm:px-10 md:py-12 lg:grid-cols-[0.9fr_1.4fr] lg:gap-16">
          <div>
            <h2 className="font-display text-[1.9rem] font-semibold leading-tight">What we do</h2>
            <p className="mt-3 text-[15px] leading-relaxed text-white/70">
              Hospitality deals are usually scattered across brokers and word of mouth. We put them in one place and stay involved until you&apos;re talking to the right person.
            </p>
          </div>
          <ul className="grid gap-6 sm:grid-cols-3">
            {PROMISES.map(({ icon: Icon, title, body }) => (
              <li key={title}>
                <Icon className="h-5 w-5 text-(--brand-blue-400)" />
                <p className="mt-3 text-[15px] font-semibold">{title}</p>
                <p className="mt-1 text-[14px] leading-relaxed text-white/65">{body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  );
}
