"use client";

import Link from "next/link";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <html lang="en"><body style={{margin:0,fontFamily:"system-ui,sans-serif",background:"radial-gradient(circle at 15% 10%,#ffffff 0,transparent 35%),linear-gradient(145deg,#edf2ff,#e7f7fa)",color:"#25304a"}}>
    <main style={{minHeight:"100vh",display:"grid",placeContent:"center",textAlign:"center",padding:24}}>
      <section style={{maxWidth:620,padding:"clamp(28px,6vw,56px)",border:"1px solid rgba(255,255,255,.9)",borderRadius:28,background:"rgba(255,255,255,.78)",boxShadow:"0 24px 70px rgba(47,63,127,.14)",backdropFilter:"blur(20px)"}}>
        <p style={{fontWeight:800,letterSpacing:2,fontSize:11,color:"#5b69d7"}}>INDEXINGO · 500</p>
        <h1 style={{fontSize:"clamp(32px,6vw,48px)",letterSpacing:-2,margin:"14px 0"}}>Something went <span style={{color:"#5364df"}}>wrong.</span></h1>
        <p style={{lineHeight:1.8,color:"#687590"}}>We could not load this page right now. Your other Indexingo pages may still be available.</p>
        <div style={{display:"flex",gap:12,justifyContent:"center",flexWrap:"wrap",marginTop:24}}>
          <button onClick={() => reset()} style={{padding:"12px 18px",border:0,borderRadius:12,background:"linear-gradient(120deg,#6374f2,#278db6)",color:"#fff",fontWeight:800,cursor:"pointer"}}>Try again</button>
          <Link href="/" style={{padding:"12px 18px",border:"1px solid rgba(99,115,220,.25)",borderRadius:12,background:"#fff",color:"#4655bd",fontWeight:800,textDecoration:"none"}}>Back to website ↗</Link>
        </div>
      </section>
    </main>
  </body></html>;
}
