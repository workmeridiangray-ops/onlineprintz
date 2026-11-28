import { NextResponse } from "next/server";
import { sendAbandonedCartReminders } from "@/lib/server/abandoned-carts";

// Same auth pattern as /api/cron/archive. Not on Vercel here, so nothing calls
// this on a schedule by itself yet — point an external scheduler (a Hostinger
// cron job, GitHub Actions scheduled workflow, or cron-job.org) at this URL
// with "Authorization: Bearer $CRON_SECRET" once a day.
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json(await sendAbandonedCartReminders());
}
