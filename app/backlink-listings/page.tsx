import type { Metadata } from "next";
import Link from "next/link";
import "./listings.css";

export const metadata: Metadata = {
  title: "Public Backlink Listings | Indexingo",
  description: "Browse backlink pages reviewed and approved by the Indexingo team.",
  alternates: { canonical: "/backlink-listings" },
};

type Listing = { id: string; source_url: string; target_url: string; anchor_text: string | null; created_at: string };

async function getListings(): Promise<Listing[]> {
  const base = (process.env.NEXT_PUBLIC_SITE_URL || "https://indexingo.vercel.app").replace(/\/$/, "");
  try {
    const response = await fetch(base + "/api/public-backlinks", { cache: "no-store" });
    if (!response.ok) return [];
    const data = await response.json();
    return data.listings || [];
  } catch { return []; }
}

export default async function PublicBacklinkListingsPage() {
  const listings = await getListings();
  return <main className="public-listings-page"><div className="public-listings-wrap">
    <header className="public-listings-hero"><span className="listing-eyebrow">INDEXINGO · COMMUNITY DIRECTORY</span><h1>Public Backlink <em>Listings</em></h1>
      <p>Browse backlink source pages submitted by Indexingo members and approved and published after moderation. Approved or published submissions appear in this public directory.</p>
      <Link className="listing-submit" href="/backlink-submit">Submit a backlink for review ↗</Link>
      <div className="listing-count"><strong>{listings.length}</strong><span>Approved public listings</span></div>
    </header>
    <section className="listing-results" aria-label="Approved backlink pages">
      {listings.length ? listings.map((item,index)=><article className="listing-card" key={item.id}>
        <div className="listing-number">{String(index+1).padStart(2,"0")}</div>
        <div className="listing-content"><span className="listing-status">✓ APPROVED</span><h2><a href={item.source_url} target="_blank" rel="ugc nofollow noopener noreferrer">{new URL(item.source_url).hostname}</a></h2>
          <p className="listing-url">{item.source_url}</p>{item.anchor_text && <p>Anchor text: <strong>{item.anchor_text}</strong></p>}
          <p className="listing-target">Destination: <a href={item.target_url} target="_blank" rel="nofollow noopener noreferrer">{item.target_url}</a></p>
        </div>
      </article>) : <div className="listing-empty"><h2>No approved listings yet</h2><p>Approved backlink submissions will appear here after administrator review.</p></div>}
    </section>
    <p className="listing-disclaimer">Directory inclusion helps crawlers discover listed pages, but does not guarantee crawling, indexing, ranking, or SEO improvements by any search engine.</p>
  </div></main>;
}
