"use client";
import {useEffect,useMemo,useState} from "react";
import Link from "next/link";
import {getSupabaseBrowserClient} from "@/lib/supabase/client";
import "./moderation.css";
type Status="pending"|"approved"|"published"|"removed"|"rejected";
type Submission={id:string;source_url:string;target_url:string;anchor_text:string|null;created_at:string;status:Status;user_id?:string};
const filters:("all"|Status)[]=["all","pending","approved","published","removed","rejected"];
const labels:Record<string,string>={all:"All",pending:"Pending",approved:"Approved",published:"Published",removed:"Removed",rejected:"Rejected"};
export default function BacklinkModerationPage(){
 const [token,setToken]=useState("");const [items,setItems]=useState<Submission[]>([]);const [filter,setFilter]=useState<"all"|Status>("all");const [error,setError]=useState("");const [busy,setBusy]=useState("");
 async function load(t:string){const r=await fetch("/api/public-backlinks",{headers:{Authorization:"Bearer "+t},cache:"no-store"});const d=await r.json();if(!r.ok)throw new Error(d.error||"Could not load moderation queue.");setItems(d.listings||[]);}
 useEffect(()=>{const client=getSupabaseBrowserClient();if(!client)return;void client.auth.getSession().then(async({data})=>{const t=data.session?.access_token||"";setToken(t);if(t)try{await load(t)}catch(e){setError(e instanceof Error?e.message:"Unable to load queue.")}});const {data}=client.auth.onAuthStateChange(async(_e,s)=>{const t=s?.access_token||"";setToken(t);if(t)try{await load(t)}catch(e){setError(e instanceof Error?e.message:"Unable to load queue.")}});return()=>data.subscription.unsubscribe();},[]);
 const visible=useMemo(()=>filter==="all"?items:items.filter(x=>x.status===filter),[items,filter]);
 async function changeStatus(id:string,status:Status){setBusy(id);setError("");try{const r=await fetch("/api/public-backlinks",{method:"PATCH",headers:{"Content-Type":"application/json",Authorization:"Bearer "+token},body:JSON.stringify({id,status})});const d=await r.json();if(!r.ok)throw new Error(d.error||"Status update failed.");setItems(old=>old.map(x=>x.id===id?{...x,status:d.submission?.status||status}:x));}catch(e){setError(e instanceof Error?e.message:"Status update failed.")}finally{setBusy("");}}
 const count=(s:string)=>items.filter(x=>x.status===s).length;
 return <main className="backlink-moderation"><div className="moderation-wrap"><span className="moderation-eyebrow">INDEXINGO · ADMIN</span><h1>Backlink <em>Moderation</em></h1><p>Review, approve, publish, unpublish or remove member backlink submissions.</p><Link href="/admin">← Admin control center</Link>
 {error&&<p className="moderation-error" role="alert">{error}</p>}
 {!token?<section className="moderation-empty">Sign in with an authorized administrator account to continue.</section>:<>
 <section className="moderation-stats">{(["pending","approved","published","removed","rejected"] as Status[]).map(s=><div key={s}><strong>{count(s)}</strong><span>{labels[s]}</span></div>)}</section>
 <div className="moderation-toolbar"><h2>Submissions <small>{visible.length} records</small></h2><button className="refresh-button" onClick={()=>load(token)}>↻ Refresh</button></div>
 <div className="moderation-filters" role="tablist" aria-label="Filter submissions">{filters.map(f=><button key={f} className={filter===f?"active":""} onClick={()=>setFilter(f)}>{labels[f]}{f!=="all"?<small>{count(f)}</small>:null}</button>)}</div>
 <div className="moderation-table-wrap"><table className="moderation-table"><thead><tr><th>Backlink source</th><th>Destination</th><th>Submitted</th><th>Status</th><th>Actions</th></tr></thead><tbody>
 {visible.map(x=><tr key={x.id}><td><a href={x.source_url} target="_blank" rel="noopener noreferrer">{x.source_url}</a>{x.anchor_text&&<small>Anchor: {x.anchor_text}</small>}</td><td><a href={x.target_url} target="_blank" rel="noopener noreferrer">{x.target_url}</a></td><td>{new Date(x.created_at).toLocaleDateString()}</td><td><span className={"moderation-status status-"+x.status}>{labels[x.status]}</span></td><td><div className="moderation-actions">
 {x.status==="pending"&&<><button disabled={busy===x.id} onClick={()=>changeStatus(x.id,"approved")}>Approve</button><button className="danger" disabled={busy===x.id} onClick={()=>changeStatus(x.id,"rejected")}>Reject</button></>}
 {x.status==="approved"&&<><button disabled={busy===x.id} onClick={()=>changeStatus(x.id,"published")}>Publish</button><button className="danger" disabled={busy===x.id} onClick={()=>changeStatus(x.id,"removed")}>Remove</button></>}
 {x.status==="published"&&<button className="danger" disabled={busy===x.id} onClick={()=>changeStatus(x.id,"removed")}>Unpublish / Remove</button>}
 {(x.status==="removed"||x.status==="rejected")&&<button disabled={busy===x.id} onClick={()=>changeStatus(x.id,"approved")}>Restore to approved</button>}
 </div></td></tr>)}
 {!visible.length&&<tr><td colSpan={5} className="moderation-no-data">No {filter==="all"?"":labels[filter].toLowerCase()+" "}submissions found.</td></tr>}
 </tbody></table></div><p className="moderation-footnote">Only records marked Published appear in the public backlink directory. Approved records remain private until published.</p>
 </>}</div></main>;
}
