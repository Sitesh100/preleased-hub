"use client";

import PropertyBrowser from "@/src/components/listings/PropertyBrowser";

interface ListingPageProps {
  initialIntent?: string | null;
}

export default function ListingPage({ initialIntent = null }: ListingPageProps) {
  return <PropertyBrowser source="listings" initialIntent={initialIntent} />;
}
