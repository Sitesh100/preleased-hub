"use client";

import { INDIAN_STATES } from "@/src/lib/indianStates";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, ImagePlus, Lock, X } from "lucide-react";
import PropertyCard from "@/src/components/listings/PropertyCard";
import type { Property } from "@/src/types/property";
import AuthPopup from "@/src/components/auth/AuthPopup";
import {
  useCreatePropertyMutation,
  useUpdatePropertyMutation,
  type ICreatePropertyRequest,
  type IUpdatePropertyRequest,
} from "@/src/redux/features/property/propertyApi";
import { track } from "@/src/lib/analytics";
import {
  COMMERCIAL, FINANCIAL, LISTER_ROLES, OPERATING, PHYSICAL, PRICE_FIELDS, PROPERTY_TYPE_OPTIONS,
  completeness, isLand, typeLabel, visible, type FieldDef,
} from "@/src/lib/propertyFields";

const MAX_PHOTOS = 5;

// The API record being edited (any listing field) plus its saved photos.
export type PropertyFormInitialValues = Record<string, unknown> & {
  id?: string;
  photos?: { id: string; url: string }[];
};

// State is read from initialValues once: give the form a `key` (e.g. the listing id) to load another listing.
interface PropertyListingFormProps {
  submitLabel?: string;
  className?: string;
  initialValues?: PropertyFormInitialValues | null;
  onSuccess?: () => void;
  onCancel?: () => void;
}

const LISTING_TYPES = [
  { value: "1", label: "Sell", desc: "One-time sale of the property" },
  { value: "2", label: "Lease", desc: "Rent it out to an operator" },
  { value: "3", label: "Pre-leased sale", desc: "Sell it with an operator / tenant in place" },
] as const;

const STEPS = ["Objective", "Basics", "Physical", "Operating", "Commercial", "Financial", "Documents", "Photos", "Your details"];

const BASIC_KEYS = [
  "property_name", "property_type", "city", "state", "location", "rooms", "built_up_area", "total_plot_area", "property_description",
];
const OWNER_KEYS = ["owner_company_name", "phone_number", "email_address", "lister_role"];
const TEASER_KEYS = ["public_location_text", "key_range_text", "public_summary"];
const ALL_KEYS = [
  ...BASIC_KEYS, "listing_type", "is_confidential", "price_on_request", ...TEASER_KEYS, ...OWNER_KEYS,
  ...[...PHYSICAL, ...OPERATING, ...COMMERCIAL, ...FINANCIAL, ...PRICE_FIELDS].map((d) => d.key),
];

// API values -> form strings. Yes/no comes back as true/false; the form and the API use "1"/"0".
function toFormValues(init: PropertyFormInitialValues | null | undefined): Record<string, string> {
  const out: Record<string, string> = {};
  for (const k of ALL_KEYS) {
    const v = init?.[k];
    out[k] = v == null ? "" : v === true ? "1" : v === false ? "0" : String(v);
  }
  out.listing_type ||= "1";
  out.is_confidential ||= "0";
  out.price_on_request ||= "0";
  return out;
}

const inputClass =
  "h-11 w-full rounded-lg border border-slate-300 bg-white px-3.5 text-[15px] text-slate-900 outline-none transition placeholder:text-slate-400 hover:border-slate-400 focus:border-[#28538d] focus:ring-4 focus:ring-[#28538d]/12";

// ─── Layout helpers ───────────────────────────────────────────────────────────
function Section({ title, hint, children }: { title: string; hint: string; children: React.ReactNode }) {
  return (
    <section className="px-5 py-7 sm:px-8">
      <h2 className="text-[19px] font-semibold tracking-tight text-slate-900">{title}</h2>
      <p className="mb-6 mt-1 max-w-2xl text-[13.5px] leading-relaxed text-slate-500">{hint}</p>
      {children}
    </section>
  );
}

function Field({ label, hint, className = "", children }: { label: string; hint?: string; className?: string; children: React.ReactNode }) {
  return (
    <label className={`flex flex-col gap-1.5 ${className}`}>
      <span className="text-[13px] font-medium text-slate-700">
        {label}
        {hint && <span className="ml-1 font-normal text-slate-400">{hint}</span>}
      </span>
      {children}
    </label>
  );
}

