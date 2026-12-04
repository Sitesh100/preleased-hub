"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, ImagePlus, X } from "lucide-react";
import PropertyCard from "@/src/components/listings/PropertyCard";
import type { Property } from "@/src/types/property";
import AuthPopup from "@/src/components/auth/AuthPopup";
import {
  useCreatePropertyMutation,
  useUpdatePropertyMutation,
  type ICreatePropertyRequest,
  type IUpdatePropertyRequest,
} from "@/src/redux/features/property/propertyApi";

const MAX_PHOTOS = 5;

export interface PropertyFormInitialValues {
  id?: string;
  photos?: { id: string; url: string }[]; // photos already saved on the listing (edit mode)
  owner_company_name?: string;
  phone_number?: string;
  email_address?: string;
  property_name?: string;
  city?: string;
  location?: string;
  location_area?: string;
  full_address?: string;
  selling_price?: string | number;
  expected_monthly_rent?: string | number;
  rooms?: string | number;
  listing_type?: string | number;
  expected_price_rent?: string | number;
  rooms_keys?: string | number;
  built_up_area?: string | number;
  total_plot_area?: string | number;
  current_occupancy_percent?: string | number;
  current_monthly_income?: string | number;
  security_deposit?: string | number;
  annual_rental_income?: string | number;
  lock_in_period?: string | number;
  property_description?: string;
  intent?: string | number;
  property_type?: string | number;
}

interface PropertyListingFormProps {
  submitLabel?: string;
  className?: string;
  initialValues?: PropertyFormInitialValues | null;
  onSuccess?: () => void;
  onCancel?: () => void;
}

const PROPERTY_TYPE_OPTIONS: { label: string; value: number }[] = [
  { label: "Hotel", value: 1 },
  { label: "Resort", value: 2 },
  { label: "Villa", value: 3 },
  { label: "Service Apartment", value: 4 },
  { label: "Holiday Home", value: 5 },
];

const LISTING_TYPES = [
  { key: "sell", label: "Sell", desc: "One-time sale of the property", value: 1 },
  { key: "lease", label: "Lease", desc: "Rent it out to an operator", value: 2 },
  { key: "preleased", label: "Pre-Leased Sale", desc: "Sell it with a tenant in place", value: 3 },
] as const;

type ListingKey = (typeof LISTING_TYPES)[number]["key"];

const inputClass =
  "h-11 w-full rounded-lg border border-slate-300 bg-white px-3.5 text-[15px] text-slate-900 outline-none transition placeholder:text-slate-400 hover:border-slate-400 focus:border-[#28538d] focus:ring-3 focus:ring-[#28538d]/15";

