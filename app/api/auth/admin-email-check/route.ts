import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
      return NextResponse.json({ requiresAdminLogin: false }, { headers: { "Cache-Control": "no-store" } });
    }
    const adminEmails = (process.env.INDEXINGO_ADMIN_EMAILS || "")
      .split(",").map((value) => value.trim().toLowerCase()).filter(Boolean);
    return NextResponse.json(
      { requiresAdminLogin: adminEmails.includes(email) },
      { headers: { "Cache-Control": "no-store, max-age=0", "Vary": "Origin" } }
    );
  } catch {
    return NextResponse.json({ error: "Unable to check the account sign-in route." }, { status: 400, headers: { "Cache-Control": "no-store" } });
  }
}
