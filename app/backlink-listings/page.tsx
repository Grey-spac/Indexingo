import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@supabase/supabase-js";
import "./listings.css";

export const metadata: Metadata = {
  title: "Published Community Content | Indexingo",
  description: "Browse original articles, profiles, business listings and resources reviewed by the Indexingo editorial team.",
  alternates: { canonical: "/backlink-listings" },
};

type Listing = { id:string; title:string; slug:string; summary:string; category_slug:string; destination_url:string|null; anchor_text:string; published_at:string };

async function getListings(): Promise<Listing[]> {
  const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if(!url||!key) return [];
  const db=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
  const {data}=await db.from("published_pages")
    .select("id,title,slug,summary,category_slug,destination_url,anchor_text,published_at")
    .eq("status","published").order("published_at",{ascending:false}).limit(100);
  return (data||[]) as Listing[];
}

export default async function PublicBacklinkListingsPage() {
  const listings=await getListings();
  return <main className="public-listings-page"><div className="public-listings-wrap">
    <header className="public-listings-hero"><span className="listing-eyebrow">INDEXINGO · PUBLISHED LIBRARY</span><h1>Community <em>Publishing</em></h1>
      <p>Explore useful public pages submitted by Indexingo members and published only after manual editorial review.</p>
      <Link className="listing-submit" href="/backlink-submit">Create a submission ↗</Link>
      <div className="listing-count"><strong>{listings.length}</strong><span>Published pages</span></div>
    </header>
    <section className="listing-results" aria-label="Published community content">
      {listings.length ? listings.map((item,index)=><article className="listing-card" key={item.id}>
        <div className="listing-number">{String(index+1).padStart(2,"0")}</div>
        <div className="listing-content"><span className="listing-status">{item.category_slug.replace(/-/g," ").toUpperCase()} · PUBLISHED</span>
          <h2><Link href={"/published/"+item.slug}>{item.title}</Link></h2>
          {item.summary&&<p>{item.summary}</p>}
          <p className="listing-url">Published {new Date(item.published_at).toLocaleDateString("en-IN")}</p>
          {item.destination_url&&<p className="listing-target">Related website: <a href={item.destination_url} target="_blank" rel="ugc nofollow noopener noreferrer">{item.anchor_text||new URL(item.destination_url).hostname}</a></p>}
        </div>
      </article>) : <div className="listing-empty"><h2>No published pages yet</h2><p>Approved and published community content will appear here.</p></div>}
    </section>
    <p className="listing-disclaimer">Publication and sitemap inclusion do not guarantee crawling, indexing, ranking or SEO improvements by any search engine.</p>
  </div></main>;
}
