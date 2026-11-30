import type { MetadataRoute } from "next";
export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://indexingo.vercel.app";
  const paths = ["", "/about", "/services", "/workspace", "/faq", "/contact", "/privacy", "/terms"];
  return paths.map((path) => ({
    url: base + path,
    lastModified: new Date(),
    changeFrequency: (path === "" ? "weekly" : "monthly") as "weekly" | "monthly",
    priority: path === "" ? 1 : path === "/services" || path === "/contact" ? 0.8 : 0.6,
  }));
}