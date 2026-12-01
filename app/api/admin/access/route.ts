import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const authorization = request.headers.get("authorization") || "";
  const token = authorization.startsWith("Bearer ") ? authorization.slice(7).trim() : "";
  if (!token) return NextResponse.json({ isAdmin: false, error: "Sign-in required." }, { status: 401 });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  const admins = (process.env.INDEXINGO_ADMIN_EMAILS || "").split(",").map((value) => value.trim().toLowerCase()).filter(Boolean);
  if (!url || !key) return NextResponse.json({ isAdmin: false, error: "Authentication service is not configured." }, { status: 503 });
  if (!admins.length) return NextResponse.json({ isAdmin: false, error: "Admin access is not configured. Set INDEXINGO_ADMIN_EMAILS in Vercel." }, { status: 503 });
  const supabase = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data.user?.email) return NextResponse.json({ isAdmin: false, error: "Your session is invalid or expired. Please sign in again." }, { status: 401 });
  if (!admins.includes(data.user.email.toLowerCase())) return NextResponse.json({ isAdmin: false, error: "This account is not authorized for administrator access." }, { status: 403 });
  return NextResponse.json({ isAdmin: true }, { headers: { "Cache-Control": "no-store, max-age=0" } });
}
