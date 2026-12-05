"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import "./publishing.css";

type Item = {
  id: string; user_id: string; category_slug: string; title: string; summary: string; body_markdown: string;
  destination_url: string | null; anchor_text: string; submission_data: Record<string, unknown>; status: string;
  review_note: string | null; created_at: string; submitted_at: string | null;
  publishing_categories?: { name: string; icon: string; publishes_page: boolean; requires_asset: boolean } | null;
};

const statuses = ["all","pending_review","changes_requested","approved","published","rejected","archived"];
const labels: Record<string,string> = { all:"All",pending_review:"Pending review",changes_requested:"Changes requested",approved:"Approved",published:"Published",rejected:"Rejected",archived:"Archived" };

export default function AdminPublishingPage() {
  const [token,setToken] = useState("");
  const [items,setItems] = useState<Item[]>([]);
  const [filter,setFilter] = useState("pending_review");
  const [notes,setNotes] = useState<Record<string,string>>({});
  const [indexable,setIndexable] = useState<Record<string,boolean>>({});
  const [busy,setBusy] = useState("");
  const [error,setError] = useState("");
  const [notice,setNotice] = useState("");

  async function load(accessToken:string, status=filter) {
    const response = await fetch("/api/admin/publishing/submissions?status="+encodeURIComponent(status), { headers:{Authorization:"Bearer "+accessToken}, cache:"no-store" });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Could not load publishing queue.");
    setItems(data.submissions || []);
  }

  useEffect(() => {
    const client = getSupabaseBrowserClient();
    if (!client) return;
    void client.auth.getSession().then(async ({data}) => {
      const accessToken = data.session?.access_token || "";
      setToken(accessToken);
      if (accessToken) try { await load(accessToken); } catch (e) { setError(e instanceof Error ? e.message : "Could not load queue."); }
    });
    const {data} = client.auth.onAuthStateChange(async (_event,session) => {
      const accessToken = session?.access_token || "";
      setToken(accessToken);
      if (accessToken) try { await load(accessToken); } catch (e) { setError(e instanceof Error ? e.message : "Could not load queue."); }
      else setItems([]);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  async function act(item:Item, action:string) {
    if (!token || busy) return;
    setBusy(item.id); setError(""); setNotice("");
    try {
      const response = await fetch("/api/admin/publishing/submissions", {
        method:"PATCH", headers:{"Content-Type":"application/json",Authorization:"Bearer "+token},
        body:JSON.stringify({id:item.id,action,note:notes[item.id] || "",indexable:indexable[item.id] === true})
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Moderation action failed.");
      setNotice(item.title + " — " + (labels[data.submission?.status] || action) + ".");
      await load(token);
    } catch(e) { setError(e instanceof Error ? e.message : "Moderation action failed."); }
    finally { setBusy(""); }
  }

  return <main className="admin-publishing"><div className="admin-publishing-wrap">
    <span className="admin-publishing-eyebrow">INDEXINGO · EDITORIAL CONTROL</span>
    <h1>Publishing <em>Moderation</em></h1>
    <p>Review member submissions, request edits, approve content and publish public pages. Nothing is public before manual approval.</p>
    <Link href="/admin">← Admin control center</Link>
    {error && <p className="admin-publishing-error" role="alert">{error}</p>}
    {notice && <p className="admin-publishing-notice" role="status">{notice}</p>}
    {!token ? <section className="admin-publishing-empty">Administrator sign-in required.</section> : <>
      <div className="admin-publishing-filters">{statuses.map(status=><button key={status} className={filter===status?"active":""} onClick={()=>{setFilter(status);void load(token,status);}}>{labels[status]}</button>)}
        <button className="admin-publishing-refresh" onClick={()=>void load(token)}>↻ Refresh</button>
      </div>
      <div className="admin-publishing-list">
        {items.map(item=><article className="admin-publishing-card" key={item.id}>
          <div className="admin-publishing-card-top"><span>{item.publishing_categories?.name || item.category_slug}</span><b className={"admin-publishing-status status-"+item.status}>{labels[item.status] || item.status}</b></div>
          <h2>{item.title}</h2>
          {item.summary && <p>{item.summary}</p>}
          {item.destination_url && <div className="admin-publishing-destination">Destination: <a href={item.destination_url} target="_blank" rel="noopener noreferrer">{item.destination_url}</a></div>}
          {item.anchor_text && <small>Requested anchor: {item.anchor_text}</small>}
          {item.body_markdown && <details><summary>Preview submitted content</summary><div className="admin-publishing-preview">{item.body_markdown}</div></details>}
          {Object.keys(item.submission_data || {}).length > 0 && <details><summary>Category-specific details</summary><pre>{JSON.stringify(item.submission_data,null,2)}</pre></details>}
          <div className="admin-publishing-meta">Submitted {item.submitted_at ? new Date(item.submitted_at).toLocaleString() : new Date(item.created_at).toLocaleString()} · User {item.user_id.slice(0,8)}…</div>
          <textarea rows={2} value={notes[item.id] || ""} onChange={e=>setNotes(old=>({...old,[item.id]:e.target.value}))} placeholder="Optional review note or rejection reason"/>
          {item.status==="approved" && item.publishing_categories?.publishes_page !== false && <label className="admin-indexable"><input type="checkbox" checked={indexable[item.id]===true} onChange={e=>setIndexable(old=>({...old,[item.id]:e.target.checked}))}/> Allow this published page to be included in the XML sitemap (only if it is canonical and indexable)</label>}
          <div className="admin-publishing-actions">
            {item.status==="pending_review" && <><button disabled={busy===item.id} onClick={()=>void act(item,"approve")}>Approve</button><button disabled={busy===item.id} onClick={()=>void act(item,"request_changes")}>Request changes</button><button className="danger" disabled={busy===item.id} onClick={()=>void act(item,"reject")}>Reject</button></>}
            {item.status==="approved" && <><button disabled={busy===item.id} onClick={()=>void act(item,"publish")}>Publish</button><button className="danger" disabled={busy===item.id} onClick={()=>void act(item,"reject")}>Reject</button></>}
            {item.status==="published" && <><button className="danger" disabled={busy===item.id} onClick={()=>void act(item,"unpublish")}>Unpublish</button><button className="danger" disabled={busy===item.id} onClick={()=>void act(item,"archive")}>Archive</button></>}
            {item.status==="changes_requested" && <><button disabled={busy===item.id} onClick={()=>void act(item,"approve")}>Approve</button><button className="danger" disabled={busy===item.id} onClick={()=>void act(item,"reject")}>Reject</button></>}
            {item.status==="archived" && <button disabled={busy===item.id} onClick={()=>void act(item,"approve")}>Restore to approved</button>}
          </div>
        </article>)}
        {!items.length && <div className="admin-publishing-empty">No submissions in this queue.</div>}
      </div>
    </>}
  </div></main>;
}
