import type { Metadata } from "next";
import "./globals.css";
import "./responsive-polish.css";
import "./cookie-consent.css";
import { ThemeProvider } from "@/components/theme-provider";
import CookieConsent from "@/components/cookie-consent";
import AnalyticsConsent from "@/components/analytics-consent";
import StructuredData from "@/components/structured-data";

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://indexingo.vercel.app").replace(/\/$/, "");
const indexingoIcon = "/indexingo-icon.svg?v=4";
const configuredGtmId = process.env.NEXT_PUBLIC_GTM_ID?.trim();
const gtmId = configuredGtmId && /^GTM-[A-Z0-9]+$/.test(configuredGtmId) ? configuredGtmId : undefined;
const ga4Id = process.env.NEXT_PUBLIC_GA4_MEASUREMENT_ID;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Indexingo | URL Indexing & Technical SEO Toolkit", template: "%s | Indexingo" },
  description: "Audit public URLs, review crawlability signals and understand Google Search Console inspection data with Indexingo's practical technical SEO workspace.",
  applicationName: "Indexingo",
  keywords: ["Indexingo", "URL audit", "technical SEO", "Google Search Console", "bulk URL audit", "crawlability checks"],
  alternates: { canonical: "/" },
  verification: {
    google: "EmYJSTACL21u_UrovBQhg14B3iTkEvNTrE5_aurLdB8",
    yandex: "894db3d14ab0bbb0",
    other: { "msvalidate.01": "6888DA30575A978CAE3E05EFC8501778" },
  },
  icons: {
    icon: [{ url: indexingoIcon, type: "image/svg+xml", sizes: "any" }],
    shortcut: [{ url: indexingoIcon, type: "image/svg+xml" }],
    apple: [{ url: indexingoIcon }],
  },
  openGraph: {
    title: "Indexingo | URL Indexing & Technical SEO Toolkit",
    description: "Bulk URL audits, crawlability checks and Google Search Console inspection workflows.",
    type: "website", siteName: "Indexingo", url: siteUrl,
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Indexingo URL indexing and technical SEO toolkit" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Indexingo | URL Indexing & Technical SEO Toolkit",
    description: "Bulk URL audits, crawlability checks and Google Search Console inspection workflows.",
    images: ["/opengraph-image"],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><ThemeProvider>
    <StructuredData />
    {children}
    <AnalyticsConsent gtmId={gtmId} ga4Id={ga4Id} />
    <CookieConsent />
  </ThemeProvider></body></html>;
}