function Money({ name, value, onChange, placeholder }: { name?: string; value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <div className="relative">
      <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-[15px] text-slate-400">₹</span>
      <input name={name} className={`${inputClass} pl-8 tabular-nums`} inputMode="decimal" placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

function Toggle({ checked, onChange, title, children }: { checked: boolean; onChange: (v: boolean) => void; title: string; children: React.ReactNode }) {
  return (
    <label className={`flex cursor-pointer items-start gap-3 rounded-lg border px-4 py-3.5 transition-colors ${checked ? "border-[#28538d] bg-[#f4f8fd]" : "border-slate-300 hover:border-slate-400"}`}>
      <input type="checkbox" className="mt-0.5 h-4 w-4 accent-[#28538d]" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span>
        <span className="block text-[14px] font-semibold text-slate-900">{title}</span>
        <span className="mt-0.5 block text-[13px] leading-relaxed text-slate-500">{children}</span>
      </span>
    </label>
  );
}

// One input for any field definition.
function DefInput({ def, value, onChange }: { def: FieldDef; value: string; onChange: (v: string) => void }) {
  if (def.kind === "yesno" || def.kind === "select") {
    const options = def.kind === "yesno" ? [{ value: "1", label: "Yes" }, { value: "0", label: "No" }] : def.options ?? [];
    return (
      <select name={def.key} className={inputClass} value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">{def.kind === "yesno" ? "Not stated" : "Choose…"}</option>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    );
  }
  if (def.kind === "longtext")
    return <textarea name={def.key} className={`${inputClass} h-auto min-h-20 resize-y py-2.5`} placeholder={def.placeholder} value={value} onChange={(e) => onChange(e.target.value)} />;
  if (def.kind === "money") return <Money name={def.key} placeholder={def.placeholder} value={value} onChange={onChange} />;
  const numeric = def.kind !== "text";
  return (
    <div className="relative">
      <input
        name={def.key}
        className={`${inputClass} ${numeric ? "tabular-nums" : ""} ${def.kind === "pct" || def.unit ? "pr-16" : ""}`}
        inputMode={numeric ? "decimal" : undefined}
        placeholder={def.placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      {(def.kind === "pct" || def.unit) && (
        <span className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center text-[13px] text-slate-400">{def.kind === "pct" ? "%" : def.unit}</span>
      )}
    </div>
  );
}

function DefGrid({ defs, values, set }: { defs: FieldDef[]; values: Record<string, string>; set: (k: string, v: string) => void }) {
  return (
    <div className="grid gap-x-5 gap-y-5 @lg:grid-cols-2">
      {defs.map((d) => (
        <Field key={d.key} label={d.label} hint={d.hint} className={d.kind === "longtext" ? "@lg:col-span-2" : ""}>
          <DefInput def={d} value={values[d.key] ?? ""} onChange={(v) => set(d.key, v)} />
        </Field>
      ))}
    </div>
  );
}

const toNum = (v: string) => Number(String(v).replace(/[^\d.]/g, "")) || 0;

// ─── Main form ────────────────────────────────────────────────────────────────
export default function PropertyListingForm({
  submitLabel = "Submit Listing",
  className,
  initialValues = null,
  onSuccess,
  onCancel,
}: PropertyListingFormProps) {
  const [createProperty, { isLoading: isCreating }] = useCreatePropertyMutation();
  const [updateProperty, { isLoading: isUpdating }] = useUpdatePropertyMutation();

  const [values, setValues] = useState<Record<string, string>>(() => toFormValues(initialValues));
  const [declared, setDeclared] = useState({ authority: false, contact: false, terms: false });
  const [step, setStep] = useState(0);
  const cardRef = useRef<HTMLDivElement>(null);
  const stepsRef = useRef<HTMLOListElement>(null);
  // Keep the current step's chip in view in the one-line (scrollable) step row.
  useEffect(() => {
    const row = stepsRef.current;
    const chip = row?.querySelector<HTMLElement>('[aria-current="step"]');
    if (row && chip) row.scrollTo({ left: chip.offsetLeft - row.clientWidth / 2 + chip.offsetWidth / 2, behavior: "smooth" });
  }, [step]);
  // Change step and bring the form's top into view (a long step leaves the page scrolled down).
  const goTo = (i: number) => {
    setError(null);
    setStep(i);
    const top = cardRef.current?.getBoundingClientRect().top ?? 0;
    if (top < 0) cardRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [removedPhotoIds, setRemovedPhotoIds] = useState<string[]>([]);
  const [previewUrls, setPreviewUrls] = useState<{ file: File; url: string }[]>([]);

  const [authOpen, setAuthOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const isEditMode = Boolean(initialValues?.id);
  const isLoading = isCreating || isUpdating;

  const set = (k: string, v: string) => setValues((prev) => ({ ...prev, [k]: v }));
  const type = Number(values.property_type) || null;
  const listingType = Number(values.listing_type) || 1;
  const land = isLand(type);
  const confidential = values.is_confidential === "1";

  // The API stores at most MAX_PHOTOS per listing, counting photos already saved.
  const keptPhotos = (initialValues?.photos ?? []).filter((ph) => !removedPhotoIds.includes(ph.id));
  const savedPhotos = keptPhotos.length;
  const photoCount = savedPhotos + uploadedFiles.length;
  const photoRoom = Math.max(MAX_PHOTOS - photoCount, 0);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    if (!e.target.files) return;
    const picked = Array.from(e.target.files);
    e.target.value = ""; // let the same file be picked again after removing it
    const images = picked.filter((f) => f.type.startsWith("image/"));
    const newFiles = images.slice(0, photoRoom);
    if (images.length < picked.length) setError("Only photos (JPG, PNG or WebP) can be uploaded.");
    else if (newFiles.length < images.length)
      setError(`A listing can have at most ${MAX_PHOTOS} photos${savedPhotos ? ` (${savedPhotos} already saved)` : ""}. Extra photos were not added.`);
    else setError(null);
    if (!newFiles.length) return;
    setUploadedFiles((prev) => [...prev, ...newFiles]);
    setPreviewUrls((prev) => [...prev, ...newFiles.map((file) => ({ file, url: URL.createObjectURL(file) }))]);
  }

  function removeFile(file: File) {
    setUploadedFiles((prev) => prev.filter((f) => f !== file));
    setPreviewUrls((prev) => {
      const entry = prev.find((p) => p.file === file);
      if (entry) URL.revokeObjectURL(entry.url);
      return prev.filter((p) => p.file !== file);
    });
  }

  // First problem on a step, or null. The API checks everything again.
  function problem(i: number): string | null {
    const v = values;
    if (i === 1) {
      if (!v.property_name.trim() || !v.city.trim() || !v.location.trim()) return "Add the property name, city and location.";
      if (!type) return "Choose a property type.";
      if (land && !v.total_plot_area) return "Add the total plot area.";
      if (!land && (!v.rooms || !v.built_up_area)) return "Add the number of rooms and the built-up area.";
      if (!v.property_description.trim()) return "Add a short description.";
    }
    if (i === 7 && !isEditMode && photoCount === 0) return "Add at least one photo.";
    if (i === 8) {
      if (!v.owner_company_name.trim() || !v.phone_number.trim() || !v.email_address.trim()) return "Add your name or company, phone and email.";
      if (!v.lister_role) return "Tell us how you are connected to the property.";
      if (!isEditMode && !(declared.authority && declared.contact && declared.terms)) return "Please confirm all three declarations.";
    }
    return null;
  }

  function next() {
    const p = problem(step);
    if (p) { setError(p); return; }
    goTo(Math.min(step + 1, STEPS.length - 1));
  }

  async function handleSubmit() {
    const isLoggedIn = localStorage.getItem("preleasehub:isLoggedIn") === "true";
    if (!isLoggedIn) { setAuthOpen(true); return; }
    setSuccessMessage(null);
    const failing = STEPS.findIndex((_, i) => problem(i));
    if (failing >= 0) { goTo(failing); setError(problem(failing)); return; }
    setError(null);

    // Fields this property / transaction type doesn't use are cleared, so a type change leaves nothing stale.
    const payload: Record<string, string> = { ...values };
    for (const d of [...PHYSICAL, ...OPERATING, ...COMMERCIAL, ...FINANCIAL, ...PRICE_FIELDS]) {
      if (d.show && !d.show(type, listingType)) payload[d.key] = "";
    }
    if (land) { payload.rooms = ""; payload.built_up_area = ""; }

    try {
      if (isEditMode && initialValues?.id) {
        const body = { id: initialValues.id, ...payload } as IUpdatePropertyRequest;
        if (uploadedFiles.length) body.uploaded_documents = uploadedFiles;
        if (removedPhotoIds.length) body.delete_document_ids = removedPhotoIds;
        const result = await updateProperty(body).unwrap();
        setSuccessMessage(result.message ?? "Property updated successfully.");
      } else {
        const body = {
          ...payload,
          authority_confirmed: declared.authority ? "1" : "0",
          contact_consent: declared.contact ? "1" : "0",
          terms_accepted: declared.terms ? "1" : "0",
          uploaded_documents: uploadedFiles,
        } as unknown as ICreatePropertyRequest;
        const result = await createProperty(body).unwrap();
        setSuccessMessage(result.message ?? "Property submitted successfully.");
        track("property_submit", { property_type: values.property_type, listing_type: values.listing_type, confidential });
      }
      onSuccess?.();
    } catch (err: unknown) {
      const apiError = err as { data?: { message?: string }; error?: string };
      setError(apiError?.data?.message ?? apiError?.error ?? "Something went wrong. Please try again.");
    }
  }

  // Live preview: the same card buyers see on /listings, built from what has been typed so far.
  const annual = toNum(values.annual_rental_income);
  const price = toNum(values.selling_price);
  const teaserWhere = values.public_location_text || values.state || "India";
  const preview: Property = {
    id: "preview",
    slug: "preview",
    source: "listings",
    title: confidential ? `Confidential ${typeLabel(type)} – ${teaserWhere}` : values.property_name || "Your property name",
    city: confidential ? teaserWhere : [values.location, values.city].filter(Boolean).join(", ") || "City",
    state: "",
    country: "India",
    propertyType: type ? typeLabel(type) : "Hotel",
    areaInSqFt: toNum(values.built_up_area),
    rooms: toNum(values.rooms) || undefined,
    propertyPrice: price,
    monthlyRent: listingType === 3 ? Math.round(annual / 12) : toNum(values.expected_monthly_rent),
    roi: listingType === 3 && price > 0 ? (annual / price) * 100 : 0,
    imageUrl: confidential ? "" : keptPhotos[0]?.url ?? previewUrls[0]?.url ?? "",
    currency: "₹",
    propertyStatus: listingType === 3 ? "Pre-Leased" : listingType === 2 ? "Lease-Ready" : "Sale",
    statusLabel: "",
    listingType,
    description: values.property_description,
    highlights: [],
    amenities: [],
    leaseTerm: values.lock_in_period,
    occupancyStatus: "",
    listedDate: "",
    typeId: type ?? 0,
    isConfidential: confidential,
    priceOnRequest: confidential || values.price_on_request === "1",
    keyRange: values.key_range_text || null,
    api: {},
  };
  const score = completeness(values, photoCount);

  const documentsToKeepReady = [
    "Title documents (sale deed or lease deed) and encumbrance details",
    ...(land
      ? ["Land records, land-use / zoning and any conversion approvals"]
      : ["Building plan approval and occupancy / completion certificate", "Hotel licence, FSSAI, fire NOC and other operating licences"]),
    ...(listingType === 3 ? ["Current lease agreement with the operator / tenant, and rent receipts"] : []),
    ...(values.operational_status === "operational" ? ["Profit & loss statements or MIS for the last 2–3 years"] : []),
    "Authority letter or board resolution, if you list on someone else's behalf",
  ];

  const stepContent = [
    // 0 Objective
    <Section key="objective" title="What would you like to do?" hint="Choose the transaction. You can change it later.">
      <div role="radiogroup" aria-label="Listing type" className="grid gap-2 @lg:grid-cols-3">
        {LISTING_TYPES.map((t) => {
          const active = values.listing_type === t.value;
          return (
            <button
              key={t.value}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => set("listing_type", t.value)}
              className={`flex items-start gap-2.5 rounded-lg border px-3.5 py-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[#28538d]/25 ${
                active ? "border-[#28538d] bg-[#f4f8fd] shadow-[inset_0_0_0_1px_#28538d]" : "border-slate-300 bg-white hover:border-slate-400"
              }`}
            >
              <span className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-[1.5px] ${active ? "border-[#28538d]" : "border-slate-300"}`}>
                {active && <span className="h-2 w-2 rounded-full bg-[#28538d]" />}
              </span>
              <span>
                <span className="block text-[14px] font-semibold text-slate-900">{t.label}</span>
                <span className="block text-[12.5px] leading-snug text-slate-500">{t.desc}</span>
              </span>
            </button>
          );
        })}
      </div>
      <div className="mt-5">
        <Toggle checked={confidential} onChange={(c) => set("is_confidential", c ? "1" : "0")} title="List confidentially">
          The public page shows only the property type, a broad location you write, the key range and the transaction type.
          The name, address, photos, exact numbers and your details stay hidden. Our relationship manager shares more only
          with qualified, interested parties.
        </Toggle>
      </div>
      {confidential && (
        <div className="mt-4 grid gap-4 rounded-lg border border-slate-200 bg-slate-50 p-4 @lg:grid-cols-2">
          <Field label="Location to show publicly" hint="broad, not the address" className="@lg:col-span-2">
            <input className={inputClass} placeholder="e.g. Major Rajasthan leisure destination" name="public_location_text" value={values.public_location_text} onChange={(e) => set("public_location_text", e.target.value)} />
          </Field>
          <Field label="Key range to show" hint="optional">
            <input className={inputClass} placeholder="e.g. 40–60 keys" name="key_range_text" value={values.key_range_text} onChange={(e) => set("key_range_text", e.target.value)} />
          </Field>
          <Field label="Public summary" hint="shown instead of your description" className="@lg:col-span-2">
            <textarea className={`${inputClass} h-auto min-h-20 resize-y py-2.5`} placeholder="e.g. Operational heritage hotel with banquet space, suited to a leisure brand." name="public_summary" value={values.public_summary} onChange={(e) => set("public_summary", e.target.value)} />
          </Field>
        </div>
      )}
    </Section>,

    // 1 Basics
    <Section key="basics" title="The property" hint="What it is and where it is.">
      <div className="grid gap-4 @lg:grid-cols-2">
        <Field label="Property name" hint={confidential ? "kept private" : undefined} className="@lg:col-span-2">
          <input className={inputClass} placeholder="e.g. Sea Breeze Resort" name="property_name" value={values.property_name} onChange={(e) => set("property_name", e.target.value)} />
        </Field>
        <Field label="Property type">
          <select className={inputClass} name="property_type" value={values.property_type} onChange={(e) => set("property_type", e.target.value)}>
            <option value="">Choose a type</option>
            {PROPERTY_TYPE_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </Field>
        <Field label="City">
          <input className={inputClass} placeholder="e.g. Goa" name="city" value={values.city} onChange={(e) => set("city", e.target.value)} />
        </Field>
        <Field label="State">
          <select className={inputClass} name="state" value={values.state} onChange={(e) => set("state", e.target.value)}>
            <option value="">Choose a state</option>
            {INDIAN_STATES.map((st) => <option key={st} value={st}>{st}</option>)}
          </select>
        </Field>
        <Field label="Location / area">
          <input className={inputClass} placeholder="e.g. Candolim" name="location" value={values.location} onChange={(e) => set("location", e.target.value)} />
        </Field>
        {!land && (
          <>
            <Field label="Rooms / keys">
              <input className={`${inputClass} tabular-nums`} inputMode="numeric" placeholder="e.g. 24" name="rooms" value={values.rooms} onChange={(e) => set("rooms", e.target.value)} />
            </Field>
            <Field label="Built-up area" hint="sq ft">
              <input className={`${inputClass} tabular-nums`} inputMode="numeric" placeholder="e.g. 18000" name="built_up_area" value={values.built_up_area} onChange={(e) => set("built_up_area", e.target.value)} />
            </Field>
          </>
        )}
        <Field label="Total plot area" hint={land ? "sq ft, required" : "sq ft"}>
          <input className={`${inputClass} tabular-nums`} inputMode="numeric" placeholder="e.g. 32000" name="total_plot_area" value={values.total_plot_area} onChange={(e) => set("total_plot_area", e.target.value)} />
        </Field>
        <Field label="Description" hint={confidential ? "kept private" : undefined} className="@lg:col-span-2">
          <textarea
            className={`${inputClass} h-auto min-h-32 resize-y py-3 leading-relaxed`}
            placeholder={land ? "Plot location, access road, surroundings, what can be built…" : "Location highlights, access, condition, what makes it attractive to guests…"}
            name="property_description"
            value={values.property_description}
            onChange={(e) => set("property_description", e.target.value)}
          />
        </Field>
      </div>
    </Section>,

    // 2 Physical
    <Section key="physical" title="Physical details" hint="Answer what you know. Leave the rest blank; never estimate.">
      <DefGrid defs={visible(PHYSICAL, type, listingType)} values={values} set={set} />
    </Section>,

    // 3 Operating
    <Section key="operating" title="Operating information" hint="Who runs it today and what licences are in place.">
      {land ? (
        <p className="rounded-lg bg-slate-50 px-4 py-3 text-[14px] text-slate-600">Not needed for land or development listings. Continue to the next step.</p>
      ) : (
        <DefGrid defs={visible(OPERATING, type, listingType)} values={values} set={set} />
      )}
    </Section>,

    // 4 Commercial
    <Section key="commercial" title="Commercial terms" hint="The price fields change with what you chose in the first step.">
      <DefGrid defs={visible([...PRICE_FIELDS, ...COMMERCIAL], type, listingType)} values={values} set={set} />
      {!confidential && (
        <div className="mt-5">
          <Toggle checked={values.price_on_request === "1"} onChange={(c) => set("price_on_request", c ? "1" : "0")} title="Show “Price on request” instead of the numbers">
            Our team still needs the figures to match you with the right buyers; they just aren&apos;t shown publicly.
          </Toggle>
        </div>
      )}
    </Section>,

    // 5 Financial
    <Section
      key="financial"
      title="Financial information"
      hint="Only figures you can back with records. Leave blank what you don't have. Each figure is shown with its source: owner supplied until our team reviews the documents."
    >
      <DefGrid defs={visible(FINANCIAL, type, listingType)} values={values} set={set} />
    </Section>,

    // 6 Documents
    <Section key="documents" title="Documents to keep ready" hint="Don't upload these here.">
      <p className="mb-4 text-[14px] leading-relaxed text-slate-600">
        After the review, your relationship manager will ask for the documents a serious buyer or operator needs, and
        shares them only with parties you approve.
      </p>
      <ul className="space-y-2">
        {documentsToKeepReady.map((d) => (
          <li key={d} className="flex items-start gap-2.5 text-[14px] text-slate-700">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#28538d]" />
            {d}
          </li>
        ))}
      </ul>
    </Section>,

    // 7 Photos
    <Section
      key="media"
      title="Photos"
      hint={`Up to ${MAX_PHOTOS}, JPG, PNG or WebP, 5 MB each. The first one is the cover.${confidential ? " Confidential listings never show photos publicly." : ""}`}
    >
      <div className="grid grid-cols-3 gap-2 @lg:grid-cols-5">
        {keptPhotos.map((ph, i) => (
          <div key={ph.id} className={`relative aspect-square overflow-hidden rounded-lg bg-slate-100 ${i === 0 ? "border-2 border-[#28538d]" : "border border-slate-200"}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={ph.url} alt={`Saved photo ${i + 1}`} className="h-full w-full object-cover" />
            {i === 0 && <span className="absolute bottom-1.5 left-1.5 rounded bg-[#28538d] px-1.5 py-0.5 text-[11px] font-medium text-white">Cover</span>}
            <button
              type="button"
              aria-label={`Remove saved photo ${i + 1}`}
              onClick={() => setRemovedPhotoIds((prev) => [...prev, ph.id])}
              className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-slate-900/70 text-white hover:bg-red-600"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
        {previewUrls.map(({ file, url }, i) => (
          <div key={url} className={`relative aspect-square overflow-hidden rounded-lg border bg-slate-100 ${i === 0 && !savedPhotos ? "border-2 border-[#28538d]" : "border-slate-200"}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={url} alt={file.name} className="h-full w-full object-cover" />
            {i === 0 && !savedPhotos && <span className="absolute bottom-1.5 left-1.5 rounded bg-[#28538d] px-1.5 py-0.5 text-[11px] font-medium text-white">Cover</span>}
            <button
              type="button"
              aria-label={`Remove ${file.name}`}
              onClick={() => removeFile(file)}
              className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-slate-900/70 text-white hover:bg-red-600"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
        {photoRoom > 0 && (
          <label className="flex aspect-square cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border-[1.5px] border-dashed border-[#28538d]/40 bg-[#f4f8fd] text-center text-[#28538d] transition-colors hover:border-[#28538d] focus-within:ring-3 focus-within:ring-[#28538d]/25">
            <ImagePlus className="h-5 w-5" />
            <span className="px-1 text-[12px] font-medium leading-tight">Add photos</span>
            <input type="file" className="sr-only" multiple accept="image/jpeg,image/png,image/webp" onChange={handleFileChange} />
          </label>
        )}
      </div>
      <p className="mt-3 text-[13px] text-slate-500">
        {photoCount} of {MAX_PHOTOS} used.
        {removedPhotoIds.length > 0 && (
          <>
            {" "}{removedPhotoIds.length} saved photo{removedPhotoIds.length > 1 ? "s" : ""} will be removed when you save.{" "}
            <button type="button" onClick={() => setRemovedPhotoIds([])} className="font-medium text-[#28538d] hover:underline">Undo</button>
          </>
        )}
      </p>
    </Section>,

    // 8 Owner verification
    <Section key="owner" title="Your details" hint="Your phone and email stay private. Interested parties reach you through a PreleaseHub relationship manager.">
      <div className="grid gap-4 @lg:grid-cols-2">
        <Field label="Owner or company name" hint={confidential ? "kept private" : "shown on the listing"} className="@lg:col-span-2">
          <input className={inputClass} placeholder="e.g. Coastline Hospitality Pvt Ltd" name="owner_company_name" value={values.owner_company_name} onChange={(e) => set("owner_company_name", e.target.value)} />
        </Field>
        <Field label="Phone number">
          <input className={`${inputClass} tabular-nums`} placeholder="e.g. 98201 47736" type="tel" name="phone_number" value={values.phone_number} onChange={(e) => set("phone_number", e.target.value)} />
        </Field>
        <Field label="Email address">
          <input className={inputClass} placeholder="e.g. you@company.in" type="email" name="email_address" value={values.email_address} onChange={(e) => set("email_address", e.target.value)} />
        </Field>
        <Field label="Your connection to the property" className="@lg:col-span-2">
          <select className={inputClass} name="lister_role" value={values.lister_role} onChange={(e) => set("lister_role", e.target.value)}>
            <option value="">Choose…</option>
            {LISTER_ROLES.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
          </select>
        </Field>
      </div>
      {!isEditMode && (
        <div className="mt-5 space-y-2.5">
          {([
            ["authority", "I own this property or am authorised by the owner to list it, and can show proof when asked."],
            ["contact", "PreleaseHub may contact me by phone, WhatsApp or email about this listing and interested parties."],
            ["terms", "The information I've shared is accurate to my knowledge. I understand PreleaseHub reviews listings but does not guarantee them."],
          ] as const).map(([k, text]) => (
            <label key={k} className="flex cursor-pointer items-start gap-3 text-[14px] leading-relaxed text-slate-700">
              <input type="checkbox" className="mt-1 h-4 w-4 shrink-0 accent-[#28538d]" checked={declared[k]} onChange={(e) => setDeclared((d) => ({ ...d, [k]: e.target.checked }))} />
              <span>
                {text}
                {k === "terms" && <> See the <Link href="/disclaimer" target="_blank" className="font-medium text-[#28538d] hover:underline">disclaimer</Link>.</>}
              </span>
            </label>
          ))}
        </div>
      )}
    </Section>,
  ];

  const last = step === STEPS.length - 1;

  return (
    <>
      <div className={`@container ${className ?? ""}`}>
        <div className="grid items-start gap-6 @4xl:grid-cols-[minmax(0,1fr)_340px]">
          <div ref={cardRef} className="min-w-0 scroll-mt-24 rounded-2xl border border-slate-200 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_24px_-12px_rgba(15,23,42,0.12)]">
            {/* ── Steps: any step can be opened; Next checks the current one. Wraps instead of scrolling. ── */}
            <nav aria-label="Listing steps" className="border-b border-slate-200 px-5 pb-5 pt-5 sm:px-8">
              <div className="flex items-baseline justify-between gap-3">
                <p className="text-[13px] font-medium text-slate-500">
                  Step {step + 1} of {STEPS.length} · <span className="font-semibold text-slate-900">{STEPS[step]}</span>
                </p>
                <p className="text-[12.5px] tabular-nums text-slate-400">{Math.round(((step + 1) / STEPS.length) * 100)}%</p>
              </div>
              {/* Segmented progress bar: each segment opens its step. */}
              <div className="mt-3 flex gap-1">
                {STEPS.map((s, i) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => goTo(i)}
                    aria-label={`Step ${i + 1}: ${s}`}
                    title={s}
                    className={`h-1.5 flex-1 rounded-full transition-colors ${i < step ? "bg-[#28538d]" : i === step ? "bg-[#071327]" : "bg-slate-200 hover:bg-slate-300"}`}
                  />
                ))}
              </div>
              {/* One line; scrolls sideways with the scrollbar hidden. */}
              <ol ref={stepsRef} className="relative mt-4 flex gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {STEPS.map((s, i) => {
                  const todo = i < step && problem(i);
                  return (
                    <li key={s} className="shrink-0">
                      <button
                        type="button"
                        onClick={() => goTo(i)}
                        aria-current={i === step ? "step" : undefined}
                        className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1.5 text-[12.5px] font-medium transition-colors ${
                          i === step
                            ? "border-[#071327] bg-[#071327] text-white"
                            : i < step
                              ? "border-[#d6e2f3] bg-[#f4f8fd] text-[#28538d] hover:border-[#28538d]/40"
                              : "border-slate-200 bg-white text-slate-500 hover:border-slate-300 hover:text-slate-700"
                        }`}
                      >
                        {i < step ? (
                          todo ? <span className="h-1.5 w-1.5 rounded-full bg-amber-500" aria-label="needs attention" /> : <Check className="h-3.5 w-3.5" aria-hidden />
                        ) : (
                          <span className="tabular-nums opacity-70">{i + 1}</span>
                        )}
                        {s}
                      </button>
                    </li>
                  );
                })}
              </ol>
            </nav>

            {stepContent[step]}

            <div className="sticky bottom-0 z-10 flex flex-col gap-3 rounded-b-2xl border-t border-slate-200 bg-white/95 px-5 py-4 backdrop-blur sm:px-8">
              {error && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-[14px] text-red-700">{error}</p>}
              {successMessage && <p role="status" className="rounded-lg bg-emerald-50 px-4 py-3 text-[14px] text-emerald-800">{successMessage}</p>}
              <div className="flex flex-wrap items-center gap-3">
                {step > 0 && (
                  <button type="button" onClick={() => goTo(step - 1)}
                    className="inline-flex h-11 items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-[15px] font-medium text-slate-800 transition-colors hover:bg-slate-50">
                    <ArrowLeft className="h-4 w-4" /> Back
                  </button>
                )}
                <p className="hidden text-[12.5px] text-slate-500 @xl:block">Our team reviews every listing before it goes live.</p>
                <div className="ml-auto flex flex-wrap items-center gap-3">
                  {isEditMode && (
                    <button type="button" onClick={onCancel}
                      className="h-11 rounded-lg px-3 text-[15px] font-medium text-slate-600 hover:text-slate-900">
                      Cancel
                    </button>
                  )}
                  {!last && (
                    <button type="button" onClick={next}
                      className={`inline-flex h-11 items-center gap-2 rounded-lg px-5 text-[15px] font-semibold transition ${isEditMode ? "border border-slate-300 bg-white text-slate-800 hover:bg-slate-50" : "bg-[#071327] text-white hover:bg-[#1e3a63]"}`}>
                      Next: {STEPS[step + 1]} <ArrowRight className="h-4 w-4" />
                    </button>
                  )}
                  {last || isEditMode ? (
                    <button
                      type="button"
                      onClick={handleSubmit}
                      disabled={isLoading}
                      className="h-11 rounded-lg bg-[#071327] px-6 text-[15px] font-semibold text-white transition hover:bg-[#1e3a63] active:translate-y-px disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {isLoading ? (isEditMode ? "Updating…" : "Submitting…") : submitLabel}
                    </button>
                  ) : null}
                </div>
              </div>
            </div>
          </div>

          {/* ── Live preview + completeness: hidden when the form has no room beside it ── */}
          <aside className="hidden @4xl:sticky @4xl:top-4 @4xl:block">
            <p className="text-[14px] font-semibold text-slate-900">How buyers will see it</p>
            <p className="mb-3 text-[13px] text-slate-500">Updates as you type.</p>
            <div inert className="select-none">
              <PropertyCard property={preview} />
            </div>
            {confidential && (
              <p className="mt-2 flex items-center gap-1.5 text-[12.5px] text-slate-500"><Lock className="h-3.5 w-3.5" /> Confidential: name, photos and numbers hidden.</p>
            )}
            <div className="mt-4 rounded-xl border border-slate-200 bg-white p-4">
              <div className="flex items-baseline justify-between">
                <p className="text-[13px] font-semibold text-slate-900">Listing completeness</p>
                <p className="text-[15px] font-bold tabular-nums text-slate-900">{score.percent}%</p>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-valuenow={score.percent} aria-valuemin={0} aria-valuemax={100} aria-label="Listing completeness">
                <div className="h-full rounded-full bg-[#28538d] transition-[width]" style={{ width: `${score.percent}%` }} />
              </div>
              {score.missing.length > 0 && (
                <ul className="mt-3 space-y-1.5">
                  {score.missing.slice(0, 6).map((m) => (
                    <li key={m} className="flex items-center gap-2 text-[13px] text-slate-600">
                      <span className="h-3.5 w-3.5 shrink-0 rounded-full border border-slate-300" />
                      {m}
                    </li>
                  ))}
                  {score.missing.length > 6 && <li className="text-[12.5px] text-slate-400">and {score.missing.length - 6} more</li>}
                </ul>
              )}
              {score.missing.length === 0 && (
                <p className="mt-3 flex items-center gap-2 text-[13px] text-emerald-700"><Check className="h-4 w-4" /> Everything buyers usually ask about is filled in.</p>
              )}
              <p className="mt-3 text-[12px] leading-relaxed text-slate-500">
                Completeness shows how much you&apos;ve shared. It is not legal or financial verification.
              </p>
            </div>
          </aside>
        </div>
      </div>

      <AuthPopup isOpen={authOpen} onClose={() => setAuthOpen(false)} defaultTab="login" redirectToDashboard={false} />
    </>
  );
}
