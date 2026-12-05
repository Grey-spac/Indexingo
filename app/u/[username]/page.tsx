import Link from "next/link";
import { notFound } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/server";

type Props = { params: Promise<{ username: string }> };

export default async function PublicMemberProfile({ params }: Props) {
  const { username } = await params;
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase.from("profiles")
    .select("full_name,username,bio,website,avatar_url,location,social_links,is_public")
    .ilike("username", username).eq("is_public", true).maybeSingle();
  if (!data) notFound();
  const socials = (data.social_links || {}) as Record<string, string>;
  return <main className="account-page"><div className="account-wrap">
    <section className="account-intro"><span className="account-kicker">INDEXINGO · PUBLIC MEMBER PROFILE</span><h1>{data.full_name || data.username}<br/><em>@{data.username}</em></h1><p>{data.location || "Indexingo community member"}</p></section>
    <section className="account-panel">
      <div className="profile-heading">
        {data.avatar_url ? <img src={data.avatar_url} alt="" width="64" height="64" style={{borderRadius:18,objectFit:"cover"}}/> : <div className="avatar-mark">{(data.full_name || "I").slice(0,1).toUpperCase()}</div>}
        <div><span className="account-kicker">PUBLIC PROFILE</span><h2>{data.full_name || data.username}</h2><p>@{data.username}</p></div>
      </div>
      {data.bio && <p style={{whiteSpace:"pre-wrap",lineHeight:1.8}}>{data.bio}</p>}
      {data.website && <p><a href={data.website} rel="nofollow noopener noreferrer" target="_blank">Website ↗</a></p>}
      <div className="account-shortcuts">{Object.entries(socials).map(([network,url]) => <a key={network} href={url} rel="nofollow noopener noreferrer" target="_blank">{network} ↗</a>)}</div>
      <p className="field-hint">Personal contact details are private and are not shown on this page.</p>
      <Link href="/">Back to Indexingo ↗</Link>
    </section>
  </div></main>;
}
