import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";
import "./responsive-polish.css";
import { ThemeProvider } from "@/components/theme-provider";

const indexingoIcon = "/indexingo-icon.svg?v=4";
const configuredGtmId = process.env.NEXT_PUBLIC_GTM_ID?.trim();
const gtmId = configuredGtmId && /^GTM-[A-Z0-9]+$/.test(configuredGtmId) ? configuredGtmId : undefined;
const ga4Id = process.env.NEXT_PUBLIC_GA4_MEASUREMENT_ID;

export const metadata: Metadata = {
  metadataBase: new URL("https://indexingo.vercel.app"),
  title: {
    default: "Indexingo | URL Indexing & SEO Toolkit",
    template: "%s | Indexingo",
  },
  description:
    "A practical URL indexing and technical SEO toolkit for bulk URL audits, crawlability checks and Google Search Console inspection.",
  applicationName: "Indexingo",
  keywords: [
    "Indexingo",
    "URL indexing",
    "technical SEO",
    "Google Search Console",
    "bulk URL audit",
    "crawlability checker",
  ],
  verification: {
    google: "EmYJSTACL21u_UrovBQhg14B3iTkEvNTrE5_aurLdB8",
    yandex: "894db3d14ab0bbb0",
    other: {
      "msvalidate.01": "6888DA30575A978CAE3E05EFC8501778",
    },
  },
  icons: {
    icon: [{ url: indexingoIcon, type: "image/svg+xml", sizes: "any" }],
    shortcut: [{ url: indexingoIcon, type: "image/svg+xml" }],
    apple: [{ url: indexingoIcon }],
  },
  openGraph: {
    title: "Indexingo | URL Indexing & SEO Toolkit",
    description:
      "URL indexing guidance, technical SEO audits and Google Search Console workflows.",
    type: "website",
    siteName: "Indexingo",
    url: "https://indexingo.vercel.app",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <ThemeProvider>
        {gtmId ? <noscript><iframe src={`https://www.googletagmanager.com/ns.html?id=${gtmId}`} height="0" width="0" style={{ display: "none", visibility: "hidden" }} title="Google Tag Manager" /></noscript> : null}
        {children}
        {gtmId ? <>
          <Script id="google-tag-manager-init" strategy="afterInteractive">{`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtmId}');`}</Script>
        </> : ga4Id ? <>
          <Script id="google-analytics-src" strategy="afterInteractive" src={`https://www.googletagmanager.com/gtag/js?id=${ga4Id}`} />
          <Script id="google-analytics-init" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){window.dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${ga4Id}');`}</Script>
        </> : null}
        <Script id="microsoft-clarity" strategy="afterInteractive">
          {'(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","zlq8ff1s5a");'}
        </Script>
        </ThemeProvider>
      </body>
    </html>
  );
}
