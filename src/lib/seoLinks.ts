// Internal links between SEO pages (landing pages, insights, glossary). One list so footer + "Related" stay in sync.
export const SEO_PAGES = [
  { label: "For Owners", href: "/for-owners" },
  { label: "For Investors", href: "/for-investors" },
  { label: "For Operators", href: "/for-operators" },
  { label: "Hotels for Sale in India", href: "/hotels-for-sale-in-india" },
  { label: "Hotels for Lease in India", href: "/hotels-for-lease-in-india" },
  { label: "Pre-Leased Hotel Investments", href: "/pre-leased-hotel-investments" },
  { label: "Sell Your Hotel", href: "/sell-your-hotel" },
  { label: "Find a Hotel Operator", href: "/find-hotel-operator" },
  { label: "Verification Method", href: "/verification-method" },
  { label: "Insights & Guides", href: "/insights" },
  { label: "Hospitality Glossary", href: "/glossary" },
];

export const relatedTo = (path: string) => SEO_PAGES.filter((l) => l.href !== path);
