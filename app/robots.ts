import type { MetadataRoute } from "next";
const siteUrl=(process.env.NEXT_PUBLIC_SITE_URL||process.env.NEXT_PUBLIC_APP_URL||"https://indexingo.vercel.app").replace(/\/$/,"");
export default function robots(): MetadataRoute.Robots {
  return {
    rules:[{userAgent:"*",allow:"/",disallow:["/api/","/account","/account/","/admin","/admin/","/workspace","/workspace/","/backlink-submit","/backlink-submit/"]}],
    sitemap:siteUrl+"/sitemap.xml",
    host:siteUrl
  };
}
