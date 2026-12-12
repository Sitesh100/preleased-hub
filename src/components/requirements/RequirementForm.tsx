"use client";

// Buyer / investor / operator requirement form (guide §6.4–6.5). Name and mobile come from the account,
// so a logged-out visitor fills the form, logs in, and it submits straight after.
import { useState, useSyncExternalStore, type FormEvent } from "react";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import AuthPopup from "@/src/components/auth/AuthPopup";
import { PROPERTY_TYPE_OPTIONS } from "@/src/lib/propertyFields";
import {
  COMMERCIAL_MODELS,
  PROPERTY_CONDITIONS,
  REQUIREMENT_TIMELINES,
  REQUIREMENT_TYPE_LABEL,
  type RequirementType,
} from "@/src/lib/requirements";
import { useCreateRequirementMutation } from "@/src/redux/features/requirement/requirementApi";
import { track } from "@/src/lib/analytics";

const input =
  "h-11 w-full rounded-lg border border-slate-300 bg-white px-3.5 text-[15px] text-slate-900 outline-none transition placeholder:text-slate-400 hover:border-slate-400 focus:border-[#28538d] focus:ring-3 focus:ring-[#28538d]/15";
const chip = (on: boolean) =>
  `rounded-full border px-3.5 py-1.5 text-sm transition ${on ? "border-slate-900 bg-slate-900 text-white" : "border-slate-300 bg-white text-slate-700 hover:border-slate-500"}`;

const TYPE_HINT: Record<RequirementType, string> = {
  buyer: "To own or operate",
  investor: "For rental income",
  operator: "To lease, manage or franchise",
};

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="text-[13px] font-medium text-slate-700">{label}</span>
      {hint && <span className="ml-1 text-[12px] text-slate-400">{hint}</span>}
      <div className="mt-1.5">{children}</div>
    </label>
  );
}

const toggle = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

