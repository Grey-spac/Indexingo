import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return NextResponse.json({ error: "Publishing service is not configured." }, { status: 503 });
  const client = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error } = await client.from("publishing_categories")
    .select("slug,name,description,icon,publishes_page,requires_asset,field_schema,sort_order")
    .eq("is_active", true).order("sort_order", { ascending: true });
  if (error) return NextResponse.json({ error: "Could not load publishing categories." }, { status: 503 });
  return NextResponse.json({ categories: data || [] }, { headers: { "Cache-Control": "public, max-age=60, s-maxage=300" } });
}
