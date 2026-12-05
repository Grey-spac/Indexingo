import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { createRequestSupabaseClient } from "@/lib/supabase/request";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 30;

const allowedTypes = new Set([
  "image/jpeg", "image/png", "image/webp", "image/gif",
  "application/pdf", "application/vnd.ms-powerpoint",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation"
]);

export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const auth = await createRequestSupabaseClient(request);
  if (!auth.client || !auth.user) return NextResponse.json({ error: auth.error }, { status: auth.status });
  const { id } = await context.params;

  const { data: submission, error: submissionError } = await auth.client.from("publishing_submissions")
    .select("id,user_id,status").eq("id", id).eq("user_id", auth.user.id).single();
  if (submissionError || !submission || !["draft", "changes_requested"].includes(submission.status)) {
    return NextResponse.json({ error: "An editable draft is required before uploading a file." }, { status: 404 });
  }

  try {
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File)) return NextResponse.json({ error: "Choose a file to upload." }, { status: 400 });
    if (!allowedTypes.has(file.type)) return NextResponse.json({ error: "Supported files: JPG, PNG, WebP, GIF, PDF and PPT/PPTX." }, { status: 415 });
    if (file.size < 1 || file.size > 50 * 1024 * 1024) return NextResponse.json({ error: "File size must be 50 MB or less." }, { status: 413 });

    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-").slice(-100) || "upload";
    const path = auth.user.id + "/" + id + "/" + randomUUID() + "-" + safeName;
    const bytes = Buffer.from(await file.arrayBuffer());
    const { error: uploadError } = await auth.client.storage.from("publishing-submissions")
      .upload(path, bytes, { contentType: file.type, upsert: false });
    if (uploadError) throw uploadError;

    const { data: asset, error: insertError } = await auth.client.from("publishing_assets").insert({
      submission_id: id, user_id: auth.user.id, storage_bucket: "publishing-submissions",
      storage_path: path, file_name: safeName, mime_type: file.type, size_bytes: file.size
    }).select("id,file_name,mime_type,size_bytes").single();
    if (insertError) {
      await auth.client.storage.from("publishing-submissions").remove([path]);
      throw insertError;
    }
    return NextResponse.json({ asset }, { status: 201, headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "File upload failed." }, { status: 400 });
  }
}
