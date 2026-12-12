"use client";

import { useState } from "react";
import { Check, Mail, MessageCircle, Plus } from "lucide-react";

interface FAQItem {
  question: string;
  answer: string;
}

const TRUST_FEATURES = [
  "Every listing is reviewed by our team before it goes live",
  "Hotels, resorts and hospitality property only",
  "Rent and lock-in shown on pre-leased listings",
  "A PreleaseHub agent follows up every enquiry",
];

const FAQS: FAQItem[] = [
  {
    question: "What is a pre-leased hospitality asset?",
    answer:
      "A pre-leased hospitality asset is a hotel, resort or hospitality property that already has a lease agreement with an operator when it is sold to an investor. The rent is contracted under that lease, but it is not guaranteed income: buyers should review the lease terms, the operator and the termination rights before committing.",
  },
  {
    question: "Who can use PreleaseHub?",
    answer:
      "PreleaseHub is built for property owners and sellers, real estate investors and buyers, hotel operators and lessees, and hospitality advisors. Whether you are listing a property, looking to invest, or seeking a lease opportunity, this platform is designed for you.",
  },
  {
    question: "What property types can be listed?",
    answer:
      "We list hotels, boutique stays, resorts, serviced apartments and other hospitality-focused properties across India. Our team reviews each listing before it is published; that review is not legal or financial due diligence.",
  },
  {
    question: "Does PreleaseHub help with investor leads?",
    answer:
      "Yes. When a buyer or operator shows interest, a relationship manager qualifies the enquiry, coordinates with the owner and arranges introductions and site visits.",
  },
  {
    question: "How soon will you reply?",
    answer:
      "We typically respond within 24 hours, and usually much faster during business hours (Monday to Saturday, 10am to 7pm IST).",
  },
  {
    question: "What should I include in my message?",
    answer:
      "For the fastest and most useful response, include your preferred location, budget range, investment or leasing timeline, and whether your intent is listing, leasing, or investing.",
  },
];

const WHATSAPP = "https://wa.me/917566663242?text=Hi%20PreleaseHub";
const EMAIL = "connect@preleasehub.com";

interface ContactFAQProps {
  title?: string;
  intro?: string;
  points?: readonly string[];
  faqs?: readonly FAQItem[];
}

export default function ContactFAQ({
  title = "Questions people ask",
  intro = "The short answers. If yours isn't here, ask us directly.",
  points = TRUST_FEATURES,
  faqs = FAQS,
}: ContactFAQProps = {}) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
      <div className="lg:sticky lg:top-28 lg:self-start">
        <h2 className="font-display text-[2rem] font-semibold leading-tight text-(--navy) sm:text-[2.4rem]">
          {title}
        </h2>
        <p className="mt-3 max-w-md text-[15px] leading-relaxed text-slate-600">
          {intro}
        </p>

        <ul className="mt-8 space-y-3 border-t border-(--brand-blue-200) pt-6">
          {points.map((feat) => (
            <li key={feat} className="flex items-start gap-3 text-[15px] text-slate-700">
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-(--brand-blue-100) text-(--brand-blue-700)">
                <Check className="h-3 w-3" strokeWidth={3} />
              </span>
              {feat}
            </li>
          ))}
        </ul>

        <div className="mt-8 rounded-2xl bg-(--navy) p-5 text-white">
          <p className="text-[15px] font-semibold">Still have a question?</p>
          <p className="mt-1 text-[14px] text-white/70">We reply within 24 hours, Monday to Saturday.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <a href={WHATSAPP} target="_blank" rel="noreferrer"
              className="inline-flex h-9 items-center gap-2 rounded-lg bg-white px-3.5 text-[14px] font-semibold text-(--navy) transition hover:bg-(--brand-blue-50)">
              <MessageCircle className="h-4 w-4" /> WhatsApp
            </a>
            <a href={`mailto:${EMAIL}`}
              className="inline-flex h-9 items-center gap-2 rounded-lg border border-white/25 px-3.5 text-[14px] font-semibold text-white transition hover:bg-white/10">
              <Mail className="h-4 w-4" /> {EMAIL}
            </a>
          </div>
        </div>
      </div>

      <div className="border-t border-(--brand-blue-200)">
        {faqs.map((faq, i) => {
          const isOpen = openIndex === i;
          const id = `faq-${i}`;
          return (
            <div key={faq.question} className="border-b border-(--brand-blue-200)">
              <h3>
                <button
                  type="button"
                  id={`${id}-q`}
                  aria-expanded={isOpen}
                  aria-controls={`${id}-a`}
                  onClick={() => setOpenIndex(isOpen ? null : i)}
                  className="group flex w-full items-start justify-between gap-6 py-5 text-left focus-visible:outline-none"
                >
                  <span className={`text-[17px] font-semibold leading-snug transition-colors group-hover:text-(--brand-blue-700) group-focus-visible:underline ${isOpen ? "text-(--brand-blue-700)" : "text-(--navy)"}`}>
                    {faq.question}
                  </span>
                  <span
                    aria-hidden
                    className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition-all duration-300 ${
                      isOpen ? "rotate-45 border-(--brand-blue-700) bg-(--brand-blue-700) text-white" : "border-(--brand-blue-200) text-(--navy) group-hover:border-(--brand-blue-500)"
                    }`}
                  >
                    <Plus className="h-4 w-4" />
                  </span>
                </button>
              </h3>
              <div
                id={`${id}-a`}
                role="region"
                aria-labelledby={`${id}-q`}
                className={`grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
              >
                <div className="overflow-hidden">
                  <p className="max-w-[62ch] pb-6 pr-12 text-[15px] leading-relaxed text-slate-600">{faq.answer}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
