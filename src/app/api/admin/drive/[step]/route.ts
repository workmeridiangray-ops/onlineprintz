import crypto from "crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { can } from "@/lib/server/admin-auth";
import { authUrl, connectWithCode } from "@/lib/server/drive";
import { SITE_URL } from "@/lib/server/email";

// /api/admin/drive/connect → Google consent → /api/admin/drive/callback
export async function GET(req: Request, { params }: { params: Promise<{ step: string }> }) {
  if (!(await can("settings"))) return NextResponse.redirect(`${SITE_URL}/admin/login`);
  const { step } = await params;
  const jar = await cookies();
  if (step === "connect") {
    if (!process.env.GOOGLE_CLIENT_ID) return NextResponse.redirect(`${SITE_URL}/admin/settings?drive=not-configured`);
    const state = crypto.randomBytes(16).toString("hex");
    jar.set("op_drive_state", state, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", maxAge: 600, path: "/" });
    return NextResponse.redirect(authUrl(state));
  }
  if (step === "callback") {
    const u = new URL(req.url);
    const expected = jar.get("op_drive_state")?.value;
    jar.delete("op_drive_state");
    if (!expected || u.searchParams.get("state") !== expected) return NextResponse.redirect(`${SITE_URL}/admin/settings?drive=error`);
    try {
      await connectWithCode(u.searchParams.get("code") ?? "");
      return NextResponse.redirect(`${SITE_URL}/admin/settings?drive=connected`);
    } catch {
      return NextResponse.redirect(`${SITE_URL}/admin/settings?drive=error`);
    }
  }
  return NextResponse.json({ error: "Unknown" }, { status: 404 });
}
