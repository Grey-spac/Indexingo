"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import "./submit.css";

type Field = { key: string; label: string; type: string; required?: boolean };
type Category = { slug: string; name: string; description: string; icon: string; requires_asset: boolean; field_schema: Field[] };
type Submission = { id: string; title: string; category_slug: string; status: string; created_at: string; review_note?: string | null };

const statusLabel: Record<string, string> = {
  draft: "Draft", pending_review: "Pending review", changes_requested: "Changes requested",
  approved: "Approved", rejected: "Rejected", published: "Published", archived: "Archived"
};

export default function BacklinkSubmitPage() {
  const [token, setToken] = useState("");
  const [categories, setCategories] = useState<Category[]>([]);
  const [categorySlug, setCategorySlug] = useState("");
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [destinationUrl, setDestinationUrl] = useState("");
  const [anchorText, setAnchorText] = useState("");
  const [values, setValues] = useState<Record<string, string>>({});
  const [file, setFile] = useState<File | null>(null);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const category = useMemo(() => categories.find(item => item.slug === categorySlug) || null, [categories, categorySlug]);

  async function loadSubmissions(accessToken: string) {
    const response = await fetch("/api/publishing/submissions", { headers: { Authorization: "Bearer " + accessToken }, cache: "no-store" });
    if (!response.ok) return;
    const data = await response.json();
    setSubmissions(data.submissions || []);
  }

  useEffect(() => {
    fetch("/api/publishing/categories").then(r => r.json()).then(data => {
      const available = (data.categories || []) as Category[];
      setCategories(available);
      setCategorySlug(available[0]?.slug || "");
    }).catch(() => setError("Could not load submission categories."));
    const client = getSupabaseBrowserClient();
    if (!client) return;
    void client.auth.getSession().then(({ data }) => {
      const accessToken = data.session?.access_token || "";
      setToken(accessToken);
      if (accessToken) void loadSubmissions(accessToken);
    });
    const { data } = client.auth.onAuthStateChange((_event, session) => {
      const accessToken = session?.access_token || "";
      setToken(accessToken);
      if (accessToken) void loadSubmissions(accessToken);
      else setSubmissions([]);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  function updateValue(key: string, value: string) {
    setValues(current => ({ ...current, [key]: value }));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token) { setError("Sign in before submitting content."); return; }
    if (!category) { setError("Choose a publishing category."); return; }
    if (category.requires_asset && !file) { setError("This category requires an image, PDF or presentation file."); return; }
    setBusy(true); setError(""); setMessage("");
    try {
      const bodyMarkdown = values.body || values.answer || values.business_description || values.listing_description || values.editorial_note || "";
      const response = await fetch("/api/publishing/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + token },
        body: JSON.stringify({
          categorySlug, title, summary, destinationUrl, anchorText,
          bodyMarkdown, submissionData: values
        })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not save submission.");
      const submissionId = result.submission.id;

      if (file) {
        const form = new FormData();
        form.append("file", file);
        const upload = await fetch("/api/publishing/submissions/" + submissionId + "/assets", {
          method: "POST", headers: { Authorization: "Bearer " + token }, body: form
        });
        const uploadResult = await upload.json();
        if (!upload.ok) throw new Error(uploadResult.error || "File upload failed. Your draft has been saved.");
      }

      const send = await fetch("/api/publishing/submissions/" + submissionId + "/submit", {
        method: "POST", headers: { Authorization: "Bearer " + token }
      });
      const sent = await send.json();
      if (!send.ok) throw new Error(sent.error || "Your draft could not enter review.");
      setMessage("Submitted successfully. Your content is now pending manual admin review and will not be public until approved and published.");
      setTitle(""); setSummary(""); setDestinationUrl(""); setAnchorText(""); setValues({}); setFile(null);
      const fileInput = document.getElementById("publishing-file") as HTMLInputElement | null;
      if (fileInput) fileInput.value = "";
      await loadSubmissions(token);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Submission failed.");
    } finally { setBusy(false); }
  }

  return <main className="backlink-submit-page"><div className="backlink-submit-wrap">
    <span className="submit-eyebrow">INDEXINGO · PUBLISHING STUDIO</span>
    <h1>Create a backlink <em>submission</em></h1>
    <p>Choose a publishing format, add useful original content and submit it for manual editorial review. Approved submissions are published as public Indexingo pages.</p>
    {!token ? <section className="submit-card"><h2>Sign in required</h2><p>You need an Indexingo account to submit content.</p><Link href="/account?next=%2Fbacklink-submit">Sign in or create account ↗</Link></section> : <>
      <form className="submit-card publishing-form" onSubmit={submit}>
        <label>SUBMISSION CATEGORY
          <select value={categorySlug} onChange={event => { setCategorySlug(event.target.value); setValues({}); setFile(null); }}>
            {categories.map(item => <option value={item.slug} key={item.slug}>{item.name}</option>)}
          </select>
          {category && <small>{category.description}</small>}
        </label>
        <label>CONTENT TITLE<input required minLength={3} maxLength={180} value={title} onChange={event => setTitle(event.target.value)} placeholder="Write a clear, descriptive title"/></label>
        <label>SHORT SUMMARY<textarea rows={3} maxLength={500} value={summary} onChange={event => setSummary(event.target.value)} placeholder="Explain what readers will learn or find on this page."/></label>
        <label>DESTINATION WEBSITE URL <small>Optional, but required if you want a contextual link included.</small><input type="url" value={destinationUrl} onChange={event => setDestinationUrl(event.target.value)} placeholder="https://yourwebsite.com/relevant-page"/></label>
        <label>REQUESTED ANCHOR TEXT <small>Optional · maximum 300 characters</small><input maxLength={300} value={anchorText} onChange={event => setAnchorText(event.target.value)} placeholder="Relevant descriptive anchor text"/></label>
        {category?.field_schema?.map(field => <label key={field.key}>{field.label?.toUpperCase() || field.key.toUpperCase()}{field.required ? " *" : ""}
          {field.type === "textarea" || field.type === "richtext" ? <textarea required={Boolean(field.required)} rows={field.type === "richtext" ? 9 : 4} value={values[field.key] || ""} onChange={event => updateValue(field.key, event.target.value)} placeholder={"Enter " + (field.label || field.key).toLowerCase()}/> :
          <input required={Boolean(field.required)} type={field.type === "url" ? "url" : "text"} value={values[field.key] || ""} onChange={event => updateValue(field.key, event.target.value)} placeholder={"Enter " + (field.label || field.key).toLowerCase()}/>}
        </label>)}
        {category?.requires_asset && <label>UPLOAD REQUIRED FILE <small>JPG, PNG, WebP, GIF, PDF, PPT or PPTX · maximum 50 MB</small><input id="publishing-file" type="file" required accept="image/jpeg,image/png,image/webp,image/gif,application/pdf,application/vnd.ms-powerpoint,application/vnd.openxmlformats-officedocument.presentationml.presentation" onChange={event => setFile(event.target.files?.[0] || null)}/></label>}
        <div className="publishing-review-note"><strong>Manual review:</strong> Your submission stays private while pending. Admin approval is required before a public page is created.</div>
        <button disabled={busy || !category}>{busy ? "Submitting for review…" : "Submit for admin approval →"}</button>
        {error && <p className="submit-error" role="alert">{error}</p>}
        {message && <p className="submit-success" role="status">{message}</p>}
      </form>
      <section className="my-submissions"><div className="my-submissions-heading"><h2>My recent submissions</h2><button type="button" onClick={() => void loadSubmissions(token)}>Refresh</button></div>
        {submissions.length ? submissions.map(item => <article key={item.id}><div><strong>{item.title}</strong><small>{categories.find(c => c.slug === item.category_slug)?.name || item.category_slug} · {new Date(item.created_at).toLocaleDateString()}</small>{item.review_note && <p>{item.review_note}</p>}</div><span className={"submission-pill status-" + item.status}>{statusLabel[item.status] || item.status}</span></article>) : <p className="submissions-empty">Your submissions will appear here after you submit your first item.</p>}
      </section>
    </>}
    <Link className="submit-back" href="/backlink-listings">Browse published community pages ↗</Link>
  </div></main>;
}
