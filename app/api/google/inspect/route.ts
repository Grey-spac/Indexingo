import { NextRequest, NextResponse } from "next/server";
import { getSearchConsoleSites, googleApi } from "@/lib/gsc";
export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const inspectionUrl = typeof body.url === "string" ? body.url.trim() : "";
    const siteUrl = typeof body.siteUrl === "string" ? body.siteUrl.trim() : "";
    let parsed: URL;
    try { parsed = new URL(inspectionUrl); } catch { return NextResponse.json({ error: "Enter a valid URL to inspect." }, { status: 400 }); }
    if (!["http:", "https:"].includes(parsed.protocol) || parsed.username || parsed.password) {
      return NextResponse.json({ error: "Only public HTTP or HTTPS URLs can be inspected." }, { status: 400 });
    }
    if (!siteUrl) return NextResponse.json({ error: "Select a verified Search Console property." }, { status: 400 });
    const sites = await getSearchConsoleSites();
    if (!sites.some((site) => site.siteUrl === siteUrl)) {
      return NextResponse.json({ error: "This property is not available in the connected Google account." }, { status: 403 });
    }
    const data = await googleApi("/v1/urlInspection/index:inspect", {
      method: "POST",
      body: JSON.stringify({ inspectionUrl, siteUrl, languageCode: "en-US" })
    });
    return NextResponse.json({ result: data.inspectionResult || {}, inspectedUrl: inspectionUrl, siteUrl });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Google URL inspection failed." }, { status: 400 });
  }
}
