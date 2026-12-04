import { NextRequest, NextResponse } from "next/server";
import { createRequestSupabaseClient } from "@/lib/supabase/request";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const auth = await createRequestSupabaseClient(request);
  if (!auth.client || !auth.user) {
    return NextResponse.json({ isAdmin: false, error: auth.error || "Sign-in required." }, { status: auth.status || 401 });
  }

  const { data, error } = await auth.client.rpc("is_indexingo_admin");
  if (error) {
    return NextResponse.json({ isAdmin: false, error: "Could not verify administrator permissions." }, { status: 503 });
  }
  if (data !== true) {
    return NextResponse.json({ isAdmin: false, error: "This account is not authorized for administrator access." }, { status: 403 });
  }

  return NextResponse.json(
    { isAdmin: true, role: "authorized" },
    { headers: { "Cache-Control": "no-store, max-age=0" } }
  );
}
