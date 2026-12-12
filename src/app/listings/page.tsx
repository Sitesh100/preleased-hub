import type { Metadata } from "next";
import ContactFAQ from "@/src/components/contact/Contactfaq";
import ListingPage from "@/src/components/listings/ListingPage";
import { getApprovedProperties } from "@/src/lib/site";

export const metadata: Metadata = {
  title: "Browse Hotel & Resort Listings in India",
  description:
    "Browse hotels, resorts, villas and pre-leased hospitality assets for sale or lease across India. Filter by city, type and transaction.",
  alternates: { canonical: "/listings" },
};

type ListingProps = {
  searchParams: Promise<{ intent?: string | string[] }>;
};

const Listing = async ({ searchParams }: ListingProps) => {
  const rawIntent = (await searchParams).intent;
  const intent = Array.isArray(rawIntent) ? rawIntent[0] : rawIntent;
  const all = await getApprovedProperties();

  return (
    <div>
      <header className="mx-auto max-w-[1240px] px-4 pt-10 sm:px-6">
        <h1 className="font-display text-3xl font-semibold text-slate-900 sm:text-4xl">
          Hospitality properties for sale, lease and investment
        </h1>
        <p className="mt-3 max-w-3xl text-slate-600">
          Explore hotels, resorts, villas and pre-leased hospitality assets across India. Open a property to see its
          details, then use Show Interest and a PreleaseHub relationship manager will contact you.
        </p>
      </header>
      {/* first page is server-rendered so crawlers and slow devices see real listings */}
      <ListingPage
        key={intent ?? "preleased"}
        initialIntent={intent ?? null}
        initialProperties={all.slice(0, 9)}
        initialTotal={all.length}
      />
      <div className="mx-auto max-w-7xl px-6 py-14 md:py-20">
        <ContactFAQ />
      </div>
    </div>
  );
};

export default Listing;
