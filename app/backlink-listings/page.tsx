import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@supabase/supabase-js";
import "./listings.css";

export const revalidate = 30;

type Listing = { id: string; source_url: string; target_url: string; anchor_text: string | null; created_at: string; backlink_type?: string | null; backlink_category?: string | null; submission_content?: string | null };
type SafeListing = Listing & { sourceHost: string; safeSourceUrl: string; safeTargetUrl: string };
type Props = { searchParams: Promise<{ item?: string }> };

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

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { item } = await searchParams;
  if (item) {
    const listing = await getPublishedListing(item);
    if (!listing) return { title: "Backlink listing not found", robots: { index: false, follow: false } };
    const host = new URL(listing.source_url).hostname;
    return { title: "Backlink placement on " + host, description: "Reviewed community backlink listing for " + host + ". View source and destination details on Indexingo.", alternates: { canonical: "/backlink-listings?item=" + encodeURIComponent(item) }, robots: { index: true, follow: true } };
  }
  return { title: "Backlink Directory", description: "Explore community backlink placements reviewed by the Indexingo team.", alternates: { canonical: "/backlink-listings" }, robots: { index: true, follow: true, googleBot: { index: true, follow: true } } };
}

async function getPublishedListing(id: string): Promise<SafeListing | null> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key || !/^[0-9a-f-]{36}$/i.test(id)) return null;
  try {
    const supabase = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data, error } = await supabase.from("public_backlink_submissions")
      .select("id,source_url,target_url,anchor_text,created_at,backlink_type,backlink_category,submission_content")
      .eq("id", id).eq("status", "published").maybeSingle();
    if (error || !data) return null;
    const source = safePublicUrl(data.source_url), target = safePublicUrl(data.target_url);
    if (!source || !target) return null;
    return { ...data, sourceHost: source.host, safeSourceUrl: source.href, safeTargetUrl: target.href };
  } catch { return null; }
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

export default async function PublicBacklinkListingsPage({ searchParams }: Props) {
  const { item } = await searchParams;
  if (item) {
    const detail = await getPublishedListing(item);
    if (!detail) notFound();
    const plain = (detail.submission_content || "").replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/\\s+/g, " ").trim().slice(0, 1800);
    return <main className="public-listings-page"><div className="public-listings-wrap">
      <header className="public-listings-hero"><span className="listing-eyebrow">INDEXINGO · MODERATED SUBMISSION</span><h1>Backlink <em>placement</em></h1>
        <p>This public record describes a community-submitted backlink placement. Publication confirms moderation on Indexingo; it does not guarantee that a third-party page remains live or is indexed by a search engine.</p>
        <Link className="listing-submit" href="/backlink-listings">← Back to directory</Link>
      </header>
      <article className="listing-card listing-detail-card"><div className="listing-content">
        <span className="listing-status">✓ PUBLISHED AFTER REVIEW</span><h2>{detail.sourceHost}</h2>
        <p>Backlink type: <strong>{detail.backlink_type || detail.backlink_category || "Community submission"}</strong></p>
        <p>Source page: <a href={detail.safeSourceUrl} target="_blank" rel="ugc nofollow noopener noreferrer">{detail.safeSourceUrl}</a></p>
        <p>Destination page: <a href={detail.safeTargetUrl} target="_blank" rel="nofollow noopener noreferrer">{detail.safeTargetUrl}</a></p>
        {detail.anchor_text && <p>Anchor text: <strong>{detail.anchor_text}</strong></p>}
        {plain && <section className="listing-submitted-content"><h3>Submitted context</h3><p>{plain}</p></section>}
        <p className="listing-disclaimer">External links are user-generated and marked with appropriate link attributes. Indexingo cannot guarantee external availability, crawling, indexing, rankings or SEO outcomes.</p>
      </div></article>
    </div></main>;
  }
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
        <div className="listing-content"><span className="listing-status">✓ APPROVED</span><h2><Link href={"/backlink-listings?item=" + encodeURIComponent(item.id)}>{item.sourceHost}</Link></h2>
          <p className="listing-url"><a href={item.safeSourceUrl} target="_blank" rel="ugc nofollow noopener noreferrer">Visit source page ↗</a></p>{item.anchor_text && <p>Anchor text: <strong>{item.anchor_text}</strong></p>}
          <p className="listing-target">Destination: <a href={item.safeTargetUrl} target="_blank" rel="nofollow noopener noreferrer">{item.safeTargetUrl}</a></p>
        </div>
      </article>) : <div className="listing-empty"><h2>No public backlinks yet</h2><p>Reviewed and published backlink submissions will appear here.</p></div>}
    </section>
    <p className="listing-disclaimer">Directory inclusion helps crawlers discover listed pages, but does not guarantee crawling, indexing, ranking, or SEO improvements by any search engine.</p>
  </div></main>;
}
