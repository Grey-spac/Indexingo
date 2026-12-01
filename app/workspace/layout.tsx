import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Bulk URL Audit & Search Console Workspace",
  description: "Audit public backlink URLs in bulk, review technical crawlability signals and inspect Google index data for Search Console properties you manage.",
  alternates: { canonical: "/workspace" },
  openGraph: {
    title: "Indexingo URL Audit Workspace",
    description: "Bulk URL technical audits and Google Search Console inspection in one workspace.",
    url: "/workspace",
    type: "website",
  },
};

export default function WorkspaceLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
