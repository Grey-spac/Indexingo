"use client";
import {useEffect,useState} from "react";
import Link from "next/link";
import {getSupabaseBrowserClient} from "@/lib/supabase/client";
import "../admin.css";
type Profile={id:string;username:string|null;full_name:string;website:string|null;is_public:boolean;updated_at:string};
export default function AdminProfilesPage(){
 const [items,setItems]=useState<Profile[]>([]);const [loading,setLoading]=useState(true);const [error,setError]=useState("");
 useEffect(()=>{let active=true;(async()=>{const client=getSupabaseBrowserClient();if(!client){setError("Account service is not configured.");setLoading(false);return;}
 const {data:auth}=await client.auth.getUser();if(!auth.user){setError("Admin sign-in required.");setLoading(false);return;}
 const {data,error}=await client.from("profiles").select("id,username,full_name,website,is_public,updated_at").order("updated_at",{ascending:false}).limit(1000);
 if(!active)return;if(error)setError(error.message);else setItems(data||[]);setLoading(false);})();return()=>{active=false}},[]);
 return <main className="admin-page"><div className="admin-wrap"><Link href="/admin">← Admin control center</Link><section className="admin-hero"><span className="admin-eyebrow">INDEXINGO · ADMIN</span><h1>Member <span>Profiles</span></h1><p>Review public profile visibility and open member profile URLs. Private profile data is deliberately not displayed here.</p></section><section className="admin-panel">
 {error&&<p role="alert">{error}</p>}{loading?<p>Loading profiles…</p>:<><p>{items.length} profile records</p><div style={{overflowX:"auto"}}><table style={{width:"100%",borderCollapse:"collapse",minWidth:650}}><thead><tr><th align="left">Member</th><th align="left">Visibility</th><th align="left">Website</th><th align="left">Updated</th><th>Profile</th></tr></thead><tbody>{items.map(p=><tr key={p.id} style={{borderTop:"1px solid #dce2ef"}}><td style={{padding:12}}><b>{p.full_name||"Unnamed"}</b><br/><small>{p.username?"@"+p.username:p.id}</small></td><td>{p.is_public?"Public":"Private"}</td><td>{p.website?<a href={p.website} target="_blank" rel="ugc nofollow noopener noreferrer">Open ↗</a>:"—"}</td><td>{p.updated_at?new Date(p.updated_at).toLocaleDateString():"—"}</td><td>{p.is_public&&p.username?<Link href={"/u/"+encodeURIComponent(p.username)} target="_blank">View ↗</Link>:"—"}</td></tr>)}</tbody></table></div></>}
 </section></div></main>;
}
