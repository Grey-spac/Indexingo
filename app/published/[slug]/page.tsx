import type { Metadata } from "next";
import "../published.css";
import { notFound } from "next/navigation";
import { createClient } from "@supabase/supabase-js";

type PageData = {
  id: string; submission_id: string; title: string; slug: string; summary: string; body_markdown: string;
  category_slug: string; destination_url: string | null; anchor_text: string; outbound_rel: string;
  seo_title: string; meta_description: string; canonical_url: string | null; robots_index: boolean; robots_follow: boolean; published_at: string;
};

function client() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error("Publishing service is not configured.");
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

async function getPage(slug: string): Promise<PageData | null> {
  const { data } = await client().from("published_pages").select("*").eq("slug", slug).eq("status", "published").maybeSingle();
  return (data as PageData | null) || null;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const page = await getPage(slug);
  if (!page) return { title: "Page not found | Indexingo", robots: { index: false, follow: false } };
  return {
    title: page.seo_title || page.title,
    description: page.meta_description || page.summary,
    alternates: page.canonical_url ? { canonical: page.canonical_url } : undefined,
    robots: { index: page.robots_index, follow: page.robots_follow },
    openGraph: { title: page.seo_title || page.title, description: page.meta_description || page.summary, type: "article" }
  };
}

export default async function PublishedContentPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = await getPage(slug);
  if (!page) notFound();
  const db = client();
  const [{ data: assets }, { data: links }, { data: comments }] = await Promise.all([
    db.from("publishing_assets").select("id,file_name,mime_type,storage_bucket,storage_path").eq("submission_id", page.submission_id).limit(5),
    db.from("published_page_links").select("destination_url,anchor_text,rel_attributes").eq("page_id", page.id),
    db.from("published_page_comments").select("id,content,created_at").eq("page_id", page.id).eq("status", "approved").order("created_at", { ascending: true }).limit(100)
  ]);
  const media = await Promise.all((assets || []).map(async asset => {
    const { data } = await db.storage.from(asset.storage_bucket).createSignedUrl(asset.storage_path, 60 * 60);
    return { ...asset, url: data?.signedUrl || "" };
  }));
  const paragraphs = (page.body_markdown || "").split(/\n{2,}/).map(value => value.trim()).filter(Boolean);
  const rel = page.outbound_rel || "ugc nofollow";
  const primaryLink = page.destination_url ? { destination_url: page.destination_url, anchor_text: page.anchor_text, rel_attributes: rel } : null;
  const allLinks = [...(primaryLink ? [primaryLink] : []), ...(links || [])];

  return <main className="published-content-page"><article className="published-content-wrap">
    <div className="published-content-eyebrow">{page.category_slug.replace(/-/g, " ").toUpperCase()} · INDEXINGO COMMUNITY</div>
    <h1>{page.title}</h1>
    {page.summary && <p className="published-content-summary">{page.summary}</p>}
    <div className="published-content-meta">Published {new Date(page.published_at).toLocaleDateString("en-IN", { dateStyle: "long" })}</div>
    {media.length > 0 && <section className="published-media">{media.map(asset => asset.url ? <div key={asset.id}>
      {asset.mime_type.startsWith("image/") ? <img src={asset.url} alt={page.title}/> : <a href={asset.url} target="_blank" rel="noopener noreferrer">{asset.file_name} · Open document</a>}
    </div> : null)}</section>}
    <div className="published-content-body">{paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)}</div>
    {allLinks.length > 0 && <section className="published-reference"><h2>Related website</h2>{allLinks.map((link, index) => <p key={index}><a href={link.destination_url} target="_blank" rel={link.rel_attributes || "ugc nofollow"}>{link.anchor_text || new URL(link.destination_url).hostname}</a></p>)}</section>}
    {comments && comments.length > 0 && <section className="published-comments"><h2>Community discussion</h2>{comments.map(comment => <div key={comment.id}><p>{comment.content}</p><small>{new Date(comment.created_at).toLocaleDateString("en-IN")}</small></div>)}</section>}
    <footer className="published-content-footer">Community content is reviewed before publication. Links are editorially moderated and do not guarantee search engine indexing or ranking outcomes.</footer>
  </article></main>;
}
