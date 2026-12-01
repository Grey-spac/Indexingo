import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";

export default function NotFound() {
  return <div className="site-page"><div className="page-wrap">
    <SiteHeader />
    <main className="subpage-content" style={{minHeight:"52vh",display:"grid",alignContent:"center",textAlign:"center"}}>
      <span className="page-eyebrow">404 · PAGE NOT FOUND</span>
      <h1>This page seems to be <em>off the map.</em></h1>
      <p className="page-lead" style={{marginInline:"auto"}}>The link may be outdated, or the page may have moved. You can return to Indexingo or open the URL audit workspace.</p>
      <div style={{display:"flex",gap:12,justifyContent:"center",flexWrap:"wrap",marginTop:20}}>
        <Link className="header-cta" href="/">Back to home ↗</Link>
        <Link className="header-cta" href="/workspace">Open toolkit ↗</Link>
      </div>
    </main>
    <SiteFooter />
  </div></div>;
}