export default function RequirementForm({ types, heading }: { types: RequirementType[]; heading: string }) {
  const [type, setType] = useState<RequirementType>(types[0]);
  const [v, setV] = useState({
    company: "", designation: "", email: "", locations: "", keys_min: "", keys_max: "",
    budget_min: "", budget_max: "", property_condition: "", timeline: "", extra_requirements: "",
  });
  const [propertyTypes, setPropertyTypes] = useState<number[]>([]);
  const [models, setModels] = useState<string[]>([]);
  const [consent, setConsent] = useState(false);
  const [share, setShare] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState<string | null>(null);
  const [create, { isLoading }] = useCreateRequirementMutation();
  const [justLoggedIn, setJustLoggedIn] = useState(false);
  const storedLogin = useSyncExternalStore(
    (cb) => { window.addEventListener("storage", cb); return () => window.removeEventListener("storage", cb); },
    () => localStorage.getItem("preleasehub:isLoggedIn") === "true",
    () => false,
  );
  const loggedIn = storedLogin || justLoggedIn;

  const operator = type === "operator";
  // Operators budget a monthly rent (₹ lakh); buyers and investors a total (₹ crore).
  const unit = operator ? 1e5 : 1e7;
  const money = (s: string) => (s.trim() === "" ? "" : Math.round(Number(s) * unit));
  const set = (k: keyof typeof v) => (e: { target: { value: string } }) => setV((p) => ({ ...p, [k]: e.target.value }));
  const modelOptions = COMMERCIAL_MODELS.filter((m) => m.for.includes(type));

  async function submit() {
    setError("");
    try {
      const res = await create({
        ...v,
        type,
        property_types: propertyTypes,
        commercial_models: models.filter((m) => modelOptions.some((o) => o.value === m)),
        budget_basis: operator ? "monthly_rent" : "total",
        budget_min: money(v.budget_min),
        budget_max: money(v.budget_max),
        consent,
        consent_to_share: share,
      }).unwrap();
      track("requirement_submit", { requirement_type: type });
      setDone(res.data.id);
    } catch (err) {
      const e = err as { status?: number; data?: { message?: string } };
      if (e.status === 401) setAuthOpen(true);
      else setError(e.data?.message ?? "Could not submit your requirement. Please try again.");
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!loggedIn) setAuthOpen(true);
    else submit();
  }

  if (done) {
    return (
      <div id="requirement" className="scroll-mt-24 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-6 sm:p-8">
        <CheckCircle2 className="h-9 w-9 text-emerald-600" aria-hidden />
        <h2 className="mt-3 text-xl font-semibold text-slate-900">Requirement received</h2>
        <p className="mt-1 text-sm text-slate-600">Reference: <b className="text-slate-900">{done}</b></p>
        <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-700">
          <li>A PreleaseHub relationship manager will call you on your registered mobile number to understand the brief.</li>
          <li>We compare it with properties and owner requirements available to us.</li>
          <li>Your name, company and contact details are shared with an owner only after you agree to a specific introduction.</li>
          {share && <li>If our team publishes your brief, it shows only the location, size, budget and timeline, never who you are.</li>}
        </ul>
        <Link href="/dashboard" className="mt-5 inline-block text-sm font-semibold text-blue-700 hover:underline">
          Track it in your dashboard →
        </Link>
      </div>
    );
  }

  return (
    <>
    {/* Outside the <form>: the popup has its own form, and nested forms submit the outer one. */}
    {authOpen && (
      <AuthPopup isOpen onClose={() => setAuthOpen(false)} defaultTab="login" redirectToDashboard={false} onLoginSuccess={() => { setJustLoggedIn(true); submit(); }} reason="Log in or register to submit your requirement. We use the name and mobile number on your account so a relationship manager can call you." />
    )}
    <form id="requirement" onSubmit={onSubmit} className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-5 sm:p-8">
      <h2 className="font-display text-2xl font-semibold text-slate-900">{heading}</h2>
      <p className="mt-2 text-sm text-slate-500">
        Takes about two minutes. We use the name and mobile number on your PreleaseHub account; you will be asked to log in or
        register when you submit.
      </p>

      {types.length > 1 && (
        <fieldset className="mt-6">
          <legend className="text-[13px] font-medium text-slate-700">I am looking as</legend>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {types.map((t) => (
              <button
                type="button"
                key={t}
                onClick={() => setType(t)}
                aria-pressed={type === t}
                className={`rounded-xl border p-3 text-left transition ${type === t ? "border-slate-900 ring-1 ring-slate-900" : "border-slate-300 hover:border-slate-500"}`}
              >
                <span className="block text-sm font-semibold text-slate-900">{REQUIREMENT_TYPE_LABEL[t]}</span>
                <span className="block text-xs text-slate-500">{TYPE_HINT[t]}</span>
              </button>
            ))}
          </div>
        </fieldset>
      )}

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <Field label={operator ? "Company / brand" : "Company"} hint={operator ? undefined : "optional"}>
          <input className={input} name="company" value={v.company} onChange={set("company")} required={operator} placeholder={operator ? "e.g. Lakeside Hotels Pvt Ltd" : "If buying through a company"} />
        </Field>
        <Field label="Your role" hint="optional">
          <input className={input} name="designation" value={v.designation} onChange={set("designation")} placeholder="e.g. Head of Expansion" />
        </Field>
        <Field label="Email" hint="optional">
          <input className={input} type="email" name="email" value={v.email} onChange={set("email")} placeholder="Account email if blank" />
        </Field>
      </div>

      <div className="mt-4">
        <Field label="Preferred locations" hint="cities, states or regions">
          <input className={input} name="locations" value={v.locations} onChange={set("locations")} required placeholder="e.g. Jaipur, Udaipur or anywhere in Rajasthan" />
        </Field>
      </div>

      <fieldset className="mt-5">
        <legend className="text-[13px] font-medium text-slate-700">Property type <span className="text-[12px] font-normal text-slate-400">any that fit</span></legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {PROPERTY_TYPE_OPTIONS.map((o) => (
            <button type="button" key={o.value} aria-pressed={propertyTypes.includes(o.value)} className={chip(propertyTypes.includes(o.value))} onClick={() => setPropertyTypes((p) => toggle(p, o.value as number))}>
              {o.label}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className="mt-5">
        <legend className="text-[13px] font-medium text-slate-700">Commercial model <span className="text-[12px] font-normal text-slate-400">at least one</span></legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {modelOptions.map((o) => (
            <button type="button" key={o.value} aria-pressed={models.includes(o.value)} className={chip(models.includes(o.value))} onClick={() => setModels((p) => toggle(p, o.value))}>
              {o.label}
            </button>
          ))}
        </div>
      </fieldset>

      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Field label="Keys from">
          <input className={input} inputMode="numeric" name="keys_min" value={v.keys_min} onChange={set("keys_min")} placeholder="e.g. 40" />
        </Field>
        <Field label="Keys up to">
          <input className={input} inputMode="numeric" name="keys_max" value={v.keys_max} onChange={set("keys_max")} placeholder="e.g. 70" />
        </Field>
        <Field label={operator ? "Rent from" : "Budget from"} hint={operator ? "₹ lakh / month" : "₹ crore"}>
          <input className={input} inputMode="decimal" name="budget_min" value={v.budget_min} onChange={set("budget_min")} placeholder={operator ? "e.g. 5" : "e.g. 8"} />
        </Field>
        <Field label={operator ? "Rent up to" : "Budget up to"} hint={operator ? "₹ lakh / month" : "₹ crore"}>
          <input className={input} inputMode="decimal" name="budget_max" value={v.budget_max} onChange={set("budget_max")} placeholder={operator ? "e.g. 12" : "e.g. 20"} />
        </Field>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <Field label="Property condition">
          <select className={input} name="property_condition" value={v.property_condition} onChange={set("property_condition")}>
            <option value="">Not decided</option>
            {PROPERTY_CONDITIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </Field>
        <Field label="Target timeline">
          <select className={input} name="timeline" value={v.timeline} onChange={set("timeline")}>
            <option value="">Not decided</option>
            {REQUIREMENT_TIMELINES.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </Field>
      </div>

      <div className="mt-4">
        <Field label="Anything else" hint="optional, never published">
          <textarea
            className={`${input} h-24 py-2.5`}
            name="extra_requirements"
            value={v.extra_requirements}
            onChange={set("extra_requirements")}
            placeholder={operator ? "Parking, restaurant, banquet, kitchen, pool, access, brand standards, utilities…" : "Preferred lease tenure, operator profile, capex appetite…"}
          />
        </Field>
      </div>

      <div className="mt-5 space-y-3 rounded-xl bg-slate-50 p-4 text-sm text-slate-700">
        <label className="flex gap-3">
          <input type="checkbox" className="mt-0.5 h-4 w-4 shrink-0" checked={consent} onChange={(e) => setConsent(e.target.checked)} required />
          <span>PreleaseHub may contact me by phone, WhatsApp or email about this requirement.</span>
        </label>
        <label className="flex gap-3">
          <input type="checkbox" className="mt-0.5 h-4 w-4 shrink-0" checked={share} onChange={(e) => setShare(e.target.checked)} />
          <span>
            PreleaseHub may publish an anonymised summary of this requirement (location, size, budget and timeline only, no name,
            company or contact details). <span className="text-slate-500">Optional.</span>
          </span>
        </label>
      </div>

      {error && <p role="alert" className="mt-4 text-sm font-medium text-red-600">{error}</p>}
      <button type="submit" disabled={isLoading} className="mt-5 h-11 rounded-lg bg-slate-900 px-6 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:opacity-60">
        {isLoading ? "Submitting…" : loggedIn ? "Submit requirement" : "Log in and submit"}
      </button>
    </form>
    </>
  );
}
