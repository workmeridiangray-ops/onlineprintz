import "server-only";
import { and, eq, isNotNull, isNull, lt } from "drizzle-orm";
import { db, ready } from "./db";
import { orderItems, orders, settings } from "./schema";
import { deleteObject, readObject } from "./storage";
import { openDrive } from "./drive";
import { getSettings } from "./store";
import { logEvent } from "./orders";

export type ArchiveResult = { at: string; moved: number; failed: number; skipped: number; remaining: number; errors: string[]; days: number };

/**
 * Moves artwork of orders that were delivered / cancelled more than N days ago from R2 to Google Drive,
 * then deletes it from R2. Upload is confirmed before anything is deleted. Safe to run repeatedly.
 */
export async function runArchive({ limit = 25 }: { limit?: number } = {}): Promise<ArchiveResult> {
  await ready();
  const days = Math.max(1, (await getSettings()).archiveAfterDays || 30);
  const cutoff = new Date(Date.now() - days * 864e5);
  const due = await db
    .select({ item: orderItems, order: orders })
    .from(orderItems)
    .innerJoin(orders, eq(orderItems.orderId, orders.id))
    .where(and(isNotNull(orders.closedAt), lt(orders.closedAt, cutoff), isNotNull(orderItems.fileKey), isNull(orderItems.archivedAt)))
    .limit(limit + 1);

  const result: ArchiveResult = { at: new Date().toISOString(), moved: 0, failed: 0, skipped: 0, remaining: Math.max(0, due.length - limit), errors: [], days };
  if (!due.length) return save(result);

  const drive = await openDrive();
  for (const { item, order } of due.slice(0, limit)) {
    try {
      const bytes = await readObject(item.fileKey!);
      if (!bytes) {
        // Already gone from storage — record it so we don't retry forever.
        await db.update(orderItems).set({ archivedAt: new Date(), driveLink: null }).where(eq(orderItems.id, item.id));
        result.skipped++;
        continue;
      }
      const month = new Date(order.createdAt.getTime() + 5.5 * 3600e3).toISOString().slice(0, 7);
      const ext = item.fileKey!.split(".").pop();
      const base = (item.fileName || `artwork.${ext}`).replace(/[\\/:*?"<>|]/g, "_");
      const up = await drive.upload([month, order.number], `${item.name} — ${base}`, bytes);
      await db.update(orderItems).set({ archivedAt: new Date(), driveFileId: up.id, driveLink: up.link }).where(eq(orderItems.id, item.id));
      await deleteObject(item.fileKey!); // only after the Drive copy is confirmed
      await logEvent(order.id, "file", `Artwork for ${item.name} archived to Google Drive`, "system");
      result.moved++;
    } catch (e) {
      result.failed++;
      result.errors.push(`${order.number} / ${item.name}: ${e instanceof Error ? e.message : e}`);
    }
  }
  return save(result);
}

async function save(r: ArchiveResult) {
  const value = JSON.stringify(r);
  await db.insert(settings).values({ key: "archive_last", value }).onConflictDoUpdate({ target: settings.key, set: { value } });
  return r;
}

export async function lastArchiveRun(): Promise<ArchiveResult | null> {
  await ready();
  const [row] = await db.select().from(settings).where(eq(settings.key, "archive_last"));
  return row ? JSON.parse(row.value) : null;
}
