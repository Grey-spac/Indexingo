"use client";

import Link from "next/link";
import { useTheme } from "@/components/theme-provider";

const greeting = encodeURIComponent("Hello Rishabh, I found Indexingo and would like to discuss a digital project.");

export function SiteHeader() {
  const { theme, toggleTheme } = useTheme();
  return (
    <header className="site-header glass-panel site-unified-header">
      <Link className="site-brand" href="/" aria-label="Indexingo home">
        <img src="/indexingo-logo.svg" alt="Indexingo URL indexing and SEO toolkit logo" width="48" height="48" />
        <span><strong>indexingo</strong><small>URL INDEXING &amp; SEO TOOLKIT</small></span>
      </Link>
      <nav className="site-nav" aria-label="Main navigation">
        <Link href="/about">About</Link>
        <Link href="/services">Services</Link>
        <Link href="/integrations">Integrations</Link>
        <Link href="/account">Account</Link>
        <Link href="/#workspace">URL Audit</Link>
        <Link href="/workspace">Bulk &amp; GSC</Link>
        <Link href="/indexing-guide">Indexing Guide</Link>
        <Link href="/faq">FAQ</Link>
        <Link href="/contact">Contact</Link>
      </nav>
      <div className="site-header-actions">
        <span className="site-header-status"><i /> Indexing toolkit</span>
        <button className="site-theme-toggle" type="button" onClick={toggleTheme} aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`} aria-pressed={theme === "dark"}>
          <span aria-hidden="true">{theme === "light" ? "☾" : "☀"}</span>
          <small>{theme === "light" ? "Dark" : "Light"}</small>
        </button>
        <Link className="header-cta" href="/workspace">Open toolkit <span aria-hidden="true">↗</span></Link>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer site-unified-footer">
      <div className="footer-main">
        <div className="footer-intro">
          <Link className="site-brand footer-logo" href="/">
            <img src="/indexingo-logo.svg" alt="Indexingo URL indexing and SEO toolkit logo" width="48" height="48" />
            <span><strong>indexingo</strong><small>URL INDEXING &amp; SEO TOOLKIT</small></span>
          </Link>
          <p>Practical URL audits, indexing guidance and Search Console workflows — designed to make technical SEO easier to understand.</p>
          <strong className="business-name">Rishabh Web &amp; Digital Operations</strong>
        </div>
        <div className="footer-col">
          <h3>Explore</h3>
          <Link href="/">Home</Link><Link href="/workspace">URL Audit Workspace</Link><Link href="/services">Services</Link><Link href="/integrations">Integrations</Link><Link href="/indexing-guide">Indexing Guide</Link><Link href="/site-map">Website directory</Link><Link href="/account">My Account</Link><Link href="/faq">FAQs</Link>
        </div>
        <div className="footer-col">
          <h3>Information</h3>
          <Link href="/about">About Indexingo</Link><Link href="/contact">Contact</Link><Link href="/privacy">Privacy Policy</Link><Link href="/terms">Terms of Use</Link><a href="/sitemap.xml">XML Sitemap ↗</a><a href="/robots.txt">Robots.txt ↗</a><a href="https://developers.google.com/search/docs/crawling-indexing" target="_blank" rel="noreferrer">Google Search Docs ↗</a>
        </div>
        <div className="footer-col footer-contact">
          <h3>Talk to Rishabh</h3>
          <a href="mailto:rishabhgoko@gmail.com">✉ rishabhgoko@gmail.com</a>
          <a href="tel:+917311170851">☎ +91 73111 70851</a>
          <a href="tel:+917311176537">☎ +91 73111 76537</a>
          <a className="whatsapp-link" href={`https://wa.me/917311170851?text=${greeting}`} target="_blank" rel="noreferrer">WhatsApp · 70851 ↗</a>
          <a className="whatsapp-link" href={`https://wa.me/917311176537?text=${greeting}`} target="_blank" rel="noreferrer">WhatsApp · 76537 ↗</a>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} Indexingo. All rights reserved.</span>
        <span>Operated by Rishabh Web &amp; Digital Operations</span>
        <span>Built for clearer search visibility</span>
      </div>
    </footer>
  );
}
