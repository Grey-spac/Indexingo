import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";

const indexingoIcon = "/indexingo-icon.svg?v=4";

export const metadata: Metadata = {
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
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        {children}
        <Script id="microsoft-clarity" strategy="afterInteractive">
          {'(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","zlq8ff1s5a");'}
        </Script>
      </body>
    </html>
  );
}