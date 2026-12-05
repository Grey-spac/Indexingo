import type { MetadataRoute } from "next";

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://indexingo.vercel.app").replace(/\/$/, "");

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/sitemap.xml"],
        disallow: [
          "/api/",
          "/admin/",
          "/account",
          "/account/",
          "/workspace/",
        ],
      },
    ],
    sitemap: siteUrl + "/sitemap.xml",
  };
}