// ─── SelectBox ────────────────────────────────────────────────────────────────
function SelectBox({
  label,
  placeholder,
  options,
  onSelect,
}: {
  label: string;
  placeholder: string;
  options: { label: string; value: number }[];
  onSelect: (label: string, value: number) => void;
}) {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState(label);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => { setSelected(label); }, [label]);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((p) => !p)}
        className={`${inputClass} flex items-center justify-between text-left ${open ? "border-[#28538d] ring-3 ring-[#28538d]/15" : ""} ${selected ? "" : "!text-slate-400"}`}
      >
        <span className="truncate">{selected || placeholder}</span>
        <ChevronDown className={`ml-2 h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div role="listbox" className="absolute inset-x-0 top-[calc(100%+4px)] z-30 overflow-hidden rounded-lg border border-slate-200 bg-white py-1 shadow-[0_12px_30px_-12px_rgba(7,19,39,0.3)]">
          {options.map((item) => (
            <button
              key={item.value}
              type="button"
              role="option"
              aria-selected={item.label === selected}
              onClick={() => { setSelected(item.label); onSelect(item.label, item.value); setOpen(false); }}
              className={`flex w-full items-center justify-between px-3.5 py-2 text-left text-[15px] transition-colors hover:bg-[#f4f8fd] ${item.label === selected ? "font-medium text-[#28538d]" : "text-slate-700"}`}
            >
              {item.label}
              {item.label === selected && <Check className="h-4 w-4" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Layout helpers ───────────────────────────────────────────────────────────
function Section({ title, hint, children }: { title: string; hint: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-slate-200 px-5 py-6 first:border-t-0 sm:px-6">
      <h2 className="text-[16px] font-semibold text-slate-900">{title}</h2>
      <p className="mb-5 mt-0.5 text-[13px] text-slate-500">{hint}</p>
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

function Money({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <div className="relative">
      <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-[15px] text-slate-400">₹</span>
      <input className={`${inputClass} pl-8 tabular-nums`} inputMode="numeric" placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} />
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

  const [propertyName, setPropertyName] = useState("");
  const [city, setCity] = useState("");
  const [locationArea, setLocationArea] = useState("");
  const [propertyTypeLabel, setPropertyTypeLabel] = useState("");
  const [propertyTypeValue, setPropertyTypeValue] = useState<number | null>(null);
  const [totalRooms, setTotalRooms] = useState("");
  const [builtUpArea, setBuiltUpArea] = useState("");
  const [plotArea, setPlotArea] = useState("");

  const [listingKey, setListingKey] = useState<ListingKey>("sell");
  const [sellingPrice, setSellingPrice] = useState("");
  const [expectedMonthlyRent, setExpectedMonthlyRent] = useState("");
  const [securityDeposit, setSecurityDeposit] = useState("");
  const [annualRentalIncome, setAnnualRentalIncome] = useState("");
  const [lockInPeriod, setLockInPeriod] = useState("");

  const [ownerName, setOwnerName] = useState("");
  const [contactNumber, setContactNumber] = useState("");
  const [emailAddress, setEmailAddress] = useState("");
  const [description, setDescription] = useState("");

  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [removedPhotoIds, setRemovedPhotoIds] = useState<string[]>([]);
  const [previewUrls, setPreviewUrls] = useState<{ file: File; url: string }[]>([]);

  const [authOpen, setAuthOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const isEditMode = Boolean(initialValues?.id);
  const isLoading = isCreating || isUpdating;

  const intentValueFromKey = (key: ListingKey) =>
    LISTING_TYPES.find((t) => t.key === key)?.value ?? 1;

  const listingKeyFromValue = (value: string | number | undefined): ListingKey => {
    const matched = LISTING_TYPES.find((t) => String(t.value) === String(value));
    return (matched?.key ?? "sell") as ListingKey;
  };

  const propertyTypeLabelFromValue = (value: string | number | undefined) =>
    PROPERTY_TYPE_OPTIONS.find((o) => String(o.value) === String(value))?.label ?? "";

  useEffect(() => {
    if (!initialValues) {
      setPropertyName(""); setCity(""); setLocationArea("");
      setPropertyTypeLabel(""); setPropertyTypeValue(null);
      setTotalRooms(""); setBuiltUpArea(""); setPlotArea("");
      setListingKey("sell"); setSellingPrice("");
      setExpectedMonthlyRent(""); setSecurityDeposit("");
      setAnnualRentalIncome(""); setLockInPeriod("");
      setOwnerName(""); setContactNumber(""); setEmailAddress("");
      setDescription(""); setUploadedFiles([]); setPreviewUrls([]); setRemovedPhotoIds([]);
      setError(null); setSuccessMessage(null);
      return;
    }
    setPropertyName(initialValues.property_name ?? "");
    setCity(initialValues.city ?? "");
    setLocationArea(initialValues.location ?? initialValues.location_area ?? initialValues.full_address ?? "");
    setPropertyTypeLabel(propertyTypeLabelFromValue(initialValues.property_type));
    setPropertyTypeValue(initialValues.property_type != null ? Number(initialValues.property_type) : null);
    setTotalRooms(
      initialValues.rooms != null
        ? String(initialValues.rooms)
        : initialValues.rooms_keys != null
          ? String(initialValues.rooms_keys)
          : ""
    );
    setBuiltUpArea(initialValues.built_up_area != null ? String(initialValues.built_up_area) : "");
    setPlotArea(initialValues.total_plot_area != null ? String(initialValues.total_plot_area) : "");
    setListingKey(listingKeyFromValue(initialValues.listing_type ?? initialValues.intent));
    setSellingPrice(
      initialValues.selling_price != null
        ? String(initialValues.selling_price)
        : initialValues.expected_price_rent != null
          ? String(initialValues.expected_price_rent)
          : ""
    );
    setExpectedMonthlyRent(
      initialValues.expected_monthly_rent != null
        ? String(initialValues.expected_monthly_rent)
        : initialValues.current_monthly_income != null
          ? String(initialValues.current_monthly_income)
          : ""
    );
    setSecurityDeposit(initialValues.security_deposit != null ? String(initialValues.security_deposit) : "");
    setAnnualRentalIncome(initialValues.annual_rental_income != null ? String(initialValues.annual_rental_income) : "");
    setLockInPeriod(initialValues.lock_in_period != null ? String(initialValues.lock_in_period) : "");
    setOwnerName(initialValues.owner_company_name ?? "");
    setContactNumber(initialValues.phone_number ?? "");
    setEmailAddress(initialValues.email_address ?? "");
    setDescription(initialValues.property_description ?? "");
    setUploadedFiles([]); setPreviewUrls([]); setRemovedPhotoIds([]);
    setError(null); setSuccessMessage(null);
  }, [initialValues]);

  // The API stores at most MAX_PHOTOS per listing, counting photos already saved.
  const keptPhotos = (initialValues?.photos ?? []).filter((ph) => !removedPhotoIds.includes(ph.id));
  const savedPhotos = keptPhotos.length;
  const photoRoom = Math.max(MAX_PHOTOS - savedPhotos - uploadedFiles.length, 0);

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
    newFiles.forEach((file) => {
      if (file.type.startsWith("image/")) {
        const url = URL.createObjectURL(file);
        setPreviewUrls((prev) => [...prev, { file, url }]);
      }
    });
  }

  function removeFile(file: File) {
    setUploadedFiles((prev) => prev.filter((f) => f !== file));
    setPreviewUrls((prev) => {
      const entry = prev.find((p) => p.file === file);
      if (entry) URL.revokeObjectURL(entry.url);
      return prev.filter((p) => p.file !== file);
    });
  }

  async function handleSubmit() {
    const isLoggedIn = localStorage.getItem("preleasehub:isLoggedIn") === "true";
    if (!isLoggedIn) { setAuthOpen(true); return; }
    setError(null); setSuccessMessage(null);

    const listingType = intentValueFromKey(listingKey);

    const payloadBase = {
      property_name: propertyName,
      city,
      location: locationArea,
      property_type: propertyTypeValue ?? "",
      rooms: totalRooms,
      built_up_area: builtUpArea,
      total_plot_area: plotArea,
      listing_type: listingType,
      selling_price: listingKey === "sell" || listingKey === "preleased" ? sellingPrice : "",
      expected_monthly_rent: listingKey === "lease" ? expectedMonthlyRent : "",
      security_deposit: listingKey === "lease" ? securityDeposit : "",
      annual_rental_income: listingKey === "preleased" ? annualRentalIncome : "",
      lock_in_period: listingKey === "preleased" ? lockInPeriod : "",
      owner_company_name: ownerName,
      phone_number: contactNumber,
      email_address: emailAddress,
      property_description: description,
    };

    try {
      if (isEditMode && initialValues?.id) {
        const updatePayload: IUpdatePropertyRequest = { id: initialValues.id, ...payloadBase };
        if (uploadedFiles.length > 0)
          updatePayload.uploaded_documents =
            uploadedFiles.length === 1 ? uploadedFiles[0] : uploadedFiles;
        if (removedPhotoIds.length > 0) updatePayload.delete_document_ids = removedPhotoIds;
        const result = await updateProperty(updatePayload).unwrap();
        setSuccessMessage(result.message ?? "Property updated successfully.");
      } else {
        const createPayload: ICreatePropertyRequest = {
          ...payloadBase,
          uploaded_documents: uploadedFiles.length === 1 ? uploadedFiles[0] : uploadedFiles,
        };
        const result = await createProperty(createPayload).unwrap();
        setSuccessMessage(result.message ?? "Property submitted successfully.");
      }
      onSuccess?.();
    } catch (err: unknown) {
      const apiError = err as { data?: { message?: string }; error?: string };
      setError(apiError?.data?.message ?? apiError?.error ?? "Something went wrong. Please try again.");
    }
  }

  // Live preview: the same card buyers see on /listings, built from what has been typed so far.
  const annual = toNum(annualRentalIncome);
  const price = toNum(sellingPrice);
  const preview: Property = {
    id: "preview",
    slug: "preview",
    source: "listings",
    title: propertyName || "Your property name",
    city: [locationArea, city].filter(Boolean).join(", ") || "City",
    state: "",
    country: "India",
    propertyType: (propertyTypeLabel || "Hotel") as Property["propertyType"],
    areaInSqFt: toNum(builtUpArea),
    propertyPrice: price,
    monthlyRent: listingKey === "preleased" ? Math.round(annual / 12) : toNum(expectedMonthlyRent),
    roi: listingKey === "preleased" && price > 0 ? (annual / price) * 100 : 0,
    imageUrl: keptPhotos[0]?.url ?? previewUrls[0]?.url ?? "",
    currency: "₹",
    propertyStatus: listingKey === "preleased" ? "Pre-Leased" : listingKey === "lease" ? "Lease-Ready" : "Sale",
    statusLabel: "",
    listingType: intentValueFromKey(listingKey),
    description,
    highlights: [],
    amenities: [],
    leaseTerm: lockInPeriod,
    occupancyStatus: "",
    listedDate: "",
  };
  const checklist = [
    { done: Boolean(propertyName && city && propertyTypeValue), label: "Name, city and property type" },
    {
      done: listingKey === "sell" ? price > 0 : listingKey === "lease" ? toNum(expectedMonthlyRent) > 0 : price > 0 && annual > 0,
      label: listingKey === "preleased" ? "Asking price and annual rent" : listingKey === "lease" ? "Monthly rent" : "Selling price",
    },
    { done: Boolean(ownerName && contactNumber), label: "Your name and phone number" },
    { done: savedPhotos + uploadedFiles.length > 0, label: "At least one photo" },
  ];

  return (
    <>
      <div className={`@container ${className ?? ""}`}>
        <div className="grid items-start gap-6 @4xl:grid-cols-[minmax(0,1fr)_340px]">
          <div className="overflow-visible rounded-2xl border border-slate-200 bg-white">
            <Section title="The property" hint="What it is and where it is.">
              <div className="grid gap-4 @lg:grid-cols-2">
                <Field label="Property name" className="@lg:col-span-2">
                  <input className={inputClass} placeholder="e.g. Sea Breeze Resort" value={propertyName} onChange={(e) => setPropertyName(e.target.value)} />
                </Field>
                <Field label="City">
                  <input className={inputClass} placeholder="e.g. Goa" value={city} onChange={(e) => setCity(e.target.value)} />
                </Field>
                <Field label="Location / area">
                  <input className={inputClass} placeholder="e.g. Candolim" value={locationArea} onChange={(e) => setLocationArea(e.target.value)} />
                </Field>
                <Field label="Property type">
                  <SelectBox
                    label={propertyTypeLabel}
                    placeholder="Choose a type"
                    options={PROPERTY_TYPE_OPTIONS}
                    onSelect={(lbl, val) => { setPropertyTypeLabel(lbl); setPropertyTypeValue(val); }}
                  />
                </Field>
                <Field label="Total rooms">
                  <input className={`${inputClass} tabular-nums`} placeholder="e.g. 24" type="number" min={0} value={totalRooms} onChange={(e) => setTotalRooms(e.target.value)} />
                </Field>
                <Field label="Built-up area" hint="sq ft">
                  <input className={`${inputClass} tabular-nums`} inputMode="numeric" placeholder="e.g. 18000" value={builtUpArea} onChange={(e) => setBuiltUpArea(e.target.value)} />
                </Field>
                <Field label="Total plot area" hint="sq ft">
                  <input className={`${inputClass} tabular-nums`} inputMode="numeric" placeholder="e.g. 32000" value={plotArea} onChange={(e) => setPlotArea(e.target.value)} />
                </Field>
              </div>
            </Section>

            <Section title="How you want to offer it" hint="The price fields change with your choice.">
              <div role="radiogroup" aria-label="Listing type" className="grid gap-2 @lg:grid-cols-3">
                {LISTING_TYPES.map((type) => {
                  const active = listingKey === type.key;
                  return (
                    <button
                      key={type.key}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setListingKey(type.key)}
                      className={`flex items-start gap-2.5 rounded-lg border px-3.5 py-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[#28538d]/25 ${
                        active ? "border-[#28538d] bg-[#f4f8fd] shadow-[inset_0_0_0_1px_#28538d]" : "border-slate-300 bg-white hover:border-slate-400"
                      }`}
                    >
                      <span className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-[1.5px] ${active ? "border-[#28538d]" : "border-slate-300"}`}>
                        {active && <span className="h-2 w-2 rounded-full bg-[#28538d]" />}
                      </span>
                      <span>
                        <span className={`block text-[14px] font-semibold ${active ? "text-[#071327]" : "text-slate-900"}`}>{type.label}</span>
                        <span className="block text-[12.5px] leading-snug text-slate-500">{type.desc}</span>
                      </span>
                    </button>
                  );
                })}
              </div>

              <div key={listingKey} className="mt-5 grid gap-4 @lg:grid-cols-2">
                {listingKey === "sell" && (
                  <Field label="Selling price">
                    <Money placeholder="e.g. 12,50,00,000" value={sellingPrice} onChange={setSellingPrice} />
                  </Field>
                )}
                {listingKey === "lease" && (
                  <>
                    <Field label="Expected monthly rent">
                      <Money placeholder="e.g. 8,00,000" value={expectedMonthlyRent} onChange={setExpectedMonthlyRent} />
                    </Field>
                    <Field label="Security deposit">
                      <Money placeholder="e.g. 48,00,000" value={securityDeposit} onChange={setSecurityDeposit} />
                    </Field>
                  </>
                )}
                {listingKey === "preleased" && (
                  <>
                    <Field label="Asking price">
                      <Money placeholder="e.g. 12,00,00,000" value={sellingPrice} onChange={setSellingPrice} />
                    </Field>
                    <Field label="Annual rent from the operator">
                      <Money placeholder="e.g. 96,00,000" value={annualRentalIncome} onChange={setAnnualRentalIncome} />
                    </Field>
                    <Field label="Lock-in period">
                      <input className={inputClass} placeholder="e.g. 5 years" value={lockInPeriod} onChange={(e) => setLockInPeriod(e.target.value)} />
                    </Field>
                  </>
                )}
              </div>
            </Section>

            <Section title="Your contact details" hint="Your phone and email stay private. Buyers reach you through a PreleaseHub agent.">
              <div className="grid gap-4 @lg:grid-cols-2">
                <Field label="Owner or company name" hint="shown on the listing" className="@lg:col-span-2">
                  <input className={inputClass} placeholder="e.g. Coastline Hospitality Pvt Ltd" value={ownerName} onChange={(e) => setOwnerName(e.target.value)} />
                </Field>
                <Field label="Phone number">
                  <input className={`${inputClass} tabular-nums`} placeholder="e.g. 98201 47736" type="tel" value={contactNumber} onChange={(e) => setContactNumber(e.target.value)} />
                </Field>
                <Field label="Email address">
                  <input className={inputClass} placeholder="e.g. you@company.in" type="email" value={emailAddress} onChange={(e) => setEmailAddress(e.target.value)} />
                </Field>
              </div>
            </Section>

            <Section title="Description" hint="Location highlights, current operator, occupancy, amenities.">
              <textarea
                aria-label="Property description"
                className={`${inputClass} h-auto min-h-32 resize-y py-3 leading-relaxed`}
                placeholder="A 24-room beach resort, 300 m from Candolim beach, run by…"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </Section>

            <Section title="Photos" hint={`Up to ${MAX_PHOTOS}, JPG, PNG or WebP, 5 MB each. The first one is the cover.`}>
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
                {Array.from({ length: Math.max(photoRoom - 1, 0) }, (_, i) => (
                  <div key={i} aria-hidden className="aspect-square rounded-lg border border-dashed border-slate-200 max-@lg:hidden" />
                ))}
              </div>
              <p className="mt-3 text-[13px] text-slate-500">
                {savedPhotos + uploadedFiles.length} of {MAX_PHOTOS} used.
                {removedPhotoIds.length > 0 && (
                  <>
                    {" "}{removedPhotoIds.length} saved photo{removedPhotoIds.length > 1 ? "s" : ""} will be removed when you save.{" "}
                    <button type="button" onClick={() => setRemovedPhotoIds([])} className="font-medium text-[#28538d] hover:underline">Undo</button>
                  </>
                )}
              </p>
            </Section>

            <div className="flex flex-col gap-3 rounded-b-2xl border-t border-slate-200 bg-slate-50 px-5 py-4 sm:px-6">
              {error && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-[14px] text-red-700">{error}</p>}
              {successMessage && <p role="status" className="rounded-lg bg-emerald-50 px-4 py-3 text-[14px] text-emerald-800">{successMessage}</p>}
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={isLoading}
                  className="h-11 rounded-lg bg-[#071327] px-6 text-[15px] font-semibold text-white transition hover:bg-[#1e3a63] active:translate-y-px disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isLoading ? (isEditMode ? "Updating…" : "Submitting…") : submitLabel}
                </button>
                {isEditMode && (
                  <button type="button" onClick={onCancel}
                    className="h-11 rounded-lg border border-slate-300 bg-white px-5 text-[15px] font-medium text-slate-800 transition-colors hover:bg-slate-100">
                    Cancel
                  </button>
                )}
                <p className="text-[13px] text-slate-500">Our team reviews every listing before it goes live.</p>
              </div>
            </div>
          </div>

          {/* ── Live preview: hidden when the form has no room beside it ── */}
          <aside className="hidden @4xl:sticky @4xl:top-4 @4xl:block">
            <p className="text-[14px] font-semibold text-slate-900">How buyers will see it</p>
            <p className="mb-3 text-[13px] text-slate-500">Updates as you type.</p>
            <div inert className="select-none">
              <PropertyCard property={preview} />
            </div>
            <div className="mt-4 rounded-xl border border-slate-200 bg-white p-4">
              <p className="mb-2.5 text-[13px] font-semibold text-slate-900">Ready to submit?</p>
              <ul className="space-y-2">
                {checklist.map((c) => (
                  <li key={c.label} className="flex items-center gap-2 text-[13px]">
                    <span className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${c.done ? "bg-emerald-600 text-white" : "border border-slate-300"}`}>
                      {c.done && <Check className="h-3 w-3" strokeWidth={3} />}
                    </span>
                    <span className={c.done ? "text-slate-500 line-through decoration-slate-300" : "text-slate-700"}>{c.label}</span>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </div>

      <AuthPopup isOpen={authOpen} onClose={() => setAuthOpen(false)} defaultTab="login" redirectToDashboard={false} />
    </>
  );
}
