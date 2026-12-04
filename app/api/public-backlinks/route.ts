import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

function publicClient() {
  const url=process.env.NEXT_PUBLIC_SUPABASE_URL, key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if(!url||!key) throw new Error("Database is not configured.");
  return createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
}
function validUrl(value: unknown) {
  if(typeof value!=="string"||value.length>2048) throw new Error("Enter a valid public URL.");
  const parsed=new URL(value.trim());
  if(!["http:","https:"].includes(parsed.protocol)||parsed.username||parsed.password||["localhost","127.0.0.1","::1"].includes(parsed.hostname)||parsed.hostname.endsWith(".local")) throw new Error("Only public HTTP or HTTPS URLs are allowed.");
  return parsed.toString();
}
export async function GET(request:NextRequest) {
  try {
    const token=(request.headers.get("authorization")||"").replace(/^Bearer\\s+/i,"");
    if(token){
      const url=process.env.NEXT_PUBLIC_SUPABASE_URL, anon=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, service=process.env.SUPABASE_SERVICE_ROLE_KEY;
      const admins=(process.env.INDEXINGO_ADMIN_EMAILS||"").split(",").map(v=>v.trim().toLowerCase()).filter(Boolean);
      if(url&&anon&&service&&admins.length){
        const auth=createClient(url,anon,{auth:{persistSession:false,autoRefreshToken:false}});
        const {data:{user}}=await auth.auth.getUser(token);
        if(user?.email&&admins.includes(user.email.toLowerCase())){
          const admin=createClient(url,service,{auth:{persistSession:false,autoRefreshToken:false}});
          const {data,error}=await admin.from("public_backlink_submissions").select("id,source_url,target_url,anchor_text,created_at,status,user_id").eq("status","pending").order("created_at",{ascending:true}).limit(500);
          if(error) throw error;
          return NextResponse.json({listings:data||[],pending:true},{headers:{"Cache-Control":"no-store"}});
        }
      }
    }
    const {data,error}=await publicClient().from("public_backlink_submissions").select("id,source_url,target_url,anchor_text,created_at").eq("status","approved").order("created_at",{ascending:false}).limit(500);
    if(error) throw error;
    return NextResponse.json({listings:data||[]},{headers:{"Cache-Control":"public, max-age=60, s-maxage=300, stale-while-revalidate=600"}});
  } catch(e) { return NextResponse.json({error:e instanceof Error?e.message:"Could not load listings."},{status:503}); }
}
export async function POST(request:NextRequest) {
  try {
    const token=(request.headers.get("authorization")||"").replace(/^Bearer\s+/i,"");
    if(!token) return NextResponse.json({error:"Sign in before submitting a backlink."},{status:401});
    const client=publicClient();
    const {data:{user},error:authError}=await client.auth.getUser(token);
    if(authError||!user) return NextResponse.json({error:"Your session is invalid. Sign in again."},{status:401});
    const body=await request.json();
    const source_url=validUrl(body.sourceUrl), target_url=validUrl(body.targetUrl);
    const anchor_text=typeof body.anchorText==="string"?body.anchorText.trim().slice(0,300)||null:null;
    const {data,error}=await client.from("public_backlink_submissions").insert({user_id:user.id,source_url,target_url,anchor_text}).select("id,status").single();
    if(error) { if(error.code==="23505") return NextResponse.json({error:"This backlink was already submitted."},{status:409}); throw error; }
    return NextResponse.json({submission:data},{status:201});
  } catch(e) { return NextResponse.json({error:e instanceof Error?e.message:"Submission failed."},{status:400}); }
}
export async function PATCH(request:NextRequest) {
  try {
    const token=(request.headers.get("authorization")||"").replace(/^Bearer\s+/i,"");
    if(!token) return NextResponse.json({error:"Admin sign-in required."},{status:401});
    const url=process.env.NEXT_PUBLIC_SUPABASE_URL, anon=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    const service=process.env.SUPABASE_SERVICE_ROLE_KEY;
    const admins=(process.env.INDEXINGO_ADMIN_EMAILS||"").split(",").map(v=>v.trim().toLowerCase()).filter(Boolean);
    if(!url||!anon||!service||!admins.length) return NextResponse.json({error:"Admin moderation is not configured. Set SUPABASE_SERVICE_ROLE_KEY and INDEXINGO_ADMIN_EMAILS."},{status:503});
    const auth=createClient(url,anon,{auth:{persistSession:false,autoRefreshToken:false}});
    const {data:{user},error}=await auth.auth.getUser(token);
    if(error||!user?.email||!admins.includes(user.email.toLowerCase())) return NextResponse.json({error:"Administrator access denied."},{status:403});
    const body=await request.json();
    if(typeof body.id!=="string"||!["approved","rejected"].includes(body.status)) return NextResponse.json({error:"A submission ID and valid review status are required."},{status:400});
    const admin=createClient(url,service,{auth:{persistSession:false,autoRefreshToken:false}});
    const {data,error:updateError}=await admin.from("public_backlink_submissions").update({status:body.status,admin_note:typeof body.note==="string"?body.note.slice(0,500):null,reviewed_at:new Date().toISOString()}).eq("id",body.id).eq("status","pending").select("id,status").single();
    if(updateError) throw updateError;
    return NextResponse.json({submission:data});
  } catch(e) { return NextResponse.json({error:e instanceof Error?e.message:"Review action failed."},{status:400}); }
}
