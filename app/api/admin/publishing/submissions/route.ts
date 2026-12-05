import { NextRequest, NextResponse } from "next/server";
import { createRequestSupabaseClient } from "@/lib/supabase/request";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

async function adminContext(request: NextRequest) {
  const auth = await createRequestSupabaseClient(request);
  if (!auth.client || !auth.user) throw new Error("Sign in with an administrator account.");
  const allowlist = (process.env.INDEXINGO_ADMIN_EMAILS || "").split(",").map(v => v.trim().toLowerCase()).filter(Boolean);
  if (!auth.user.email || !allowlist.includes(auth.user.email.toLowerCase())) throw new Error("Administrator access denied.");
  const { data, error } = await auth.client.rpc("is_indexingo_admin");
  if (error || data !== true) throw new Error("Administrator access denied.");
  return { client: auth.client, user: auth.user };
}

function slugify(value: string) {
  return value.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 70) || "submission";
}

export async function GET(request: NextRequest) {
  try {
    const { client } = await adminContext(request);
    const status = request.nextUrl.searchParams.get("status");
    let query = client.from("publishing_submissions")
      .select("id,user_id,category_slug,title,summary,body_markdown,destination_url,anchor_text,submission_data,status,review_note,submitted_at,created_at,updated_at,publishing_categories(name,icon,publishes_page,requires_asset)")
      .order("created_at", { ascending: false }).limit(250);
    if (status && status !== "all") query = query.eq("status", status);
    const { data, error } = await query;
    if (error) throw error;
    return NextResponse.json({ submissions: data || [] }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not load moderation queue.";
    return NextResponse.json({ error: message }, { status: message === "Sign in with an administrator account." ? 401 : 403 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const { client, user } = await adminContext(request);
    const body = await request.json();
    const id = typeof body.id === "string" ? body.id : "";
    const action = typeof body.action === "string" ? body.action : "";
    const note = typeof body.note === "string" ? body.note.slice(0, 1000) : "";
    if (!id || !["approve", "request_changes", "reject", "publish", "unpublish", "archive"].includes(action)) {
      return NextResponse.json({ error: "Submission ID and valid moderation action are required." }, { status: 400 });
    }

    const { data: submission, error: readError } = await client.from("publishing_submissions")
      .select("*,publishing_categories(name,publishes_page,requires_asset)").eq("id", id).single();
    if (readError || !submission) return NextResponse.json({ error: "Submission not found." }, { status: 404 });

    if (action === "approve" || action === "request_changes" || action === "reject") {
      const status = action === "approve" ? "approved" : action === "request_changes" ? "changes_requested" : "rejected";
      const { data, error } = await client.from("publishing_submissions").update({
        status, review_note: note || null, reviewed_by: user.id, reviewed_at: new Date().toISOString(), updated_at: new Date().toISOString()
      }).eq("id", id).select("id,status,review_note").single();
      if (error) throw error;
      await client.from("publishing_audit_logs").insert({ actor_id: user.id, submission_id: id, action, details: { note } });
      return NextResponse.json({ submission: data });
    }

    if (action === "publish") {
      if (submission.status !== "approved") return NextResponse.json({ error: "Approve this submission before publishing." }, { status: 409 });
      const category = Array.isArray(submission.publishing_categories) ? submission.publishing_categories[0] : submission.publishing_categories;
      if (category?.requires_asset) {
        const { count, error } = await client.from("publishing_assets").select("id", { count: "exact", head: true }).eq("submission_id", id);
        if (error || !count) return NextResponse.json({ error: "The required media file is missing." }, { status: 400 });
      }

      if (category?.publishes_page === false) {
        const parentSlug = typeof submission.submission_data?.parent_page_slug === "string" ? submission.submission_data.parent_page_slug.trim() : "";
        if (!parentSlug) return NextResponse.json({ error: "This contribution needs an existing published page slug." }, { status: 400 });
        const { data: parent } = await client.from("published_pages").select("id").eq("slug", parentSlug).eq("status", "published").maybeSingle();
        if (!parent) return NextResponse.json({ error: "The selected parent page is not published." }, { status: 400 });
        const { error: commentError } = await client.from("published_page_comments").upsert({
          submission_id: id, page_id: parent.id, user_id: submission.user_id,
          content: String(submission.submission_data?.body || submission.body_markdown || submission.summary || "").slice(0, 5000),
          status: "approved", reviewed_by: user.id, reviewed_at: new Date().toISOString()
        }, { onConflict: "submission_id" });
        if (commentError) throw commentError;
      } else {
        const { data: existing } = await client.from("published_pages").select("id,slug").eq("submission_id", id).maybeSingle();
        if (!existing) {
          const slug = slugify(submission.title) + "-" + id.slice(0, 8);
          const base = (process.env.NEXT_PUBLIC_APP_URL || "https://indexingo.vercel.app").replace(/\/$/, "");
          const canonical = base + "/published/" + slug;
          const { data: page, error: pageError } = await client.from("published_pages").insert({
            submission_id: id, author_user_id: submission.user_id, category_slug: submission.category_slug,
            title: submission.title, slug, summary: submission.summary, body_markdown: submission.body_markdown,
            destination_url: submission.destination_url, anchor_text: submission.anchor_text,
            outbound_rel: "ugc nofollow", seo_title: String(body.seoTitle || submission.title).slice(0, 70),
            meta_description: String(body.metaDescription || submission.summary || "").slice(0, 180),
            canonical_url: canonical, robots_index: body.indexable === true, robots_follow: true, status: "published"
          }).select("id,slug").single();
          if (pageError) throw pageError;
          if (body.indexable === true) {
            const { error: indexingError } = await client.from("published_page_indexing").insert({ page_id: page.id, checked_url: canonical, source: "sitemap", status: "pending", raw_result: { note: "Eligible for sitemap inclusion; this is not confirmation of Google indexing." } });
            if (indexingError) throw indexingError;
          }
          if (submission.destination_url) {
            const { error: linkError } = await client.from("published_page_links").insert({
              page_id: page.id, destination_url: submission.destination_url, anchor_text: submission.anchor_text || "",
              rel_attributes: "ugc nofollow"
            });
            if (linkError) throw linkError;
          }
        }
      }

      const { data, error } = await client.from("publishing_submissions").update({
        status: "published", reviewed_by: user.id, reviewed_at: new Date().toISOString(), review_note: note || null, updated_at: new Date().toISOString()
      }).eq("id", id).select("id,status").single();
      if (error) throw error;
      await client.from("publishing_audit_logs").insert({ actor_id: user.id, submission_id: id, action: "publish", details: { indexable: body.indexable === true } });
      return NextResponse.json({ submission: data });
    }

    const { data: page } = await client.from("published_pages").select("id").eq("submission_id", id).maybeSingle();
    if (page) {
      const pageStatus = action === "unpublish" ? "unpublished" : "archived";
      const { error } = await client.from("published_pages").update({ status: pageStatus, updated_at: new Date().toISOString() }).eq("id", page.id);
      if (error) throw error;
    }
    const submissionStatus = action === "unpublish" ? "approved" : "archived";
    const { data, error } = await client.from("publishing_submissions").update({
      status: submissionStatus, review_note: note || null, reviewed_by: user.id, reviewed_at: new Date().toISOString(), updated_at: new Date().toISOString()
    }).eq("id", id).select("id,status").single();
    if (error) throw error;
    await client.from("publishing_audit_logs").insert({ actor_id: user.id, submission_id: id, action, details: { note } });
    return NextResponse.json({ submission: data });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Moderation action failed.";
    return NextResponse.json({ error: message }, { status: message.includes("administrator") || message.includes("Administrator") ? 403 : 400 });
  }
}
