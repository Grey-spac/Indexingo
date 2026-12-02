"use client";

import { useEffect, useState } from "react";

export default function CookieConsent() {
  const [show, setShow] = useState(false);
  const [hasChoice, setHasChoice] = useState(false);

  useEffect(() => {
    let saved: string | null = null;
    try { saved = window.localStorage.getItem("indexingo-cookie-consent"); } catch { /* Consent remains changeable for this visit. */ }
    setHasChoice(saved === "accepted" || saved === "rejected");
    setShow(saved !== "accepted" && saved !== "rejected");
  }, []);

  function save(value: "accepted" | "rejected") {
    try { window.localStorage.setItem("indexingo-cookie-consent", value); } catch { /* Keep the in-memory choice for this visit. */ }
    setHasChoice(true);
    setShow(false);
    window.dispatchEvent(new CustomEvent("indexingo-consent-change", { detail: value }));
  }

  function manage() {
    try { window.localStorage.removeItem("indexingo-cookie-consent"); } catch { /* Re-open the preferences panel anyway. */ }
    setHasChoice(false);
    setShow(true);
  }

  return <>
    {show ? <aside role="dialog" aria-label="Cookie preferences" aria-live="polite" className="cookie-consent-panel">
      <div><strong>Privacy preferences</strong><p>Essential storage keeps the site working. Optional analytics are only loaded after you accept. Choose whether to allow optional analytics. Read our <a href="/privacy">Privacy Policy</a>.</p></div>
      <div className="cookie-consent-actions">
        <button type="button" onClick={() => save("rejected")}>Reject optional</button>
        <button type="button" onClick={() => save("accepted")}>Accept analytics</button>
      </div>
    </aside> : null}
    {hasChoice && !show ? <button type="button" className="cookie-manage-button" onClick={manage}>Privacy settings</button> : null}
  </>;
}
