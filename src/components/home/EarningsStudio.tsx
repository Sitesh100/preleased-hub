"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { animate, motion, useInView, useReducedMotion } from "framer-motion";
import { ArrowRight, Building2, Landmark, UserRound } from "lucide-react";

/* Indicative market assumptions. Shown to the visitor under each calculator. */
const ESCALATION = 0.15; // rent steps up 15% every 3 years: the common Indian lease clause
const ESCALATION_EVERY = 3;
const FD_RATE = 0.07; // bank fixed deposit, for comparison
const OPEX_SHARE = 0.45; // staff, utilities, upkeep, OTA commission: share of room revenue

const EASE = [0.22, 1, 0.36, 1] as const;

// ₹1,20,00,000 -> "₹1.2 Cr", ₹8,50,000 -> "₹8.5 L"
export function inr(n: number) {
  if (n >= 1e7) return `₹${+(n / 1e7).toFixed(2)} Cr`;
  if (n >= 1e5) return `₹${+(n / 1e5).toFixed(1)} L`;
  return `₹${Math.round(n).toLocaleString("en-IN")}`;
}

function Count({ value, format = inr }: { value: number; format?: (n: number) => string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const from = useRef(0);
  const reduce = useReducedMotion();
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reduce) { el.textContent = format(value); from.current = value; return; }
    const c = animate(from.current, value, {
      duration: 0.8, ease: EASE,
      onUpdate: (v) => { el.textContent = format(v); from.current = v; },
    });
    return () => c.stop();
  }, [value, format, reduce]);
  return <span ref={ref} className="tabular-nums">{format(value)}</span>;
}

function Slider({ label, value, min, max, step, onChange, display }: {
  label: string; value: number; min: number; max: number; step: number;
  onChange: (v: number) => void; display: string;
}) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <label className="block">
      <span className="flex items-baseline justify-between text-sm">
        <span className="text-white/70">{label}</span>
        <span className="font-semibold tabular-nums text-white">{display}</span>
      </span>
      <input
        type="range" min={min} max={max} step={step} value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="studio-range mt-3 w-full"
        style={{ background: `linear-gradient(90deg, #5f95d4 ${pct}%, rgba(255,255,255,.14) ${pct}%)` }}
      />
    </label>
  );
}

