import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://indexingo.vercel.app";
  const paths = [
    "",
    "/about",
    "/services",
    "/workspace",
    "/indexing-guide",
    "/integrations",
    "/faq",
    "/contact",
    "/privacy",
    "/terms",
    "/site-map",
  ];

  return paths.map((path) => ({
    url: base + path,
    lastModified: new Date(),
    changeFrequency: path === "" ? "weekly" : "monthly",
    priority:
      path === ""
        ? 1
        : path === "/workspace" || path === "/indexing-guide"
          ? 0.9
          : path === "/services" || path === "/contact"
            ? 0.8
            : 0.6,
  }));
}
