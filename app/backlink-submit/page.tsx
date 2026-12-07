"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { BACKLINK_GROUPS, BACKLINK_TYPES, countWords } from "@/lib/backlink-types";
import "./submit.css";

export default function BacklinkSubmitPage() {
  const [token, setToken] = useState("");
  const [source, setSource] = useState("");
  const [target, setTarget] = useState("");
  const [anchor, setAnchor] = useState("");
  const [typeId, setTypeId] = useState(BACKLINK_TYPES[0].id);
  const [content, setContent] = useState("");
  const [typeSearch, setTypeSearch] = useState("");
  const visibleGroups = BACKLINK_GROUPS.map(group => ({ ...group, types: BACKLINK_TYPES.filter(item => item.group === group.id && item.label.toLowerCase().includes(typeSearch.toLowerCase())) })).filter(group => group.types.length);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const selectedType = useMemo(() => BACKLINK_TYPES.find(item => item.id === typeId) || BACKLINK_TYPES[0], [typeId]);
  const words = countWords(content);

  useEffect(() => {
    const client = getSupabaseBrowserClient();
    if (!client) return;
    void client.auth.getSession().then(({ data }) => setToken(data.session?.access_token || ""));
    const { data } = client.auth.onAuthStateChange((_event, session) => setToken(session?.access_token || ""));
    return () => data.subscription.unsubscribe();
  }, []);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!token) { setError("Please sign in first."); return; }
    if (words > selectedType.maxWords) { setError("This backlink type allows up to " + selectedType.maxWords + " words."); return; }
    if (selectedType.contentRequired && !content.trim()) { setError("Please add the " + selectedType.contentLabel.toLowerCase() + "."); return; }
    setBusy(true); setError(""); setMessage("");
    try {
      const response = await fetch("/api/public-backlinks", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + token },
        body: JSON.stringify({ sourceUrl: source, targetUrl: target, anchorText: anchor, backlinkType: typeId, content }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Submission failed.");
      setMessage("Your " + selectedType.label.toLowerCase() + " submission is now in the administrator review queue.");
      setSource(""); setTarget(""); setAnchor(""); setContent("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Submission failed.");
    } finally { setBusy(false); }
  }

  return (
    <main className="backlink-submit-page">
      <div className="backlink-submit-wrap">
        <span className="submit-eyebrow">INDEXINGO · COMMUNITY SUBMISSION</span>
        <h1>Submit a backlink <em>for review</em></h1>
        <p>Choose the exact backlink type, add the public source and destination URLs, and provide content within the type-specific word limit. Every submission is reviewed before publication.</p>
        {!token ? (
          <section className="submit-card"><h2>Sign in required</h2><p>You need an Indexingo account to submit a backlink.</p><Link href="/account?next=%2Fbacklink-submit">Sign in or create account ↗</Link></section>
        ) : (
          <form className="submit-card" onSubmit={submit}>
            <section className="backlink-type-picker" aria-label="Choose backlink type">
              <label htmlFor="backlink-type-search">FIND YOUR BACKLINK TYPE</label>
              <input id="backlink-type-search" type="search" value={typeSearch} onChange={event => setTypeSearch(event.target.value)} placeholder="Search 60 backlink types…" />
              <p className="submit-type-guidance">Choose one of the 60 individual submission types below.</p>
              {visibleGroups.map(group => (
                <details className="backlink-type-group" key={group.id} open={Boolean(typeSearch) || group.id === selectedType.group}>
                  <summary>{group.label}<span>{group.types.length} types</span></summary>
                  <div className="backlink-type-options">
                    {group.types.map(item => (
                      <button type="button" key={item.id} className={typeId === item.id ? "selected" : ""} aria-pressed={typeId === item.id} onClick={() => { setTypeId(item.id); setContent(""); }}>
                        <span>{item.label}</span><small>Up to {item.maxWords.toLocaleString()} words</small>
                      </button>
                    ))}
                  </div>
                </details>
              ))}
            </section>
            <p className="submit-type-guidance">{selectedType.contentLabel}: {selectedType.contentRequired ? "required" : "optional"} · Maximum {selectedType.maxWords.toLocaleString()} words</p>
            <label>BACKLINK SOURCE PAGE<input type="url" required maxLength={2048} value={source} onChange={event => setSource(event.target.value)} placeholder="https://publisher.example/page" /></label>
            <label>YOUR DESTINATION PAGE<input type="url" required maxLength={2048} value={target} onChange={event => setTarget(event.target.value)} placeholder="https://yourwebsite.com/page" /></label>
            <label>ANCHOR TEXT <small>Optional</small><input maxLength={300} value={anchor} onChange={event => setAnchor(event.target.value)} placeholder="Text used in the backlink" /></label>
            <label>{selectedType.contentLabel.toUpperCase()} {selectedType.contentRequired ? "" : "(OPTIONAL)"}
              <textarea value={content} onChange={event => setContent(event.target.value)} maxLength={Math.max(2000, selectedType.maxWords * 30)} rows={8} placeholder={"Enter your " + selectedType.contentLabel.toLowerCase() + " here..."} />
            </label>
            <div className={"submit-word-count" + (words > selectedType.maxWords ? " over-limit" : "")}>{words.toLocaleString()} / {selectedType.maxWords.toLocaleString()} words</div>
            <button disabled={busy || words > selectedType.maxWords || (selectedType.contentRequired && !content.trim())}>{busy ? "Submitting…" : "Submit for admin approval →"}</button>
            {error && <p className="submit-error" role="alert">{error}</p>}
            {message && <p className="submit-success" role="status">{message}</p>}
          </form>
        )}
        <Link className="submit-back" href="/backlink-listings">Browse public backlink listings ↗</Link>
      </div>
    </main>
  );
}
