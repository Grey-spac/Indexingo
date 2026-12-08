import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@supabase/supabase-js";
import "./listings.css";

export const revalidate = 30;

export const metadata: Metadata = {
  title: "Backlink Directory",
  description: "Explore community backlink placements reviewed by the Indexingo team.",
  alternates: { canonical: "/backlink-listings" },
  robots: { index: false, follow: true, googleBot: { index: false, follow: true } },
};

type Listing = { id: string; source_url: string; target_url: string; anchor_text: string | null; created_at: string };
type SafeListing = Listing & { sourceHost: string; safeSourceUrl: string; safeTargetUrl: string };

function safePublicUrl(value: unknown): { href: string; host: string } | null {
  if (typeof value !== "string" || value.length > 2048) return null;
  try {
    const parsed = new URL(value);
    if (!["http:", "https:"].includes(parsed.protocol) || parsed.username || parsed.password) return null;
    return { href: parsed.toString(), host: parsed.hostname };
  } catch {
    return null;
  }
}

async function getListings(): Promise<SafeListing[]> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return [];
  try {
    const supabase = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data, error } = await supabase.from("public_backlink_submissions")
      .select("id,source_url,target_url,anchor_text,created_at")
      .in("status", ["approved", "published"])
      .order("created_at", { ascending: false })
      .limit(100);
    if (error) return [];
    return (data || []).flatMap((item) => {
      if (!item || typeof item.id !== "string") return [];
      const source = safePublicUrl(item.source_url);
      const target = safePublicUrl(item.target_url);
      if (!source || !target) return [];
      return [{ ...item, sourceHost: source.host, safeSourceUrl: source.href, safeTargetUrl: target.href }];
    });
  } catch { return []; }
}

export default async function PublicBacklinkListingsPage() {
  const listings = await getListings();
  return <main className="public-listings-page"><div className="public-listings-wrap">
    <header className="public-listings-hero"><span className="listing-eyebrow">INDEXINGO · BACKLINK DIRECTORY</span><h1>Backlink <em>Directory</em></h1>
      <p>Explore community backlink placements reviewed by the Indexingo team. Each listing is checked before it appears in this directory.</p>
      <Link className="listing-submit" href="/backlink-submit">Submit a backlink ↗</Link>
      <div className="listing-count"><strong>{listings.length}</strong><span>Reviewed public backlinks</span></div>
    </header>
    <section className="listing-results" aria-label="Approved backlink pages">
      {listings.length ? listings.map((item,index)=><article className="listing-card" key={item.id}>
        <div className="listing-number" aria-hidden="true">{String(index+1).padStart(2,"0")}</div>
        <div className="listing-content"><span className="listing-status">✓ APPROVED</span><h2><a href={item.safeSourceUrl} target="_blank" rel="ugc nofollow noopener noreferrer">{item.sourceHost}</a></h2>
          <p className="listing-url">{item.safeSourceUrl}</p>{item.anchor_text && <p>Anchor text: <strong>{item.anchor_text}</strong></p>}
          <p className="listing-target">Destination: <a href={item.safeTargetUrl} target="_blank" rel="nofollow noopener noreferrer">{item.safeTargetUrl}</a></p>
        </div>
      </article>) : <div className="listing-empty"><h2>No public backlinks yet</h2><p>Reviewed and published backlink submissions will appear here.</p></div>}
    </section>
    <p className="listing-disclaimer">Directory inclusion helps crawlers discover listed pages, but does not guarantee crawling, indexing, ranking, or SEO improvements by any search engine.</p>
  </div></main>;
}
