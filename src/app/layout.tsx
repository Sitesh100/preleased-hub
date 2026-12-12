import type { Metadata } from "next";
import { Fraunces, Geist } from "next/font/google";
import "./globals.css";
import Navbar from "../components/shared/Navbar";
import Footer from "../components/shared/Footer";
import Providers from "../components/providers";
import { Toaster } from "sonner";
import Script from "next/script";
import JsonLd from "../components/seo/JsonLd";
import logo from "../assets/logo/logo.png";
import { CONTACT_EMAIL, SITE_DESCRIPTION, SITE_META_DESCRIPTION, SITE_NAME, SITE_URL, SOCIAL_LINKS } from "../lib/site";

const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

// Geist for interface text, Fraunces (variable, optical sizing) for display headings.
const geist = Geist({ variable: "--font-geist", subsets: ["latin"] });
const fraunces = Fraunces({ variable: "--font-fraunces", subsets: ["latin"], axes: ["opsz"] });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "PreleaseHub – Hotels & Resorts for Sale and Lease in India",
    template: "%s | PreleaseHub",
  },
  description: SITE_META_DESCRIPTION,
  applicationName: SITE_NAME,
  alternates: { canonical: "/" },
  openGraph: { type: "website", siteName: SITE_NAME, locale: "en_IN", url: "/" },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true },
  verification: process.env.NEXT_PUBLIC_GSC_VERIFICATION ? { google: process.env.NEXT_PUBLIC_GSC_VERIFICATION } : undefined,
};

const organization = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: SITE_NAME,
  url: SITE_URL,
  logo: `${SITE_URL}${logo.src}`,
  email: CONTACT_EMAIL,
  description: SITE_DESCRIPTION,
  areaServed: "IN",
  sameAs: SOCIAL_LINKS,
};
const website = { "@context": "https://schema.org", "@type": "WebSite", name: SITE_NAME, url: SITE_URL };

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${geist.variable} ${fraunces.variable} h-full antialiased`}>
      <body className={`${geist.className} relative min-h-full flex flex-col`}>
        <JsonLd data={organization} />
        <JsonLd data={website} />
        {GA_ID && (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
            <Script id="ga4" strategy="afterInteractive">
              {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_ID}');`}
            </Script>
          </>
        )}
        <Providers>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <Toaster position="top-right" richColors />
        </Providers>
      </body>
    </html>
  );
}
