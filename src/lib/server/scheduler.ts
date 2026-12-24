import "server-only";
import { rawClient, ready } from "./db";
import { sendAbandonedCartReminders } from "./abandoned-carts";
import { runArchive } from "./archive";
import { submitChangedPages } from "./indexnow";
import { driveStatus } from "./drive";

// Built-in replacement for an external cron on hosts that run one long-lived Node process (Hostinger).
// Turned on with INTERNAL_CRON=1. The /api/cron/* endpoints still work for external schedulers.
const TICK = 15 * 60_000;

/** True for exactly one process per job per slot, even if the app runs several workers. */
async function claim(job: string, slot: string) {
  await ready();
  const r = await rawClient.execute({
    sql: "INSERT INTO settings(key, value) VALUES(?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value WHERE settings.value != excluded.value RETURNING key",
    args: [`cron:${job}`, JSON.stringify(slot)],
  });
  return r.rows.length > 0;
}

export async function tick(now = new Date()) {
  const ist = new Date(now.getTime() + 5.5 * 3600e3).toISOString(); // slots follow Indian time
  if (await claim("abandoned-carts", ist.slice(0, 13))) await sendAbandonedCartReminders();
  if (await claim("indexnow", ist.slice(0, 10))) await submitChangedPages().catch((e) => console.error("[cron] indexnow", e));
  if (Number(ist.slice(11, 13)) >= 2 && (await driveStatus()).connected && (await claim("archive", ist.slice(0, 10)))) await runArchive({ limit: 40 });
}

export function startScheduler() {
  const g = globalThis as unknown as { __opCron?: NodeJS.Timeout };
  if (g.__opCron) return;
  const run = () => tick().catch((e) => console.error("[cron]", e));
  g.__opCron = setInterval(run, TICK);
  g.__opCron.unref();
  setTimeout(run, 30_000).unref();
  console.log("[cron] built-in scheduler on");
}
