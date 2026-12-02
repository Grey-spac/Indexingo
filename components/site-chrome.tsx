"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "@/components/theme-provider";

const greeting = encodeURIComponent("Hello Rishabh, I found Indexingo and would like to discuss a digital project.");

const navigation = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/services", label: "Services" },
  { href: "/#workspace", label: "URL Audit" },
  { href: "/workspace", label: "Bulk & GSC" },
  { href: "/indexnow", label: "IndexNow Submit" },
  { href: "/backlinks", label: "Backlink Monitor" },
  { href: "/integrations", label: "Integrations" },
  { href: "/indexing-guide", label: "Indexing Guide" },
  { href: "/faq", label: "FAQ" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader() {
  const { theme, toggleTheme } = useTheme();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
    setServicesOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [menuOpen]);

  return (
    <div className="site-header-host">
    <header className="site-chrome-header glass-panel site-unified-header">
      <div className="site-header-top">
        <Link className="site-brand" href="/" aria-label="Indexingo home" onClick={() => setMenuOpen(false)}>
          <img src="/indexingo-logo.svg" alt="Indexingo URL indexing and SEO toolkit logo" width="48" height="48" />
          <span><strong>indexingo</strong><small>URL INDEXING &amp; SEO TOOLKIT</small></span>
        </Link>
        <div className="site-header-actions">
          <span className="site-header-status"><i /> SEO workspace</span>
          <button className="site-theme-toggle" type="button" onClick={toggleTheme} aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`} aria-pressed={theme === "dark"}>
            <span aria-hidden="true">{theme === "light" ? "☾" : "☀"}</span>
            <small>{theme === "light" ? "Dark mode" : "Light mode"}</small>
          </button>
          <Link className="site-login-link" href="/account?next=%2Fadmin" aria-label="Login to Indexingo" title="Login to Indexingo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 21a8 8 0 0 0-16 0"/><circle cx="12" cy="8" r="4"/></svg><span>Login</span></Link>
          <Link className="header-cta" href="/workspace">Open toolkit <span aria-hidden="true">↗</span></Link>
          <button
            className={`site-menu-toggle${menuOpen ? " is-open" : ""}`}
            type="button"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen}
            aria-controls="indexingo-primary-navigation"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span /><span /><span />
          </button>
        </div>
      </div>
      <nav id="indexingo-primary-navigation" className={`site-nav site-complete-nav${menuOpen ? " is-open" : ""}`} aria-label="Main navigation">
        {navigation.filter((item) => item.href !== "/services").map((item) => {
          const active = item.href === "/" ? pathname === "/" : item.href.startsWith("/#") ? false : pathname === item.href || pathname.startsWith(item.href + "/");
          return <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined} onClick={() => { setMenuOpen(false); setServicesOpen(false); }}>{item.label}</Link>;
        })}
        <div className={`site-nav-dropdown${servicesOpen ? " is-open" : ""}`}>
          <button type="button" className="site-nav-dropdown-trigger" aria-expanded={servicesOpen} aria-controls="indexingo-services-menu" onClick={() => setServicesOpen((open) => !open)}>
            Services <span aria-hidden="true">⌄</span>
          </button>
          <div id="indexingo-services-menu" className="site-nav-dropdown-menu">
            <div className="site-nav-dropdown-group">
              <span className="site-nav-dropdown-heading">SEO Tools</span>
              <Link href="/#workspace" onClick={() => {setMenuOpen(false);setServicesOpen(false);}}>Single URL Audit</Link>
              <Link href="/workspace" onClick={() => {setMenuOpen(false);setServicesOpen(false);}}>Bulk URL Audit &amp; GSC</Link>
              <Link href="/indexnow" onClick={() => {setMenuOpen(false);setServicesOpen(false);}}>IndexNow URL Submission</Link>
              <Link href="/backlinks" onClick={() => {setMenuOpen(false);setServicesOpen(false);}}>Backlink Monitor</Link>
              <Link href="/integrations" onClick={() => {setMenuOpen(false);setServicesOpen(false);}}>Integrations</Link>
            </div>
            <div className="site-nav-dropdown-group">
              <span className="site-nav-dropdown-heading">Resources &amp; Pages</span>
              <Link href="/indexing-guide" onClick={() => {setMenuOpen(false);setServicesOpen(false);}}>Indexing Guide</Link>
              <Link href="/faq" onClick={() => {setMenuOpen(false);setServicesOpen(false);}}>Frequently Asked Questions</Link>
              <Link href="/site-map" onClick={() => {setMenuOpen(false);setServicesOpen(false);}}>Website Directory</Link>
              <Link href="/about" onClick={() => {setMenuOpen(false);setServicesOpen(false);}}>About</Link>
              <Link href="/contact" onClick={() => {setMenuOpen(false);setServicesOpen(false);}}>Contact</Link>
              <Link href="/privacy" onClick={() => {setMenuOpen(false);setServicesOpen(false);}}>Privacy Policy</Link>
              <Link href="/terms" onClick={() => {setMenuOpen(false);setServicesOpen(false);}}>Terms of Use</Link>
              <Link href="/account" onClick={() => {setMenuOpen(false);setServicesOpen(false);}}>My Account / Sign in</Link>
            </div>
          </div>
        </div>
      </nav>
    </header>
    </div>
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
          <h3>Website &amp; Tools</h3>
          <Link href="/">Home</Link><Link href="/workspace">Bulk URL Audit &amp; GSC</Link><Link href="/indexnow">IndexNow URL Submission</Link><Link href="/backlinks">Backlink Monitor</Link><Link href="/#workspace">Single URL Audit</Link><Link href="/integrations">Integrations</Link><Link href="/indexing-guide">Indexing Guide</Link><Link href="/site-map">Complete Website Directory</Link><Link href="/account">My Account / Sign in</Link>
        </div>
        <div className="footer-col">
          <h3>Pages &amp; Information</h3>
          <Link href="/about">About</Link><Link href="/services">Services</Link><Link href="/faq">Frequently Asked Questions</Link><Link href="/contact">Contact</Link><Link href="/privacy">Privacy Policy</Link><Link href="/terms">Terms of Use</Link><button className="footer-privacy-settings" type="button" onClick={() => window.dispatchEvent(new Event("indexingo-open-privacy-settings"))}>Privacy Settings</button><a href="/sitemap.xml">XML Sitemap ↗</a><a href="/robots.txt">Robots.txt ↗</a>
        </div>
        <div className="footer-col footer-contact">
          <h3>Contact &amp; Support</h3>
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
