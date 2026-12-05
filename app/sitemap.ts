import type { MetadataRoute } from "next";
import { createClient } from "@supabase/supabase-js";

const base=(process.env.NEXT_PUBLIC_SITE_URL||process.env.NEXT_PUBLIC_APP_URL||"https://indexingo.vercel.app").replace(/\/$/,"");

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPages=[
    {path:"",priority:1,changeFrequency:"weekly" as const},
    {path:"/about",priority:.6,changeFrequency:"monthly" as const},
    {path:"/services",priority:.8,changeFrequency:"monthly" as const},
    {path:"/backlinks",priority:.7,changeFrequency:"weekly" as const},
    {path:"/backlink-listings",priority:.7,changeFrequency:"daily" as const},
    {path:"/indexnow",priority:.7,changeFrequency:"weekly" as const},
    {path:"/indexing-guide",priority:.8,changeFrequency:"monthly" as const},
    {path:"/integrations",priority:.6,changeFrequency:"monthly" as const},
    {path:"/faq",priority:.7,changeFrequency:"monthly" as const},
    {path:"/contact",priority:.5,changeFrequency:"monthly" as const},
    {path:"/privacy",priority:.3,changeFrequency:"yearly" as const},
    {path:"/terms",priority:.3,changeFrequency:"yearly" as const},
    {path:"/site-map",priority:.4,changeFrequency:"monthly" as const}
  ];
  const output:MetadataRoute.Sitemap=staticPages.map(item=>({url:base+item.path,priority:item.priority,changeFrequency:item.changeFrequency}));
  const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if(url&&key){
    const db=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
    const {data}=await db.from("published_pages").select("slug,canonical_url,published_at,updated_at")
      .eq("status","published").eq("robots_index",true).order("published_at",{ascending:false}).limit(45000);
    for(const page of data||[]){
      const canonical=page.canonical_url||base+"/published/"+page.slug;
      if(canonical===base+"/published/"+page.slug){
        output.push({url:canonical,lastModified:page.updated_at||page.published_at,changeFrequency:"monthly",priority:.6});
      }
    }
  }
  return output;
}
