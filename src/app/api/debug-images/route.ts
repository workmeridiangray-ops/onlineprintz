import { NextResponse } from "next/server";
import { db } from "@/lib/server/db";
import { products, settings } from "@/lib/server/schema";
import { eq, like } from "drizzle-orm";
import fs from "fs";
import path from "path";

export async function GET() {
  const migRows = await db.select().from(settings).where(like(settings.key, "migration:images%"));
  const prodRows = await db.select().from(products);
  let withImg = 0, multi = 0;
  const sample: unknown[] = [];
  for (const r of prodRows) {
    const d = JSON.parse(r.data);
    const n = d.images?.length ?? 0;
    if (n > 0) withImg++;
    if (n > 1) multi++;
    if (r.slug === "3d-dome-stickers") sample.push({ slug: r.slug, images: d.images });
  }
  const dir = path.join(process.cwd(), "src/lib/server/seed/images");
  let dirInfo: unknown = null;
  try {
    const files = fs.readdirSync(dir);
    dirInfo = { exists: true, count: files.length, sampleExists: fs.existsSync(path.join(dir, "3d-dome-stickers-hero-assortment.jpg")) };
  } catch (e) {
    dirInfo = { exists: false, error: String(e) };
  }
  return NextResponse.json({
    cwd: process.cwd(),
    migrations: migRows,
    totalProducts: prodRows.length,
    withImg,
    multi,
    sample,
    dirInfo,
  });
}
