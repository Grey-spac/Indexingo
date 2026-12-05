import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return response;

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  const { data: { user } } = await supabase.auth.getUser();
  const pathname = request.nextUrl.pathname;
  const protectedPath = pathname === "/account/security";
  const adminPath = pathname === "/admin" || pathname.startsWith("/admin/");
  const adminLoginPath = pathname === "/admin/login";
  const memberAccountPath = pathname === "/account";

  if (protectedPath && !user) {
    const target = request.nextUrl.clone();
    target.pathname = "/account";
    target.searchParams.set("next", pathname);
    return NextResponse.redirect(target);
  }

  if (memberAccountPath && user) {
    const allowlist = (process.env.INDEXINGO_ADMIN_EMAILS || "")
      .split(",").map((email) => email.trim().toLowerCase()).filter(Boolean);
    const email = user.email?.trim().toLowerCase() || "";
    if (email && allowlist.includes(email)) {
      const { data: isAdmin } = await supabase.rpc("is_indexingo_owner_or_admin");
      if (isAdmin === true) {
        const target = request.nextUrl.clone();
        target.pathname = "/admin/profile";
        target.search = "";
        return NextResponse.redirect(target);
      }
    }
  }

  if (adminPath && !adminLoginPath) {
    if (!user) {
      const target = request.nextUrl.clone();
      target.pathname = "/admin/login";
      target.searchParams.set("next", pathname);
      return NextResponse.redirect(target);
    }
    const allowlist = (process.env.INDEXINGO_ADMIN_EMAILS || "")
      .split(",").map((email) => email.trim().toLowerCase()).filter(Boolean);
    const email = user.email?.trim().toLowerCase() || "";
    if (!email || !allowlist.includes(email)) {
      const target = request.nextUrl.clone();
      target.pathname = "/account";
      target.searchParams.set("admin", "unauthorized");
      return NextResponse.redirect(target);
    }
    const { data: allowed, error } = await supabase.rpc("is_indexingo_owner_or_admin");
    if (error || allowed !== true) {
      const target = request.nextUrl.clone();
      target.pathname = "/account";
      target.searchParams.set("admin", "unauthorized");
      return NextResponse.redirect(target);
    }
  }
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
