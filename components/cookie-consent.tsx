"use client";

import { useEffect, useState } from "react";

type Consent = "accepted" | "rejected";

export default function CookieConsent() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const saved = window.localStorage.getItem("indexingo-cookie-consent");
    setShow(saved !== "accepted" && saved !== "rejected");
  }, []);

  function save(value: Consent) {
    window.localStorage.setItem("indexingo-cookie-consent", value);
    setShow(false);
    window.dispatchEvent(new CustomEvent("indexingo-consent-change", { detail: value }));
  }

  if (!show) return null;
  return <aside role="dialog" aria-label="Cookie preferences" aria-live="polite" className="cookie-consent-panel">
    <div><strong>Privacy preferences</strong><p>Essential storage keeps the site working. Optional analytics help us understand site usage. Choose whether to allow optional analytics. You can change your choice later by clearing this site’s stored preference.</p><a href="/privacy">Read our Privacy Policy</a></div>
    <div className="cookie-consent-actions">
      <button type="button" onClick={() => save("rejected")}>Reject optional</button>
      <button type="button" onClick={() => save("accepted")}>Accept analytics</button>
    </div>
  </aside>;
}
