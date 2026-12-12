"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import FilterBar, {
  defaultFilters,
  FilterState,
  ListingFilterType,
} from "@/src/components/listings/FilterBar";
import PropertyCard from "@/src/components/listings/PropertyCard";
import AuthPopup from "@/src/components/auth/AuthPopup";
import { Property, PropertySource, PropertyStatus } from "@/src/types/property";
import { useLazyFilterPropertiesQuery } from "@/src/redux/features/property/propertyApi";
import { normalizeApiProperties } from "@/src/lib/normalizeProperty";
import Pagination, { pageInfo } from "@/src/components/shared/Pagination";

const PAGE_SIZE = 9; // 3 rows of the 3-column grid

// "2.5" crore -> 25000000 rupees; blank -> not sent.
const scaled = (v: string, unit: number) => (v.trim() === "" ? undefined : Math.round(Number(v) * unit));

function listingTypeFromFilter(listingType: ListingFilterType): string | undefined {
  if (listingType === "All") return undefined;
  if (listingType === "Sale") return "1";
  if (listingType === "Lease-Ready") return "2";
  return "3";
}

interface PropertyBrowserProps {
  properties?: Property[];
  source: PropertySource;
  emptyMessage?: string;
  initialIntent?: string | null;
  initialTotal?: number; // total behind the server-rendered first page
}

function getStatusFromIntent(intent?: string | null): PropertyStatus {
  const normalizedIntent = intent?.toLowerCase().trim();

  if (normalizedIntent === "lease") return "Lease-Ready";
  if (normalizedIntent === "sell" || normalizedIntent === "sale") return "Sale";
  return "Pre-Leased";
}

export default function PropertyBrowser({
  properties = [],
  source,
  emptyMessage = "No properties match your filters.",
  initialIntent = null,
  initialTotal,
}: PropertyBrowserProps) {
  const router = useRouter();
  const [authOpen, setAuthOpen] = useState(false);
  const [pendingDetailProperty, setPendingDetailProperty] = useState<{ property: Property; interest: boolean } | null>(null);
  const [triggerFilterProperties, { data: filteredApiData, isFetching: isFiltering }] =
    useLazyFilterPropertiesQuery();
  const initialStatus = getStatusFromIntent(initialIntent);
  const initialFilters = {
    ...defaultFilters,
    propertyStatus: initialStatus,
    listingType: "All" as const,
  };

  const [filters, setFilters] = useState<FilterState>(initialFilters);
  const [appliedFilters, setAppliedFilters] =
    useState<FilterState>(initialFilters);

  const filteredProperties = useMemo(() => {
    if (filteredApiData !== undefined) {
      return normalizeApiProperties(filteredApiData);
    }
    if (appliedFilters.listingType === "All") {
      return properties;
    }
    return properties.filter((property) => property.propertyStatus === appliedFilters.listingType);
  }, [appliedFilters.listingType, filteredApiData, properties]);

  // Every filter change starts again at page 1; paging re-sends the applied filters.
  function applyServerFilter(nextFilters: FilterState, page = 1) {
    void triggerFilterProperties({
      page,
      page_size: PAGE_SIZE,
      city: nextFilters.city || undefined,
      property_type: nextFilters.propertyType || undefined,
      listing_type: listingTypeFromFilter(nextFilters.listingType),
      area: nextFilters.area || undefined,
      state: nextFilters.state || undefined,
      rooms_min: nextFilters.roomsMin || undefined,
      rooms_max: nextFilters.roomsMax || undefined,
      price_min: scaled(nextFilters.priceMinCr, 1e7),
      price_max: scaled(nextFilters.priceMaxCr, 1e7),
      rent_min: scaled(nextFilters.rentMinLakh, 1e5),
      rent_max: scaled(nextFilters.rentMaxLakh, 1e5),
      operational_status: nextFilters.operationalStatus || undefined,
      lease_structure: nextFilters.leaseStructure || undefined,
    });
  }

  useEffect(() => {
    applyServerFilter(initialFilters);
    // this should run once for initial page load filters
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleReset() {
    const nextFilters = {
      ...defaultFilters,
      propertyStatus: appliedFilters.propertyStatus,
      listingType: "All" as const,
    };
    setFilters(nextFilters);
    setAppliedFilters(nextFilters);
    applyServerFilter(nextFilters);
  }

  function handleStatusChange(status: ListingFilterType) {
    const nextFilters = {
      ...filters,
      listingType: status,
      propertyStatus: status === "All" ? filters.propertyStatus : status,
    };
    setFilters(nextFilters);
    setAppliedFilters(nextFilters);
    applyServerFilter(nextFilters);
  }

  function goToPage(page: number) {
    applyServerFilter(appliedFilters, page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const pagination = pageInfo(filteredApiData);
  const total = pagination?.total ?? initialTotal ?? filteredProperties.length;
  // Server-rendered cards stay visible while the client fetch runs.
  const firstLoad = isFiltering && filteredApiData === undefined && properties.length === 0;

  function isLoggedIn(): boolean {
    return localStorage.getItem("preleasehub:isLoggedIn") === "true";
  }

  // "?interest=1" opens the Show Interest form on the property page.
  function openPropertyDetails({ property, interest }: { property: Property; interest: boolean }) {
    router.push(`/property/${property.slug}${interest ? "?interest=1" : ""}`);
  }

  function open(property: Property, interest: boolean) {
    if (!isLoggedIn()) {
      setPendingDetailProperty({ property, interest });
      setAuthOpen(true);
      return;
    }
    openPropertyDetails({ property, interest });
  }

  function handleLoginSuccess() {
    if (!pendingDetailProperty) return;

    openPropertyDetails(pendingDetailProperty);
    setPendingDetailProperty(null);
  }

  function handleShare(property: Property) {
    const detailUrl = `${window.location.origin}/property/${property.slug}`;

    if (navigator.share) {
      navigator.share({ title: property.title, url: detailUrl });
      return;
    }

    navigator.clipboard.writeText(detailUrl);
  }

  return (
    <main className="max-w-[1240px] mx-auto px-4 sm:px-6 py-8 pb-16">
      <FilterBar
        filters={filters}
        onChange={setFilters}
        onApply={(nextFilters) => {
          setAppliedFilters(nextFilters);
          applyServerFilter(nextFilters);
        }}
        onReset={handleReset}
        onStatusChange={handleStatusChange}
      />

      <p className="text-sm text-slate-500 mt-5 mb-4">
        {isFiltering
          ? "Loading properties..."
          : `${total} ${total === 1 ? "property" : "properties"} found`}
      </p>

      {firstLoad ? null : filteredProperties.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 gap-4 text-slate-500">
          <p className="text-base">{emptyMessage}</p>
          <button
            onClick={handleReset}
            className="px-5 py-2.5 text-sm font-semibold border border-slate-200 rounded-lg hover:border-slate-400 hover:text-slate-800 transition-colors cursor-pointer"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProperties.map((property) => (
            <PropertyCard
              key={property.id}
              property={property}
              onViewDetails={(p) => open(p, false)}
              onShowInterest={(p) => open(p, true)}
              onShare={handleShare}
            />
          ))}
        </div>
      )}

      <div className={isFiltering ? "opacity-60" : ""}>
        <Pagination pagination={pagination} onPageChange={goToPage} noun="properties" />
      </div>

      <AuthPopup
        isOpen={authOpen}
        onClose={() => setAuthOpen(false)}
        defaultTab="login"
        onLoginSuccess={handleLoginSuccess}
        redirectToDashboard={false}
      />
    </main>
  );
}
