import { NextRequest, NextResponse } from "next/server";
import { createRequestSupabaseClient } from "@/lib/supabase/request";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

function validHttpUrl(value: unknown): string | null {
  if (typeof value !== "string" || !value.trim()) return null;
  if (value.length > 2048) throw new Error("Destination URL is too long.");
  const parsed = new URL(value.trim());
  if (!["http:", "https:"].includes(parsed.protocol) || parsed.username || parsed.password) {
    throw new Error("Use a valid public HTTP or HTTPS destination URL.");
  }
  if (["localhost", "127.0.0.1", "::1"].includes(parsed.hostname) || parsed.hostname.endsWith(".local")) {
    throw new Error("Local or private destinations are not allowed.");
  }
  return parsed.toString();
}

export async function GET(request: NextRequest) {
  const auth = await createRequestSupabaseClient(request);
  if (!auth.client || !auth.user) return NextResponse.json({ error: auth.error }, { status: auth.status });
  const { data, error } = await auth.client.from("publishing_submissions")
    .select("id,category_slug,title,summary,status,review_note,submitted_at,created_at,updated_at")
    .eq("user_id", auth.user.id).order("created_at", { ascending: false }).limit(100);
  if (error) return NextResponse.json({ error: "Could not load your submissions." }, { status: 503 });
  return NextResponse.json({ submissions: data || [] }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: NextRequest) {
  const auth = await createRequestSupabaseClient(request);
  if (!auth.client || !auth.user) return NextResponse.json({ error: auth.error }, { status: auth.status });
  const length = Number(request.headers.get("content-length") || 0);
  if (length > 220000) return NextResponse.json({ error: "Submission is too large." }, { status: 413 });

  try {
    const body = await request.json();
    const categorySlug = typeof body.categorySlug === "string" ? body.categorySlug : "";
    const title = typeof body.title === "string" ? body.title.trim() : "";
    const summary = typeof body.summary === "string" ? body.summary.trim() : "";
    const bodyMarkdown = typeof body.bodyMarkdown === "string" ? body.bodyMarkdown : "";
    const anchorText = typeof body.anchorText === "string" ? body.anchorText.trim() : "";
    const destinationUrl = validHttpUrl(body.destinationUrl);
    const submissionData = body.submissionData && typeof body.submissionData === "object" && !Array.isArray(body.submissionData) ? body.submissionData : {};

    if (title.length < 3 || title.length > 180) throw new Error("Title must be between 3 and 180 characters.");
    if (summary.length > 500) throw new Error("Summary must be 500 characters or fewer.");
    if (bodyMarkdown.length > 150000) throw new Error("Content is too long.");
    if (anchorText.length > 300) throw new Error("Anchor text must be 300 characters or fewer.");

    const { data: category, error: categoryError } = await auth.client.from("publishing_categories")
      .select("slug,is_active,field_schema").eq("slug", categorySlug).single();
    if (categoryError || !category?.is_active) throw new Error("Choose an active publishing category.");

    const fields = Array.isArray(category.field_schema) ? category.field_schema as Array<{key:string;label?:string;required?:boolean}> : [];
    for (const field of fields) {
      if (field.required && (typeof submissionData[field.key] !== "string" || !String(submissionData[field.key]).trim())) {
        throw new Error((field.label || field.key) + " is required.");
      }
    }

    const { data, error } = await auth.client.from("publishing_submissions").insert({
      user_id: auth.user.id,
      website_id: typeof body.websiteId === "string" ? body.websiteId : null,
      category_slug: categorySlug,
      title,
      summary,
      body_markdown: bodyMarkdown,
      destination_url: destinationUrl,
      anchor_text: anchorText,
      submission_data: submissionData,
      status: "draft"
    }).select("id,status,category_slug,title").single();

    if (error) {
      if (error.code === "23505") return NextResponse.json({ error: "A matching submission already exists." }, { status: 409 });
      throw error;
    }
    return NextResponse.json({ submission: data }, { status: 201, headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Submission could not be saved." }, { status: 400 });
  }
}
