"use client";

import { useEffect, useState } from "react";

type Consent = "accepted" | "rejected" | "custom";

export default function CookieConsent() {
  const [choice, setChoice] = useState<Consent | null>(null);
  const [show, setShow] = useState(false);

  useEffect(() => {
    const saved = window.localStorage.getItem("indexingo-cookie-consent") as Consent | null;
    setChoice(saved);
    setShow(!saved);
  }, []);

  function save(value: Consent) {
    window.localStorage.setItem("indexingo-cookie-consent", value);
    setChoice(value);
    setShow(false);
    window.dispatchEvent(new CustomEvent("indexingo-consent-change", { detail: value }));
  }

  if (!show || choice) return null;
  return <aside role="dialog" aria-label="Cookie preferences" aria-live="polite" className="cookie-consent-panel">
    <div><strong>Privacy preferences</strong><p>We use essential storage to operate this site. Optional analytics help us understand site usage. Choose whether to allow optional analytics. You can change your choice at any time by clearing this site’s stored preference.</p><a href="/privacy">Read our Privacy Policy</a></div>
    <div className="cookie-consent-actions">
      <button type="button" onClick={() => save("rejected")}>Reject optional</button>
      <button type="button" onClick={() => save("accepted")}>Accept all</button>
    </div>
  </aside>;
}
