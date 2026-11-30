import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "GREY IndexPilot AI",
  description: "Bulk URL technical SEO audits and indexing readiness workspace.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
