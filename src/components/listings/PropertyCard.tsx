"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { MapPin, Share2, Building2, BedDouble, Lock, CalendarDays, ShieldCheck } from "lucide-react";
import { CARD_BADGES, formatDay, levelLabel, VERIFICATION_LEVELS } from "@/src/lib/verification";
import { formatCurrency, Property } from "@/src/types/property";
import { LISTING_TYPE_LABEL } from "@/src/lib/propertyFields";
import { listedDate } from "@/src/lib/date";

interface PropertyCardProps {
  property: Property;
  onViewDetails?: (property: Property) => void;
  onShowInterest?: (property: Property) => void;
  onShare?: (property: Property) => void;
}

// Card per guide §6.2.1: location, type, keys, transaction type, price or "Price on request", last updated.
// Missing figures say "Not provided"; nothing is estimated.
const PropertyCard: React.FC<PropertyCardProps> = ({ property, onViewDetails, onShowInterest, onShare }) => {
  const { title, city, propertyType, rooms, keyRange, propertyPrice, monthlyRent, roi, imageUrl, currency, listingType, isConfidential, priceOnRequest } = property;
  const money = (n: number) => (n > 0 ? formatCurrency(n, currency) : "Not provided");
  const keys = keyRange ?? (rooms ? `${rooms} keys` : null);
  // Only checks an admin actually recorded, with their exact label (guide §6.6).
  const badges = (property.api?.verifications ?? []).filter((v) => CARD_BADGES.includes(v.level));

  const priceRows: [string, string][] = priceOnRequest
    ? [["Price", "Price on request"]]
    : listingType === 2
      ? [["Monthly rent", money(monthlyRent)]]
      : listingType === 3
        ? [["Asking price", money(propertyPrice)], ["Monthly rent", money(monthlyRent)], ["Gross yield", roi > 0 ? `${roi.toFixed(2)}%` : "Not provided"]]
        : [["Asking price", money(propertyPrice)]];

  return (
    <div className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl">
      {/* ── Image ── */}
      <div className="relative h-48 flex-shrink-0 overflow-hidden bg-slate-100">
        <span className="absolute left-3 top-3 z-10 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-slate-800 backdrop-blur-sm">
          {LISTING_TYPE_LABEL[listingType] ?? "Listing"}
        </span>
        <button
          className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-slate-500 backdrop-blur-sm transition-colors duration-200 hover:bg-white hover:text-blue-600"
          onClick={() => onShare?.(property)}
          aria-label="Share property"
        >
          <Share2 size={15} />
        </button>
        {isConfidential ? (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#0b1f3a] to-[#28538d] text-white">
            <Lock size={22} />
            <span className="text-xs font-semibold uppercase tracking-[0.18em]">Confidential listing</span>
          </div>
        ) : imageUrl ? (
          <Image
            src={imageUrl}
            alt={title}
            fill
            sizes="(max-width: 768px) 100vw, 33vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-slate-200 text-xs font-medium text-slate-500">No image available</div>
        )}
      </div>

      {/* ── Body ── */}
      <div className="flex flex-1 flex-col gap-2.5 p-4">
        {badges.length > 0 && (
          <ul className="flex flex-wrap gap-1.5" aria-label="Recorded checks">
            {badges.map((v) => (
              <li key={v.level} title={`Recorded ${formatDay(v.completed_on)}. ${VERIFICATION_LEVELS.find((x) => x.level === v.level)?.notImplied ?? ""}`}
                className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-600/20">
                <ShieldCheck size={12} aria-hidden /> {levelLabel(v.level)}
              </li>
            ))}
          </ul>
        )}
        <h3 className="text-[1rem] font-bold leading-snug text-slate-900">
          {/* real href so crawlers find the detail page; clicks still go through the login gate */}
          <Link
            href={`/property/${property.slug}`}
            onClick={(e) => { e.preventDefault(); onViewDetails?.(property); }}
            className="hover:text-blue-700"
          >
            {title}
          </Link>
        </h3>

        <p className="flex items-center gap-1 text-sm text-slate-500">
          <MapPin size={13} />
          {city}
        </p>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-slate-500">
          <span className="flex items-center gap-1"><Building2 size={13} />{propertyType}</span>
          {keys && <span className="flex items-center gap-1"><BedDouble size={13} />{keys}</span>}
        </div>

        {/* ── Pricing ── */}
        <div className="mt-1 flex flex-col gap-1.5 rounded-lg border border-slate-100 bg-slate-50 px-3 py-2.5">
          {priceRows.map(([label, value]) => (
            <div key={label} className="flex items-center justify-between text-sm">
              <span className="text-slate-500">{label}</span>
              <span className={`font-semibold ${value === "Not provided" ? "text-slate-400" : "text-blue-700"}`}>{value}</span>
            </div>
          ))}
        </div>

        {property.updatedAt && (
          <p className="flex items-center gap-1 text-xs text-slate-400">
            <CalendarDays size={12} />
            Updated {listedDate(property.updatedAt)}
          </p>
        )}

        {/* ── Actions ── */}
        <div className="mt-auto grid grid-cols-2 gap-2 pt-1">
          <button
            className="cursor-pointer rounded-lg border border-slate-200 px-3 py-2.5 text-sm font-semibold text-slate-700 transition-colors duration-200 hover:border-slate-800 hover:text-slate-900"
            onClick={() => onViewDetails?.(property)}
          >
            View Details
          </button>
          <button
            className="cursor-pointer rounded-lg bg-[#071327] px-3 py-2.5 text-sm font-semibold text-white transition-colors duration-200 hover:bg-[#1e3a63]"
            onClick={() => (onShowInterest ?? onViewDetails)?.(property)}
          >
            Show Interest
          </button>
        </div>
      </div>
    </div>
  );
};

export default PropertyCard;