/* ── Investor: rent flows from the operator to you, and grows every 3 years ── */
function InvestorView() {
  const [price, setPrice] = useState(12); // ₹ Cr
  const [yieldPct, setYieldPct] = useState(8.5);
  const reduce = useReducedMotion();
  const chartRef = useRef<HTMLDivElement>(null);
  const inView = useInView(chartRef, { once: true, margin: "-80px" });

  const capital = price * 1e7;
  const years = Array.from({ length: 10 }, (_, i) =>
    capital * (yieldPct / 100) * Math.pow(1 + ESCALATION, Math.floor(i / ESCALATION_EVERY)));
  const monthly = years[0] / 12;
  const total = years.reduce((a, b) => a + b, 0);
  const fdYear = capital * FD_RATE;
  const max = Math.max(...years, fdYear) * 1.1;

  return (
    <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
      <div className="flex flex-col">
        <p className="text-sm text-white/60">You receive every month</p>
        <p className="font-display mt-1 text-5xl font-semibold leading-none text-[#5ee39a] sm:text-[4rem]"><Count value={monthly} /></p>
        <p className="mt-3 max-w-[40ch] text-[15px] leading-relaxed text-white/70">
          A pre-leased hotel is already let to an operator on a long lock-in. You buy it and the rent starts with the sale deed — no vacancy, no running the hotel.
        </p>

        <div className="mt-8 space-y-6">
          <Slider label="Property price" value={price} min={2} max={50} step={0.5} onChange={setPrice} display={inr(capital)} />
          <Slider label="Rental yield" value={yieldPct} min={6} max={11} step={0.1} onChange={setYieldPct} display={`${yieldPct.toFixed(1)}% a year`} />
        </div>

        <dl className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-white/10">
          <div className="bg-[#0b1a33] p-4">
            <dt className="text-xs text-white/55">Rent over 10 years</dt>
            <dd className="mt-1 text-xl font-bold text-white"><Count value={total} /></dd>
          </div>
          <div className="bg-[#0b1a33] p-4">
            <dt className="text-xs text-white/55">Same money in a bank FD</dt>
            <dd className="mt-1 text-xl font-bold text-white/60"><Count value={fdYear * 10} /></dd>
          </div>
        </dl>
        <p className="mt-3 text-xs text-white/40">
          Indicative. Assumes {Math.round(ESCALATION * 100)}% rent escalation every {ESCALATION_EVERY} years and FD at {Math.round(FD_RATE * 100)}%. Excludes property appreciation and tax.
        </p>
      </div>

      <div className="flex flex-col gap-6">
        {/* Rent flow: operator -> you */}
        <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10"><Building2 className="h-5 w-5 text-white" /></span>
              <span className="text-sm leading-tight text-white/80">Hotel operator<br /><span className="text-xs text-white/45">pays rent</span></span>
            </div>
            <div className="relative mx-2 h-10 flex-1 overflow-hidden" aria-hidden>
              <div className="absolute inset-x-0 top-1/2 border-t border-dashed border-white/20" />
              {!reduce && [0, 1, 2, 3].map((i) => (
                <motion.span
                  key={i}
                  className="absolute top-1/2 -translate-y-1/2 whitespace-nowrap rounded-full bg-[#5ee39a] px-2 py-0.5 text-[11px] font-bold text-[#06301b]"
                  initial={{ left: "-20%", opacity: 0 }}
                  animate={{ left: ["-20%", "100%"], opacity: [0, 1, 1, 0] }}
                  transition={{ duration: 4, repeat: Infinity, delay: i, ease: "linear" }}
                >
                  {inr(monthly)}
                </motion.span>
              ))}
            </div>
            <div className="flex items-center gap-3">
              <span className="text-right text-sm leading-tight text-white/80">You<br /><span className="text-xs text-white/45">every month</span></span>
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#5ee39a]/15"><UserRound className="h-5 w-5 text-[#5ee39a]" /></span>
            </div>
          </div>
        </div>

        {/* 10-year rent, stepping up with escalation, against FD interest */}
        <div ref={chartRef} className="flex flex-1 flex-col justify-between rounded-2xl border border-white/10 bg-white/[0.04] p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-white/55">
            <span>Yearly rent you collect</span>
            <span className="flex items-center gap-4">
              <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-[#5f95d4]" /> Rent</span>
              <span className="flex items-center gap-1.5"><span className="h-px w-4 border-t border-dashed border-amber-300" /> FD interest</span>
            </span>
          </div>
          <div className="relative mt-6 flex h-60 items-end gap-2 sm:gap-3">
            <div className="pointer-events-none absolute inset-x-0 border-t border-dashed border-amber-300/80" style={{ bottom: `${(fdYear / max) * 100}%` }} />
            {years.map((v, i) => {
              const step = i % ESCALATION_EVERY === 0 && i > 0;
              return (
                <div key={i} className="relative flex h-full flex-1 flex-col justify-end">
                  {step && <span className="absolute -top-0.5 left-1/2 -translate-x-1/2 whitespace-nowrap text-[10px] font-semibold text-[#5ee39a]">+{Math.round(ESCALATION * 100)}%</span>}
                  <motion.div
                    className={`w-full rounded-t-md ${step ? "bg-[#7fb0e6]" : "bg-[#5f95d4]"}`}
                    initial={{ height: 0 }}
                    animate={{ height: inView ? `${(v / max) * 100}%` : 0 }}
                    transition={{ duration: reduce ? 0 : 0.7, ease: EASE, delay: reduce ? 0 : i * 0.07 }}
                    title={`Year ${i + 1}: ${inr(v)}`}
                  />
                </div>
              );
            })}
          </div>
          <div className="mt-2 flex gap-2 text-center text-[10px] text-white/40 sm:gap-3">
            {years.map((_, i) => <span key={i} className="flex-1">Y{i + 1}</span>)}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── Lessee / operator: windows light up with occupancy; revenue splits into cost, rent, profit ── */
const WINDOWS = 40; // façade drawn with 40 windows, scaled to the room count

function OperatorView() {
  const [rooms, setRooms] = useState(40);
  const [rate, setRate] = useState(4500);
  const [occ, setOcc] = useState(70);
  const [rentL, setRentL] = useState(8); // ₹ lakh / month
  const reduce = useReducedMotion();

  const revenue = rooms * rate * (occ / 100) * 365;
  const rent = rentL * 1e5 * 12;
  const opex = revenue * OPEX_SHARE;
  const profit = revenue - rent - opex;
  const lit = Math.round((occ / 100) * WINDOWS);
  const parts = [
    { label: "Running costs", value: opex, cls: "bg-white/25" },
    { label: "Rent to owner", value: rent, cls: "bg-[#5f95d4]" },
    { label: "Your profit", value: Math.max(profit, 0), cls: "bg-[#5ee39a]" },
  ];
  const denom = Math.max(revenue, opex + rent);

  return (
    <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
      <div className="flex flex-col">
        <p className="text-sm text-white/60">{profit >= 0 ? "You keep every month" : "Monthly shortfall"}</p>
        <p className={`font-display mt-1 text-5xl font-semibold leading-none sm:text-[4rem] ${profit >= 0 ? "text-[#5ee39a]" : "text-rose-300"}`}>
          <Count value={Math.abs(profit) / 12} />
        </p>
        <p className="mt-3 max-w-[40ch] text-[15px] leading-relaxed text-white/70">
          Lease a ready hotel instead of building one. You pay a fixed rent to the owner and keep everything the rooms earn above it.
        </p>

        <div className="mt-8 space-y-6">
          <Slider label="Rooms" value={rooms} min={10} max={200} step={1} onChange={setRooms} display={`${rooms} rooms`} />
          <Slider label="Average room rate" value={rate} min={1500} max={15000} step={100} onChange={setRate} display={`₹${rate.toLocaleString("en-IN")} / night`} />
          <Slider label="Occupancy" value={occ} min={30} max={95} step={1} onChange={setOcc} display={`${occ}%`} />
          <Slider label="Rent to owner" value={rentL} min={1} max={60} step={0.5} onChange={setRentL} display={`₹${rentL} L / month`} />
        </div>
        <p className="mt-6 text-xs text-white/40">
          Indicative. Room revenue only; running costs taken as {Math.round(OPEX_SHARE * 100)}% of revenue. Excludes F&amp;B, fit-out and tax.
        </p>
      </div>

      <div className="flex flex-col gap-6">
        {/* Façade: one window per ~room, lit by occupancy */}
        <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
          <div className="flex items-center justify-between text-xs text-white/55">
            <span>Tonight: {Math.round((rooms * occ) / 100)} of {rooms} rooms sold</span>
            <span className="tabular-nums">{inr(revenue / 365)} a day</span>
          </div>
          <div className="mx-auto mt-4 max-w-[300px] rounded-t-xl border border-white/15 bg-[#0e2240] p-3" aria-hidden>
            <div className="grid grid-cols-8 gap-1.5">
              {Array.from({ length: WINDOWS }, (_, i) => {
                // Light rooms in a scattered but stable order, not row by row.
                const on = (i * 17) % WINDOWS < lit;
                return (
                  <motion.span
                    key={i}
                    className="aspect-[3/4] rounded-[3px]"
                    animate={{
                      backgroundColor: on ? "#ffd27a" : "rgba(255,255,255,0.07)",
                      boxShadow: on ? "0 0 10px rgba(255,210,122,.55)" : "0 0 0 rgba(0,0,0,0)",
                    }}
                    transition={{ duration: reduce ? 0 : 0.35, delay: reduce ? 0 : ((i * 17) % WINDOWS) * 0.012 }}
                  />
                );
              })}
            </div>
            <div className="mx-auto mt-3 h-6 w-16 rounded-t-md bg-white/15" />
          </div>
        </div>

        {/* Where each rupee of room revenue goes */}
        <div className="flex flex-1 flex-col justify-between rounded-2xl border border-white/10 bg-white/[0.04] p-5">
          <div className="flex items-baseline justify-between text-xs text-white/55">
            <span>Yearly room revenue</span>
            <span className="text-lg font-bold text-white"><Count value={revenue} /></span>
          </div>
          <div className="mt-4 flex h-12 overflow-hidden rounded-xl bg-white/5">
            {parts.map((p) => (
              <motion.div
                key={p.label}
                className={`${p.cls} h-full`}
                animate={{ width: `${(p.value / denom) * 100}%` }}
                transition={{ duration: reduce ? 0 : 0.7, ease: EASE }}
              />
            ))}
          </div>
          <dl className="mt-5 grid grid-cols-3 gap-3">
            {parts.map((p) => (
              <div key={p.label}>
                <dt className="flex items-center gap-1.5 text-xs text-white/55"><span className={`h-2.5 w-2.5 rounded-sm ${p.cls}`} />{p.label}</dt>
                <dd className="mt-1 text-base font-bold text-white sm:text-lg"><Count value={p.value} /></dd>
              </div>
            ))}
          </dl>
          {profit < 0 && <p className="mt-4 text-sm text-rose-300">At this rent the hotel loses money — look for a lower rent or a busier location.</p>}
        </div>
      </div>
    </div>
  );
}

const MODES = [
  { id: "invest", label: "I want to invest", Icon: Landmark, cta: "See pre-leased hotels", href: "/listings?intent=preleased" },
  { id: "lease", label: "I want to lease & operate", Icon: Building2, cta: "See lease-ready hotels", href: "/listings?intent=lease" },
] as const;

export default function EarningsStudio() {
  const [mode, setMode] = useState<(typeof MODES)[number]["id"]>("invest");
  const active = MODES.find((m) => m.id === mode)!;

  return (
    <section id="earnings" className="grain relative overflow-hidden bg-[#071327] pb-24 pt-20 text-white sm:pb-28 sm:pt-24">
      <div aria-hidden className="pointer-events-none absolute -right-40 -top-40 h-[520px] w-[520px] rounded-full bg-[#3d7fc5]/20 blur-[120px]" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-12">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 className="font-display max-w-[16ch] text-4xl font-semibold leading-[1.04] sm:text-[3.4rem]">
              See what a hotel can earn you
            </h2>
            <p className="mt-4 max-w-[52ch] text-base text-white/65">
              Move the sliders. Investors collect fixed rent from day one; operators keep the room income above the rent.
            </p>
          </div>
          <div role="tablist" aria-label="Choose your goal" className="inline-flex self-start rounded-full border border-white/15 bg-white/5 p-1 lg:self-auto">
            {MODES.map(({ id, label, Icon }) => (
              <button
                key={id}
                role="tab"
                aria-selected={mode === id}
                onClick={() => setMode(id)}
                className={`relative inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5f95d4] sm:px-5 ${mode === id ? "text-[#071327]" : "text-white/75 hover:text-white"}`}
              >
                {mode === id && (
                  <motion.span layoutId="studio-tab" className="absolute inset-0 rounded-full bg-white" transition={{ type: "spring", stiffness: 400, damping: 34 }} />
                )}
                <Icon className="relative h-4 w-4" />
                <span className="relative">{label}</span>
              </button>
            ))}
          </div>
        </div>

        <motion.div
          key={mode}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: EASE }}
          className="mt-12"
        >
          {mode === "invest" ? <InvestorView /> : <OperatorView />}
        </motion.div>

        <div className="mt-12 flex flex-wrap items-center gap-4 border-t border-white/10 pt-8">
          <Link
            href={active.href}
            className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-[#071327] transition hover:bg-[#e5eef9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5f95d4]"
          >
            {active.cta} <ArrowRight className="h-4 w-4" />
          </Link>
          <p className="text-sm text-white/55">Every listing is verified by PreleaseHub, and an agent walks you through the numbers before you commit.</p>
        </div>
      </div>
    </section>
  );
}
