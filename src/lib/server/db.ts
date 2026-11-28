import "server-only";
import { DATA_DIR } from "./data-dir";
import fs from "fs";
import path from "path";
import { createClient, type Client } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import * as schema from "./schema";

// Local dev: a SQLite file in ./data. Production: Turso (libSQL) — set DATABASE_URL + DATABASE_AUTH_TOKEN.
// Turso's free tier covers launch; the paid step is a flat monthly fee, not per-request billing.
function makeClient(): Client {
  const url = process.env.DATABASE_URL;
  if (url) return createClient({ url, authToken: process.env.DATABASE_AUTH_TOKEN });
  const dir = DATA_DIR;
  fs.mkdirSync(dir, { recursive: true });
  return createClient({ url: `file:${path.join(dir, "local.db")}` });
}

const g = globalThis as unknown as { __opClient?: Client; __opReady?: Promise<void> };
const client = (g.__opClient ??= makeClient());
export const db = drizzle(client, { schema });

/** Await before any query. Creates tables on first use. */
export function ready() {
  g.__opReady ??= (async () => {
    await client.executeMultiple(schema.SCHEMA_SQL);
    for (const m of schema.MIGRATIONS) {
      try {
        await client.execute(m);
      } catch (e) {
        if (!String(e).includes("duplicate column")) throw e;
      }
    }
  })();
  return g.__opReady;
}

export { client as rawClient };

/** Atomic sequence for gap-free invoice numbers (GST requires consecutive invoice serials). */
export async function nextCounter(name: string) {
  await ready();
  const r = await client.execute({
    sql: "INSERT INTO counters(name, value) VALUES(?, 1) ON CONFLICT(name) DO UPDATE SET value = value + 1 RETURNING value",
    args: [name],
  });
  return Number(r.rows[0].value);
}
