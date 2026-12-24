import "server-only";
import crypto from "crypto";
import { eq } from "drizzle-orm";
import { db, ready } from "./db";
import { settings } from "./schema";
import { SITE_URL } from "./email";
import { SITEMAPS, sitemapEntries } from "@/lib/sitemaps";

// IndexNow tells Bing (which also feeds Copilot and other AI search) about new and changed pages.
// The key is public by design; it only proves the sender controls the site. Served at /indexnow.txt.
export const indexNowKey = () => crypto.createHash("sha256").update(`indexnow|${process.env.ADMIN_SESSION_SECRET ?? ""}`).digest("hex").slice(0, 32);

export async function submitChangedPages() {
  const host = new URL(SITE_URL).hostname;
  if (!SITE_URL.startsWith("https://") || host.endsWith("hostingersite.com") || !process.env.ADMIN_SESSION_SECRET) return { skipped: "not the live domain" };
  await ready();
  const [row] = await db.select().from(settings).where(eq(settings.key, "indexnow:last"));
  const last: string = row ? JSON.parse(row.value) : "";
  const today = new Date().toISOString().slice(0, 10);
  const all = (await Promise.all(SITEMAPS.map(sitemapEntries))).flat();
  // First run sends everything; after that only pages dated on or after the last run.
  const urlList = all.filter((e) => !last || (e.lastmod && e.lastmod >= last)).map((e) => e.loc).slice(0, 10_000);
  if (urlList.length) {
    const r = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      signal: AbortSignal.timeout(20_000),
      body: JSON.stringify({ host, key: indexNowKey(), keyLocation: `${SITE_URL}/indexnow.txt`, urlList }),
    });
    if (!r.ok) throw new Error(`IndexNow ${r.status}`);
  }
  const value = JSON.stringify(today);
  await db.insert(settings).values({ key: "indexnow:last", value }).onConflictDoUpdate({ target: settings.key, set: { value } });
  return { sent: urlList.length };
}
