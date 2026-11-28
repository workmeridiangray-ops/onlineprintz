import { NextResponse } from "next/server";
import { runArchive } from "@/lib/server/archive";
import { driveStatus } from "@/lib/server/drive";

// Called daily by Vercel Cron (vercel.json). Vercel sends "Authorization: Bearer $CRON_SECRET".
export const maxDuration = 300;

export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!(await driveStatus()).connected) return NextResponse.json({ skipped: "Google Drive not connected" });
  return NextResponse.json(await runArchive({ limit: 40 }));
}
