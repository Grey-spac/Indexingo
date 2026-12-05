import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

function safeNext(value: string | null) {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return "/workspace";
  return value;
}

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const next = safeNext(request.nextUrl.searchParams.get("next"));
  const error = request.nextUrl.searchParams.get("error_description") || request.nextUrl.searchParams.get("error");
  if (error || !code) {
    const url = new URL("/account", request.nextUrl.origin);
    url.searchParams.set("authError", error ? "provider_auth_failed" : "missing_code");
    return NextResponse.redirect(url);
  }
  try {
    const supabase = await createServerSupabaseClient();
    const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);
    if (exchangeError) {
      const url = new URL("/account", request.nextUrl.origin);
      url.searchParams.set("authError", "callback_failed");
      return NextResponse.redirect(url);
    }
    const { data: { user } } = await supabase.auth.getUser();
    const allowlist = (process.env.INDEXINGO_ADMIN_EMAILS || "").split(",").map((email) => email.trim().toLowerCase()).filter(Boolean);
    if (user?.email && allowlist.includes(user.email.trim().toLowerCase())) {
      const { data: isAdmin } = await supabase.rpc("is_indexingo_owner_or_admin");
      if (isAdmin === true) {
        await supabase.auth.signOut({ scope: "local" });
        return NextResponse.redirect(new URL("/account?adminLogin=1", request.nextUrl.origin));
      }
    }
    return NextResponse.redirect(new URL(next, request.nextUrl.origin));
  } catch {
    const url = new URL("/account", request.nextUrl.origin);
    url.searchParams.set("authError", "callback_failed");
    return NextResponse.redirect(url);
  }
}
