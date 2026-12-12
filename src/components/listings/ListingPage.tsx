"use client";

import PropertyBrowser from "@/src/components/listings/PropertyBrowser";
import type { Property } from "@/src/types/property";

interface ListingPageProps {
  initialIntent?: string | null;
  initialProperties?: Property[];
  initialTotal?: number;
}

export default function ListingPage({ initialIntent = null, initialProperties, initialTotal }: ListingPageProps) {
  return (
    <PropertyBrowser
      source="listings"
      initialIntent={initialIntent}
      properties={initialProperties}
      initialTotal={initialTotal}
    />
  );
}
