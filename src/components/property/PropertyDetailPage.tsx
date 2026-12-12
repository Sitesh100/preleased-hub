"use client";

import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { track } from "@/src/lib/analytics";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  BedDouble,
  Building2,
  CalendarDays,
  CircleDollarSign,
  Lock,
  MapPin,
  Sparkles,
  Maximize2,
  ShieldCheck,
  MessageCircle,
  Send,
  ChevronLeft,
  ChevronRight,
  X,
  Images,
} from "lucide-react";
import PropertyCard from "@/src/components/listings/PropertyCard";
import { listedDate } from "@/src/lib/date";
import {
  COMMERCIAL, FINANCIAL, OPERATING, PHYSICAL, PRICE_FIELDS, SOURCE_LABEL, formatField, visible, type FieldDef,
} from "@/src/lib/propertyFields";
import AuthPopup from "@/src/components/auth/AuthPopup";
import ShortlistButton from "@/src/components/property/ShortlistButton";
import { formatDay, levelLabel, VERIFICATION_DISCLAIMER, VERIFICATION_LEVELS } from "@/src/lib/verification";
import EnquiryModal from "@/src/components/property/EnquiryModal";
import { formatCurrency, formatLocation, Property, PropertyDocument } from "@/src/types/property";

interface PropertyDetailPageProps {
  property: Property;
  backHref: string;
  backLabel: string;
  related?: Property[];
}

function DetailMetric({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon: ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50/80 px-5 py-4 shadow-sm">
      <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-white text-blue-700 shadow-sm">
        {icon}
      </div>
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
        {label}
      </p>
      <p className="mt-2 text-xl font-bold text-slate-900">{value}</p>
    </div>
  );
}


