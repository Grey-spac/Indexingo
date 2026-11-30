import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Indexingo | URL Intelligence & Technical SEO",
  description: "Check URL health, review crawl signals, and organise technical SEO findings with Indexingo.",
  applicationName: "Indexingo",
  keywords: ["Indexingo", "URL audit", "technical SEO", "crawl readiness", "indexing checks"],
  openGraph: {
    title: "Indexingo | URL Intelligence",
    description: "A clear workspace for URL health and technical SEO checks.",
    type: "website",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
