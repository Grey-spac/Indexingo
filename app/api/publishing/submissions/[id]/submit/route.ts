import { NextRequest, NextResponse } from "next/server";
import { createRequestSupabaseClient } from "@/lib/supabase/request";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const auth = await createRequestSupabaseClient(request);
  if (!auth.client || !auth.user) return NextResponse.json({ error: auth.error }, { status: auth.status });
  const { id } = await context.params;

  const { data: submission, error } = await auth.client.from("publishing_submissions")
    .select("id,user_id,status,category_slug,submission_data").eq("id", id).eq("user_id", auth.user.id).single();
  if (error || !submission) return NextResponse.json({ error: "Draft not found." }, { status: 404 });
  if (!["draft", "changes_requested"].includes(submission.status)) {
    return NextResponse.json({ error: "This submission has already entered review." }, { status: 409 });
  }

  const { data: category } = await auth.client.from("publishing_categories")
    .select("requires_asset,field_schema").eq("slug", submission.category_slug).single();
  if (!category) return NextResponse.json({ error: "Publishing category is unavailable." }, { status: 400 });

  const fields = Array.isArray(category.field_schema) ? category.field_schema as Array<{key:string;label?:string;required?:boolean}> : [];
  const data = (submission.submission_data || {}) as Record<string, unknown>;
  for (const field of fields) {
    if (field.required && (typeof data[field.key] !== "string" || !String(data[field.key]).trim())) {
      return NextResponse.json({ error: (field.label || field.key) + " is required." }, { status: 400 });
    }
  }

  if (category.requires_asset) {
    const { count, error: assetError } = await auth.client.from("publishing_assets")
      .select("id", { count: "exact", head: true }).eq("submission_id", id).eq("user_id", auth.user.id);
    if (assetError || !count) return NextResponse.json({ error: "Upload the required image, PDF or presentation file before submitting." }, { status: 400 });
  }

  const { data: updated, error: updateError } = await auth.client.from("publishing_submissions")
    .update({ status: "pending_review", submitted_at: new Date().toISOString(), updated_at: new Date().toISOString() })
    .eq("id", id).eq("user_id", auth.user.id).select("id,status,submitted_at").single();
  if (updateError) return NextResponse.json({ error: "Could not submit this draft for review." }, { status: 503 });
  return NextResponse.json({ submission: updated }, { headers: { "Cache-Control": "no-store" } });
}
