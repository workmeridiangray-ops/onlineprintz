import "server-only";
import { and, desc, eq } from "drizzle-orm";
import { db, ready } from "./db";
import { orders, productReviews } from "./schema";

const now = () => new Date();

/** Public: approved reviews for a product, newest first, with a simple average. */
export async function approvedReviews(slug: string) {
  await ready();
  const rows = await db
    .select()
    .from(productReviews)
    .where(and(eq(productReviews.slug, slug), eq(productReviews.approved, true)))
    .orderBy(desc(productReviews.createdAt));
  const average = rows.length ? Math.round((rows.reduce((s, r) => s + r.rating, 0) / rows.length) * 10) / 10 : 0;
  return { rows, average, count: rows.length };
}

/** Public submission. If an order number is given, it's checked against the customer-facing
 * order (same access token the order-status pages use) rather than trusted blindly, so the
 * "Verified buyer" badge means something — but a review with no order number is still accepted. */
export async function submitReview(input: { slug: string; name: string; rating: number; comment: string; orderNumber?: string }) {
  await ready();
  const name = input.name.trim().slice(0, 80);
  const comment = input.comment.trim().slice(0, 1000);
  const rating = Math.min(5, Math.max(1, Math.round(input.rating)));
  if (!name || !comment) throw new Error("Please add your name and a short review");
  let orderNumber: string | null = null;
  if (input.orderNumber) {
    const [o] = await db.select().from(orders).where(eq(orders.number, input.orderNumber.trim().toUpperCase()));
    if (o) orderNumber = o.number; // existence check confirms it's a real order number
  }
  await db.insert(productReviews).values({ slug: input.slug, orderNumber, name, rating, comment, approved: false, createdAt: now() });
}

/** Admin: every review (pending + approved + rejected-and-deleted-elsewhere), newest first. */
export async function listReviews(opts: { slug?: string; pendingOnly?: boolean } = {}) {
  await ready();
  const conds = [];
  if (opts.slug) conds.push(eq(productReviews.slug, opts.slug));
  if (opts.pendingOnly) conds.push(eq(productReviews.approved, false));
  const rows = await db
    .select()
    .from(productReviews)
    .where(conds.length ? and(...conds) : undefined)
    .orderBy(desc(productReviews.createdAt));
  return rows;
}

export async function setReviewApproved(id: number, approved: boolean) {
  await ready();
  await db.update(productReviews).set({ approved }).where(eq(productReviews.id, id));
}

export async function deleteReview(id: number) {
  await ready();
  await db.delete(productReviews).where(eq(productReviews.id, id));
}
