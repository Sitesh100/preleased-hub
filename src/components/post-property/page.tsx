"use client";

import { useState, useSyncExternalStore } from "react";
import { useSelector } from "react-redux";
import { Camera, FileText, IndianRupee, LockKeyhole, MessageCircle, MapPin } from "lucide-react";
import PropertyListingForm from "@/src/components/post-property/PropertyListingForm";
import AuthPopup from "@/src/components/auth/AuthPopup";
import { selectCurrentToken } from "@/src/redux/features/auth/authSlice";

const WHATSAPP = "https://wa.me/917566663242?text=Hi%20PreleaseHub%2C%20I%20want%20to%20list%20a%20property";

// A real sequence, so it is numbered.
const STEPS = [
  { title: "Fill in the details", body: "Property, price or rent, and up to 5 photos." },
  { title: "We review it", body: "Our team checks the details before anything is published." },
  { title: "It goes live", body: "Buyers, investors and operators can find it on PreleaseHub." },
  { title: "We bring you enquiries", body: "A PreleaseHub agent handles each enquiry and keeps you posted." },
] as const;

const PREPARE = [
  { icon: MapPin, text: "Property name, city, area and type" },
  { icon: FileText, text: "Rooms, built-up area and plot area" },
  { icon: IndianRupee, text: "Selling price, rent, or the lease terms if it's pre-leased" },
  { icon: Camera, text: "Up to 5 photos, the first one becomes the cover" },
] as const;

const WHY = [
  "Present your property to buyers, investors and hotel operators",
  "A dedicated relationship manager for your listing",
  "Site visits and meetings coordinated with interested parties",
  "Submitting a listing is free",
] as const;

function SignInGate() {
  const [tab, setTab] = useState<"login" | "signup" | null>(null);
  return (
    <div className="grid gap-6 lg:grid-cols-[1.25fr_1fr]">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-(--brand-blue-50) text-(--brand-blue-700)">
          <LockKeyhole className="h-5 w-5" />
        </span>
        <h2 className="mt-5 font-display text-[1.75rem] font-semibold leading-tight text-(--navy)">Log in to list your property</h2>
        <p className="mt-2 max-w-md text-[15px] leading-relaxed text-slate-600">
          Listings are tied to your account, so you can track the review, edit the details and see every enquiry from your dashboard.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setTab("login")}
            className="h-11 rounded-lg bg-(--navy) px-6 text-[15px] font-semibold text-white transition hover:bg-(--navy-light) active:translate-y-px"
          >
            Log in
          </button>
          <button
            type="button"
            onClick={() => setTab("signup")}
            className="h-11 rounded-lg border border-slate-300 bg-white px-6 text-[15px] font-semibold text-(--navy) transition hover:bg-slate-50"
          >
            Create a free account
          </button>
        </div>

        <div className="mt-8 border-t border-slate-200 pt-6">
          <p className="text-[14px] font-semibold text-slate-900">Have these ready</p>
          <ul className="mt-3 grid gap-3 sm:grid-cols-2">
            {PREPARE.map(({ icon: Icon, text }) => (
              <li key={text} className="flex gap-2.5 text-[14px] leading-snug text-slate-600">
                <Icon className="mt-0.5 h-4 w-4 shrink-0 text-(--brand-blue-500)" />
                {text}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <aside className="flex flex-col gap-6">
        <section className="rounded-2xl bg-(--navy) p-6 text-white sm:p-8">
          <h2 className="font-display text-[1.4rem] font-semibold">Why owners list with us</h2>
          <ul className="mt-4 space-y-3">
            {WHY.map((w) => (
              <li key={w} className="flex gap-2.5 text-[14px] leading-snug text-white/80">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-(--brand-blue-400)" />
                {w}
              </li>
            ))}
          </ul>
        </section>
        <HelpCard />
      </aside>

      <AuthPopup key={tab ?? "closed"} isOpen={tab !== null} onClose={() => setTab(null)} defaultTab={tab ?? "login"} redirectToDashboard={false} />
    </div>
  );
}

function HelpCard() {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6">
      <p className="text-[15px] font-semibold text-slate-900">Prefer to talk first?</p>
      <p className="mt-1 text-[14px] leading-relaxed text-slate-600">
        Our seller desk is on WhatsApp Monday to Saturday, 10am to 7pm IST.
      </p>
      <a
        href={WHATSAPP}
        target="_blank"
        rel="noreferrer"
        className="mt-4 inline-flex h-10 items-center gap-2 rounded-lg bg-[#1f8a4c] px-4 text-[14px] font-semibold text-white transition hover:bg-[#19733f]"
      >
        <MessageCircle className="h-4 w-4" /> Message the seller desk
      </a>
    </section>
  );
}

export default function PostPropertyPage() {
  const token = useSelector(selectCurrentToken);
  // The token is restored from storage on the client, possibly before hydration; render the server's
  // (signed-out) markup first so the two match, then switch.
  const hydrated = useSyncExternalStore(() => () => {}, () => true, () => false);
  const loggedIn = hydrated && Boolean(token);

  return (
    <main id="main" className="min-h-screen bg-(--brand-blue-50)">
      <div className="mx-auto w-full max-w-[1300px] px-5 pb-16 pt-10 lg:px-10">
        <header className="max-w-2xl">
          <h1 className="font-display text-[2.2rem] font-semibold leading-[1.08] text-(--navy) sm:text-[2.8rem]">
            List your hotel or resort
          </h1>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-600">
            Sell it, lease it to an operator, or sell it with the tenant in place. Submitting a listing is free. A submitted listing is reviewed by our team; it is not automatically a legally or financially verified asset.
          </p>
        </header>

        <ol className="mt-8 grid gap-px overflow-hidden rounded-2xl border border-slate-200 bg-slate-200 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <li key={s.title} className="flex gap-3 bg-white p-5">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-(--navy) text-[13px] font-semibold tabular-nums text-white">
                {i + 1}
              </span>
              <div>
                <p className="text-[15px] font-semibold text-slate-900">{s.title}</p>
                <p className="mt-0.5 text-[13px] leading-snug text-slate-500">{s.body}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-8">
          {loggedIn ? (
            <>
              <PropertyListingForm submitLabel="Submit for review" />
              <p className="mt-6 text-[14px] text-slate-600">
                Stuck on something?{" "}
                <a href={WHATSAPP} target="_blank" rel="noreferrer" className="font-semibold text-(--brand-blue-700) hover:underline">
                  Message our seller desk on WhatsApp
                </a>
                .
              </p>
            </>
          ) : (
            <SignInGate />
          )}
        </div>
      </div>
    </main>
  );
}
