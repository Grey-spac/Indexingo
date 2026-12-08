import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@supabase/supabase-js";
import "./directory.css";
import { BACKLINK_GROUPS, BACKLINK_SUBMISSION_TYPES } from "@/lib/backlink-types";

export const revalidate = 60;

type Listing = { id: string; source_url: string; target_url: string; anchor_text: string | null; created_at: string };
type SafeListing = Listing & { sourceHost: string; safeSourceUrl: string; safeTargetUrl: string };

export const metadata: Metadata = {
  title: "Backlink Directory",
  description: "Explore community backlink placements reviewed by the Indexingo team.",
  alternates: { canonical: "/directory" },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true } },
};

function safeUrl(value: unknown) {
  if (typeof value !== "string" || value.length > 2048) return null;
  try {
    const url = new URL(value);
    if (!["http:", "https:"].includes(url.protocol) || url.username || url.password) return null;
    return { href: url.toString(), host: url.hostname };
  } catch { return null; }
}

async function getPublishedListings(): Promise<SafeListing[]> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return [];
  try {
    const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data, error } = await db.from("public_backlink_submissions")
      .select("id,source_url,target_url,anchor_text,created_at")
      .eq("status", "published")
      .order("created_at", { ascending: false })
      .limit(100);
    if (error) return [];
    return (data || []).flatMap((row) => {
      const source = safeUrl(row.source_url), target = safeUrl(row.target_url);
      return source && target ? [{ ...row, sourceHost: source.host, safeSourceUrl: source.href, safeTargetUrl: target.href }] : [];
    });
  } catch { return []; }
}

export default async function DirectoryPage() {
  const listings = await getPublishedListings();
  const submissionGroups = BACKLINK_GROUPS.map(group => ({ ...group, types: BACKLINK_SUBMISSION_TYPES.filter(type => type.group === group.id) }));
  return <main className="directory-page"><div className="directory-wrap">
    <header className="directory-hero">
      <span className="directory-eyebrow">INDEXINGO · BACKLINK DIRECTORY</span>
      <h1>Backlink <em>Directory</em></h1>
      <p>Explore community backlink placements reviewed by the Indexingo team. Each listing is checked before it appears in this directory.</p>
      <Link className="directory-submit" href="/backlink-submit">Submit a backlink ↗</Link>
      <div className="directory-count"><strong>{listings.length}</strong><span>Reviewed public backlinks</span></div>
    </header>
    <section className="directory-results" aria-label="Published backlink listings">
      {listings.length ? listings.map((item,index) => <article className="directory-card" key={item.id}>
        <span className="directory-number">{String(index+1).padStart(2,"0")}</span>
        <div className="directory-card-content">
          <span className="directory-status">✓ PUBLISHED · REVIEWED</span>
          <h2><Link href={"/directory/" + encodeURIComponent(item.id)}>{item.sourceHost}</Link></h2>
          <p><a href={item.safeSourceUrl} target="_blank" rel="ugc nofollow noopener noreferrer">Visit source page ↗</a></p>
          {item.anchor_text && <p>Anchor text: <strong>{item.anchor_text}</strong></p>}
          <p className="directory-target">Destination: <a href={item.safeTargetUrl} target="_blank" rel="nofollow noopener noreferrer">{item.safeTargetUrl}</a></p>
        </div>
      </article>) : <div className="directory-empty"><span className="directory-empty-mark">✦</span><h2>No public backlinks yet</h2><p>Reviewed and published backlink submissions will appear here.</p><Link href="/backlink-submit">Submit the first backlink ↗</Link></div>}
    </section>
    <section className="directory-types" aria-labelledby="directory-types-title"><div><span className="directory-eyebrow">CREATE YOUR LISTING</span><h2 id="directory-types-title">Choose a backlink <em>submission type</em></h2><p>Select a relevant placement type to open its dedicated submission form.</p></div><div className="directory-type-groups">{submissionGroups.map(group => <details className="directory-type-group" key={group.id}><summary>{group.label}<span>{group.types.length} types</span></summary><div className="directory-type-links">{group.types.map(type => <Link key={type.id} href={"/backlink-submit?type="+type.id}>{type.label}<span>↗</span></Link>)}</div></details>)}</div></section>
    <p className="directory-disclaimer">Directory inclusion does not guarantee crawling, indexing, rankings or SEO improvements. External links are user-generated and carry appropriate link attributes.</p>
  </div></main>;
}
