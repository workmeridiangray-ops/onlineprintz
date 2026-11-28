import "server-only";
import { and, desc, eq, gt, isNull, lt } from "drizzle-orm";
import { db, ready } from "./db";
import { abandonedCarts } from "./schema";
import { sendPlain } from "./email";
import type { CartLine } from "@/lib/order";

const now = () => new Date();

/** Upserted on every checkout-page tick where the email is valid and the cart prices to something > 0. */
export async function trackAbandonedCart(input: { email: string; name?: string; phone?: string; cart: CartLine[]; total: number }) {
  await ready();
  const email = input.email.trim().toLowerCase();
  if (!email || !input.cart.length || input.total <= 0) return;
  const existing = await db.select().from(abandonedCarts).where(eq(abandonedCarts.email, email));
  if (existing[0]) {
    await db
      .update(abandonedCarts)
      .set({
        name: input.name || existing[0].name,
        phone: input.phone || existing[0].phone,
        cartJson: JSON.stringify(input.cart),
        total: input.total,
        lastSeenAt: now(),
        // A customer actively changing their cart again is a fresh abandonment — let them be reminded again.
        remindedAt: null,
        convertedAt: null,
      })
      .where(eq(abandonedCarts.email, email));
  } else {
    await db.insert(abandonedCarts).values({ email, name: input.name ?? null, phone: input.phone ?? null, cartJson: JSON.stringify(input.cart), total: input.total, createdAt: now(), lastSeenAt: now() });
  }
}

/** Called once an order is actually placed for this email — stops it being reminded. */
export async function markCartConverted(email: string) {
  await ready();
  await db.update(abandonedCarts).set({ convertedAt: now() }).where(eq(abandonedCarts.email, email.trim().toLowerCase()));
}

// Manual "resend" from the admin page — bypasses the 1–72h window and the
// already-reminded guard, for a cart the admin wants to chase right now.
export async function remindCartNow(email: string) {
  await ready();
  const e = email.trim().toLowerCase();
  const [row] = await db.select().from(abandonedCarts).where(eq(abandonedCarts.email, e));
  if (!row) throw new Error("No abandoned cart on file for that email");
  const cart = JSON.parse(row.cartJson) as CartLine[];
  const itemCount = cart.reduce((n, l) => n + l.quantity, 0);
  const html = `<div style="font-family:Arial,sans-serif;color:#071B3A;max-width:520px;margin:auto;padding:24px">
    <h2 style="margin:0 0 12px">You left something in your cart</h2>
    <p>${row.name ? `Hi ${row.name}, you` : "You"} were ordering ${itemCount} item${itemCount === 1 ? "" : "s"} from Online Printz — it's still waiting for you.</p>
    <p style="margin:20px 0"><a href="${process.env.NEXT_PUBLIC_SITE_URL}/cart" style="background:#087FF5;color:#fff;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:bold">Finish your order</a></p>
  </div>`;
  await sendPlain(row.email, "You left something in your cart — Online Printz", html);
  await db.update(abandonedCarts).set({ remindedAt: now() }).where(eq(abandonedCarts.id, row.id));
}

export async function listAbandonedCarts() {
  await ready();
  const rows = await db.select().from(abandonedCarts).where(isNull(abandonedCarts.convertedAt)).orderBy(desc(abandonedCarts.lastSeenAt));
  return rows.map((r) => ({ ...r, cart: JSON.parse(r.cartJson) as CartLine[] }));
}

// Cron target: remind every cart last touched 1–72 hours ago, not already
// reminded, not converted. One reminder per cart keeps this from nagging.
export async function sendAbandonedCartReminders() {
  await ready();
  const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
  const threeDaysAgo = new Date(Date.now() - 72 * 60 * 60 * 1000);
  const rows = await db
    .select()
    .from(abandonedCarts)
    .where(and(isNull(abandonedCarts.convertedAt), isNull(abandonedCarts.remindedAt), lt(abandonedCarts.lastSeenAt, oneHourAgo), gt(abandonedCarts.lastSeenAt, threeDaysAgo)));

  let sent = 0;
  for (const row of rows) {
    const cart = JSON.parse(row.cartJson) as CartLine[];
    const itemCount = cart.reduce((n, l) => n + l.quantity, 0);
    const html = `<div style="font-family:Arial,sans-serif;color:#071B3A;max-width:520px;margin:auto;padding:24px">
      <h2 style="margin:0 0 12px">You left something in your cart</h2>
      <p>${row.name ? `Hi ${row.name}, you` : "You"} were ordering ${itemCount} item${itemCount === 1 ? "" : "s"} from Online Printz — it's still waiting for you.</p>
      <p style="margin:20px 0"><a href="${process.env.NEXT_PUBLIC_SITE_URL}/cart" style="background:#087FF5;color:#fff;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:bold">Finish your order</a></p>
      <p style="font-size:13px;color:#5B6B82">If you've already ordered elsewhere or changed your mind, no action needed.</p>
    </div>`;
    try {
      await sendPlain(row.email, "You left something in your cart — Online Printz", html);
      await db.update(abandonedCarts).set({ remindedAt: now() }).where(eq(abandonedCarts.id, row.id));
      sent++;
    } catch (e) {
      console.error("abandoned cart reminder failed", row.email, e);
    }
  }
  return { checked: rows.length, sent };
}
