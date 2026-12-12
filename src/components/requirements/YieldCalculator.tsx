"use client";

// Gross yield + price per key (guide §6.4). Client-side only; states its assumptions.
import { useState } from "react";

const input =
  "h-11 w-full rounded-lg border border-slate-300 bg-white px-3.5 text-[15px] text-slate-900 outline-none focus:border-[#28538d] focus:ring-3 focus:ring-[#28538d]/15";

export default function YieldCalculator() {
  const [price, setPrice] = useState("5"); // ₹ crore
  const [rent, setRent] = useState("40"); // ₹ lakh a year
  const [keys, setKeys] = useState("");
  const p = Number(price) * 1e7;
  const r = Number(rent) * 1e5;
  const k = Number(keys);
  const grossYield = p > 0 && r >= 0 ? (r / p) * 100 : null;
  const perKey = p > 0 && k > 0 ? p / k : null;

  return (
    <section aria-labelledby="calc" className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-8">
      <h2 id="calc" className="font-display text-2xl font-semibold text-slate-900">Gross yield and price per key</h2>
      <div className="mt-5 grid gap-4 sm:grid-cols-3">
        <label className="block text-[13px] font-medium text-slate-700">
          Purchase price <span className="font-normal text-slate-400">₹ crore</span>
          <input className={`${input} mt-1.5`} inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} />
        </label>
        <label className="block text-[13px] font-medium text-slate-700">
          Annual contractual rent <span className="font-normal text-slate-400">₹ lakh</span>
          <input className={`${input} mt-1.5`} inputMode="decimal" value={rent} onChange={(e) => setRent(e.target.value)} />
        </label>
        <label className="block text-[13px] font-medium text-slate-700">
          Keys <span className="font-normal text-slate-400">optional</span>
          <input className={`${input} mt-1.5`} inputMode="numeric" value={keys} onChange={(e) => setKeys(e.target.value)} placeholder="e.g. 40" />
        </label>
      </div>
      <dl className="mt-5 grid gap-4 sm:grid-cols-2" aria-live="polite">
        <div className="rounded-xl bg-slate-50 p-4">
          <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">Gross rental yield</dt>
          <dd className="mt-1 text-2xl font-semibold text-slate-900">{grossYield == null || !Number.isFinite(grossYield) ? "—" : `${grossYield.toFixed(2)}%`}</dd>
        </div>
        <div className="rounded-xl bg-slate-50 p-4">
          <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">Price per key</dt>
          <dd className="mt-1 text-2xl font-semibold text-slate-900">{perKey == null || !Number.isFinite(perKey) ? "—" : `₹${Math.round(perKey).toLocaleString("en-IN")}`}</dd>
        </div>
      </dl>
      <p className="mt-4 text-sm leading-relaxed text-slate-500">
        Gross rental yield = annual contractual rent ÷ purchase price × 100. It leaves out property expenses, vacancy, taxes,
        financing costs, capital expenditure and the risk of rent default, so it is <b>not a net yield and not a promise of
        return</b>. Price per key = purchase price ÷ number of keys.
      </p>
    </section>
  );
}