function ImageLightbox({
  images,
  title,
  startIndex,
  onClose,
}: {
  images: PropertyDocument[];
  title: string;
  startIndex: number;
  onClose: () => void;
}) {
  const [current, setCurrent] = useState(startIndex);

  const prev = () => setCurrent((i) => (i - 1 + images.length) % images.length);
  const next = () => setCurrent((i) => (i + 1) % images.length);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowLeft") prev();
    if (e.key === "ArrowRight") next();
    if (e.key === "Escape") onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      onKeyDown={handleKeyDown}
      tabIndex={-1}
      // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
    >
      {/* backdrop */}
      <div
        className="absolute inset-0 bg-slate-950/80 backdrop-blur-md"
        onClick={onClose}
      />

      {/* modal */}
      <div className="relative z-10 mx-4 flex w-full max-w-4xl flex-col gap-4">
        {/* close */}
        <button
          onClick={onClose}
          className="absolute -top-12 right-0 flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition hover:bg-white/20"
          aria-label="Close"
        >
          <X size={18} />
        </button>

        {/* main image */}
        <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl border border-white/10 bg-slate-900">
          <img
            src={images[current].document_file}
            alt={`${title} – photo ${current + 1}`}
            className="h-full w-full object-cover"
          />

          {/* left arrow */}
          <button
            onClick={(e) => { e.stopPropagation(); prev(); }}
            className="absolute left-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/40 text-white backdrop-blur-sm transition hover:bg-black/60"
            aria-label="Previous image"
          >
            <ChevronLeft size={22} />
          </button>

          {/* right arrow */}
          <button
            onClick={(e) => { e.stopPropagation(); next(); }}
            className="absolute right-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/40 text-white backdrop-blur-sm transition hover:bg-black/60"
            aria-label="Next image"
          >
            <ChevronRight size={22} />
          </button>

          {/* counter */}
          <div className="absolute bottom-3 right-3 rounded-full border border-white/15 bg-black/40 px-3 py-1 text-xs font-semibold text-white/80 backdrop-blur-sm tabular-nums">
            {current + 1} / {images.length}
          </div>
        </div>

        {/* thumbnail strip */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {images.map((img, i) => (
            <button
              key={img.id}
              onClick={() => setCurrent(i)}
              className={[
                "relative h-16 w-24 shrink-0 overflow-hidden rounded-lg border-2 transition",
                i === current
                  ? "border-white/80 opacity-100"
                  : "border-white/20 opacity-50 hover:opacity-80",
              ].join(" ")}
            >
              <img
                src={img.document_file}
                alt={`${title} – thumbnail ${i + 1}`}
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

const NOT_PROVIDED = "Not provided — request from owner";

// One block of label / value rows. Rows without a value are left out unless `showMissing`.
function FactBlock({
  title,
  rows,
  showMissing = false,
  note,
}: {
  title: string;
  rows: { label: string; value: string | null; source?: string }[];
  showMissing?: boolean;
  note?: ReactNode;
}) {
  const shown = showMissing ? rows : rows.filter((r) => r.value);
  if (!shown.length) return null;
  return (
    <div className="mt-8">
      <h2 className="text-sm font-semibold uppercase tracking-[0.12em] text-slate-500">{title}</h2>
      <dl className="mt-3 divide-y divide-slate-100 rounded-2xl border border-slate-200">
        {shown.map((r) => (
          <div key={r.label} className="flex flex-col gap-1 px-4 py-3 text-sm sm:flex-row sm:items-start sm:justify-between sm:gap-4">
            <dt className="text-slate-500">{r.label}</dt>
            <dd className="text-left sm:text-right">
              <span className={r.value ? "font-semibold text-slate-900" : "text-slate-400"}>{r.value ?? NOT_PROVIDED}</span>
              {r.value && r.source && (
                <span className="ml-2 inline-block rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">{r.source}</span>
              )}
            </dd>
          </div>
        ))}
      </dl>
      {note && <p className="mt-2 text-xs leading-relaxed text-slate-500">{note}</p>}
    </div>
  );
}

export default function PropertyDetailPage({
  property,
  backHref,
  backLabel,
  related = [],
}: PropertyDetailPageProps) {
  const router = useRouter();
  const [lightboxOpen, setLightboxOpen] = useState(false);

  useEffect(() => {
    track("property_view", { property_code: property.propertyCode || property.id, property_type: property.propertyType, city: property.city });
  }, [property.id, property.propertyCode, property.propertyType, property.city]);
  const [enquiryOpen, setEnquiryOpen] = useState(false);
  // Read on the client only (server snapshot = false) so server HTML and hydration match.
  const storedLogin = useSyncExternalStore(
    (cb) => { window.addEventListener("storage", cb); return () => window.removeEventListener("storage", cb); },
    () => localStorage.getItem("preleasehub:isLoggedIn") === "true",
    () => false,
  );
  const [justLoggedIn, setJustLoggedIn] = useState(false);
  const loginDone = useRef(false);
  const isLoggedIn = storedLogin || justLoggedIn;

  // A card's "Show Interest" lands here with ?interest=1: the form opens once the visitor is signed in.
  const askedForInterest = useSyncExternalStore(
    () => () => {},
    () => new URLSearchParams(window.location.search).get("interest") === "1",
    () => false,
  );
  const [interestClosed, setInterestClosed] = useState(false);
  const showEnquiry = enquiryOpen || (isLoggedIn && askedForInterest && !interestClosed);

  const api = property.api ?? {};
  const checks = api.verifications ?? [];
  const outstanding = VERIFICATION_LEVELS.filter((v) => !checks.some((c) => c.level === v.level));
  const sources = api.field_sources ?? {};
  const confidential = property.isConfidential;
  const location = formatLocation(property);
  const lt = property.listingType;
  const type = property.typeId || null;
  const keys = property.keyRange ?? (property.rooms ? `${property.rooms} keys` : null);
  const money = (n?: number) => (n && n > 0 ? formatCurrency(n, property.currency) : null);
  const headlinePrice = property.priceOnRequest
    ? { label: "Price", value: "Price on request" }
    : lt === 2
      ? { label: "Monthly rent", value: money(property.expectedMonthlyRent) ?? "Not provided" }
      : { label: "Asking price", value: money(property.propertyPrice) ?? "Not provided" };

  const rows = (defs: FieldDef[], withSource = false) =>
    visible(defs, type, lt).map((d) => ({
      label: d.label,
      value: formatField(d, api[d.key]),
      source: withSource && sources[d.key] ? SOURCE_LABEL[sources[d.key]] : undefined,
    }));
  const area = [
    ...(property.areaInSqFt ? [{ label: "Built-up area", value: `${property.areaInSqFt.toLocaleString("en-IN")} sq ft` }] : []),
    ...(property.totalPlotArea ? [{ label: "Total plot area", value: `${property.totalPlotArea.toLocaleString("en-IN")} sq ft` }] : []),
  ];
  const grossYield = lt === 3 && !property.priceOnRequest
    ? [{ label: "Gross yield", value: property.roi > 0 ? `${property.roi.toFixed(2)}%` : null, source: property.roi > 0 ? SOURCE_LABEL.platform_calculated : undefined }]
    : [];

  return (
    <main className="mx-auto max-w-[1240px] px-4 py-6 pb-12 sm:px-6 sm:py-8 sm:pb-16">
      {/* Content is always rendered (crawlable); logged-out visitors get the login popup over it. */}
      {!isLoggedIn && (
        <AuthPopup
          isOpen
          // The popup closes itself after a successful login too: only leave the page if the visitor dismissed it.
          onClose={() => { if (!loginDone.current) router.push(backHref); }}
          defaultTab="login"
          onLoginSuccess={() => { loginDone.current = true; setJustLoggedIn(true); }}
          redirectToDashboard={false}
          reason="Log in or register to see full property details and show interest. Your name and mobile number let a relationship manager contact you; they are not shared with the owner without your agreement."
        />
      )}
      <Link
        href={backHref}
        className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:border-slate-400 hover:text-slate-900"
      >
        <ArrowLeft size={16} />
        Back to {backLabel}
      </Link>

      <section className="mt-6 overflow-hidden rounded-[24px] border border-slate-200 bg-white shadow-[0_25px_80px_-45px_rgba(15,23,42,0.4)] sm:rounded-[32px]">
        <div className="relative min-h-[320px] overflow-hidden bg-slate-100 sm:min-h-[420px]">
          {confidential ? (
            <div className="absolute inset-0 bg-gradient-to-br from-[#0b1f3a] via-[#173a66] to-[#28538d]">
              <Lock className="absolute right-8 top-8 h-16 w-16 text-white/15 sm:h-24 sm:w-24" aria-hidden />
            </div>
          ) : property.imageUrl ? (
            <Image
              src={property.imageUrl}
              alt={property.title}
              fill
              priority
              sizes="(max-width: 1280px) 100vw, 1240px"
              className="object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-slate-200 text-sm font-medium text-slate-500">
              No image available
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-900/20 to-transparent" />

          <div className="absolute inset-x-0 bottom-0 p-4 sm:p-8">
            <div className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-xs font-bold uppercase tracking-[0.18em] text-slate-800 backdrop-blur">
              {confidential && <Lock size={12} />}
              {confidential ? "Confidential listing" : property.statusLabel === "approved" ? "Reviewed listing" : "Listing"}
            </div>
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-sky-200">
                {property.propertyType} · {lt === 2 ? "For lease" : lt === 3 ? "Pre-leased sale" : "For sale"}
              </p>
              <h1 className="mt-2 text-2xl font-bold text-white sm:text-5xl">{property.title}</h1>
              <p className="mt-3 flex items-start gap-2 text-sm text-slate-200 sm:text-lg">
                <MapPin size={18} />
                {confidential ? property.city : location}
              </p>
            </div>
          </div>

          {!confidential && property.documents && property.documents.length > 1 && (
            <button
              onClick={() => setLightboxOpen(true)}
              className="absolute bottom-4 right-4 z-10 inline-flex items-center gap-2 rounded-full border border-white/30 bg-black/30 px-4 py-2 text-sm font-medium text-white backdrop-blur-sm transition hover:bg-black/50 sm:bottom-6 sm:right-6"
            >
              <Images size={15} />
              See more images
              <span className="rounded-full bg-white/20 px-1.5 py-0.5 text-xs font-semibold tabular-nums">
                {property.documents.length}
              </span>
            </button>
          )}
        </div>

        {lightboxOpen && property.documents && property.documents.length > 0 && (
          <ImageLightbox
            images={property.documents}
            title={property.title}
            startIndex={0}
            onClose={() => setLightboxOpen(false)}
          />
        )}

        {/* ── Summary ── */}
        <div className="grid gap-4 border-b border-slate-200 bg-white p-4 sm:grid-cols-2 sm:p-6 xl:grid-cols-4">
          <DetailMetric label="Property type" value={property.propertyType} icon={<Building2 size={18} />} />
          <DetailMetric label="Keys" value={keys ?? "Not provided"} icon={<BedDouble size={18} />} />
          {!confidential && property.areaInSqFt > 0 && (
            <DetailMetric label="Built-up area" value={`${property.areaInSqFt.toLocaleString("en-IN")} sq ft`} icon={<Maximize2 size={18} />} />
          )}
          <DetailMetric label={headlinePrice.label} value={headlinePrice.value} icon={<CircleDollarSign size={18} />} />
          {grossYield.length > 0 && (
            <DetailMetric label="Gross yield" value={grossYield[0].value ?? "Not provided"} icon={<Sparkles size={18} />} />
          )}
          <DetailMetric label="Last updated" value={listedDate(property.updatedAt ?? property.createdAt)} icon={<CalendarDays size={18} />} />
        </div>

        <div className="grid gap-6 p-4 sm:p-6 lg:grid-cols-[1.45fr_0.85fr]">
          <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="text-md font-semibold uppercase tracking-[0.2em] text-blue-700">Overview</h2>
            <p className="mt-4 whitespace-pre-line text-sm leading-7 text-slate-600 sm:text-base sm:leading-8">
              {property.description || (confidential ? "A summary has not been shared yet. Show interest and our team will brief you." : "The owner has not added a description yet.")}
            </p>

            {confidential ? (
              /* ── Confidential teaser (guide §8.3) ── */
              <div className="mt-8 rounded-2xl border border-[#28538d]/20 bg-[#f4f8fd] p-5">
                <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900"><Lock size={16} /> Details shared after qualification</h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  The owner has asked to keep the property name, exact location, photos, financials and their own identity
                  private. Click Show Interest: a relationship manager will understand your requirement and, with the
                  owner&apos;s approval, share the full details, usually after a non-disclosure agreement.
                </p>
                <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                  {[
                    ["Category", property.propertyType],
                    ["Broad location", property.city],
                    ["Key range", keys ?? "On request"],
                    ["Transaction", lt === 2 ? "Lease" : lt === 3 ? "Pre-leased sale" : "Sale"],
                  ].map(([k, v]) => (
                    <div key={k} className="rounded-xl bg-white px-4 py-3">
                      <dt className="text-xs text-slate-500">{k}</dt>
                      <dd className="mt-0.5 font-semibold text-slate-900">{v}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ) : (
              <>
                <FactBlock
                  title="Location & size"
                  rows={[
                    { label: "City", value: property.city || null },
                    { label: "State", value: (api.state as string) || null },
                    { label: "Area / locality", value: (api.location as string) || null },
                    { label: "Rooms / keys", value: property.rooms ? String(property.rooms) : null },
                    ...area,
                  ]}
                />
                <FactBlock title="Physical details" rows={rows(PHYSICAL)} />
                <FactBlock title="Operating information" rows={rows(OPERATING)} />
                <FactBlock
                  title="Commercial terms"
                  showMissing
                  rows={[...rows(PRICE_FIELDS, true), ...rows(COMMERCIAL)].map((r) =>
                    property.priceOnRequest && PRICE_FIELDS.some((d) => d.label === r.label && d.kind === "money")
                      ? { label: r.label, value: "Price on request" }
                      : r,
                  )}
                />
                <FactBlock
                  title="Financial information"
                  showMissing
                  rows={[...rows(FINANCIAL, true), ...grossYield]}
                  note={
                    <>
                      Each figure shows its source. &ldquo;Owner supplied&rdquo; means PreleaseHub has not yet checked it against
                      documents. Gross yield is calculated from the asking price and annual rent; it is not net return or a
                      promise of return.
                    </>
                  }
                />
                {property.documents && property.documents.length > 0 && (
                  <div className="mt-8">
                    <h2 className="text-sm font-semibold uppercase tracking-[0.12em] text-slate-500">Photos</h2>
                    <div className="mt-3 flex flex-wrap gap-3">
                      {property.documents.map((doc: PropertyDocument, i: number) => (
                        <button
                          key={doc.id}
                          type="button"
                          onClick={() => setLightboxOpen(true)}
                          className="block h-24 w-32 overflow-hidden rounded-md border border-slate-200 bg-white"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={doc.document_file} alt={`${property.title} – photo ${i + 1}`} loading="lazy" className="h-full w-full object-cover" />
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </section>

          <aside className="space-y-6">
            {/* Verification panel (guide §6.6): recorded checks with dates, the rest listed as not recorded. */}
            <section className="rounded-3xl border border-slate-200 bg-slate-50 p-5 shadow-sm sm:p-6">
              <h2 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-blue-700">
                <ShieldCheck size={15} /> Verification
              </h2>
              <ul className="mt-4 space-y-3 text-sm">
                <li className="flex items-start gap-2.5">
                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-emerald-500" />
                  <span><b className="text-slate-900">Listing reviewed</b><br /><span className="text-slate-500">Our team checked the information supplied before publishing.</span></span>
                </li>
                {checks.map((c) => (
                  <li key={c.level} className="flex items-start gap-2.5">
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-emerald-500" />
                    <span>
                      <b className="text-slate-900">{levelLabel(c.level)}</b> <span className="text-slate-500">· {formatDay(c.completed_on)}</span>
                      {c.scope && <><br /><span className="text-slate-600">{c.scope}</span></>}
                      {c.professional && <><br /><span className="text-slate-500">By {c.professional}</span></>}
                    </span>
                  </li>
                ))}
              </ul>
              {outstanding.length > 0 && (
                <p className="mt-4 text-xs leading-relaxed text-slate-500">
                  <b className="font-semibold text-slate-600">Not recorded yet:</b> {outstanding.map((v) => v.label).join(", ")}. Ask your
                  relationship manager about any check that matters to you.
                </p>
              )}
              <p className="mt-3 text-xs leading-relaxed text-slate-500">
                {VERIFICATION_DISCLAIMER}{" "}
                <Link href="/verification-method" className="underline hover:text-slate-700">How we verify</Link>
              </p>
            </section>

            <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-700">Interested in this property?</h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-500">
                Share your requirement. A PreleaseHub relationship manager contacts you, coordinates with the owner and
                arranges a meeting or site visit.
              </p>

              <div className="mt-5 flex flex-col gap-3">
                {/* WhatsApp: the enquiry is captured first, then the chat continues with the reference */}
                <button
                  type="button"
                  onClick={() => setEnquiryOpen(true)}
                  className="flex items-center justify-center gap-2.5 rounded-2xl bg-[#25D366] px-5 py-3.5 text-sm font-bold text-white shadow-sm transition-all hover:bg-[#1ebe5d] hover:shadow-md active:scale-[0.98]"
                >
                  <MessageCircle size={18} />
                  Chat on WhatsApp
                </button>
                <button
                  type="button"
                  onClick={() => setEnquiryOpen(true)}
                  className="flex items-center justify-center gap-2.5 rounded-2xl border border-blue-600 bg-blue-600 px-5 py-3.5 text-sm font-bold text-white shadow-sm transition-all hover:border-blue-700 hover:bg-blue-700 hover:shadow-md active:scale-[0.98]"
                >
                  <Send size={17} />
                  Show Interest
                </button>
                <ShortlistButton propertyId={property.id} enabled={isLoggedIn} />
              </div>
              <p className="mt-4 text-xs leading-relaxed text-slate-500">
                Listing details are supplied by the owner and reviewed by PreleaseHub before publishing. This is not a
                guarantee of title, compliance, financial performance, future rent or returns. Complete independent legal,
                financial and technical due diligence before committing.
              </p>
            </section>
          </aside>
        </div>
      </section>

      {related.length > 0 && (
        <section className="mt-10">
          <h2 className="text-xl font-bold text-slate-900">Similar properties</h2>
          <div className="mt-4 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((r) => (
              <PropertyCard
                key={r.id}
                property={r}
                onViewDetails={(x) => router.push(`/property/${x.slug}`)}
                onShowInterest={(x) => router.push(`/property/${x.slug}?interest=1`)}
              />
            ))}
          </div>
        </section>
      )}

      {showEnquiry && <EnquiryModal property={property} onClose={() => { setEnquiryOpen(false); setInterestClosed(true); }} />}
    </main>
  );
}
