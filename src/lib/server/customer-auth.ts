import "server-only";
import crypto from "crypto";
import { cookies } from "next/headers";
import { eq } from "drizzle-orm";
import { db, ready } from "./db";
import { loginCodes } from "./schema";
import { sendLoginCode } from "./email";

// Passwordless customer login: a 6-digit code sent to the email used at checkout.
const COOKIE = "op_cust";
const TTL_MS = 30 * 864e5;
const SECRET = process.env.CUSTOMER_SESSION_SECRET || process.env.ADMIN_SESSION_SECRET || (process.env.NODE_ENV === "production" ? "" : "dev-customer-secret");
const hmac = (s: string) => crypto.createHmac("sha256", SECRET).update(s).digest("hex");
const eqSafe = (a: string, b: string) => {
  const A = Buffer.from(a);
  const B = Buffer.from(b);
  return A.length === B.length && crypto.timingSafeEqual(A, B);
};

export async function requestCode(emailRaw: string) {
  if (!SECRET) throw new Error("Accounts aren't configured");
  await ready();
  const email = emailRaw.trim().toLowerCase();
  const [existing] = await db.select().from(loginCodes).where(eq(loginCodes.email, email));
  // One code per minute per email.
  if (existing && existing.expiresAt.getTime() - 9 * 60_000 > Date.now()) throw new Error("A code was just sent — wait a minute before asking again");
  const code = String(crypto.randomInt(100000, 1000000));
  const row = { codeHash: hmac(`${email}|${code}`), expiresAt: new Date(Date.now() + 10 * 60_000), attempts: 0 };
  await db.insert(loginCodes).values({ email, ...row }).onConflictDoUpdate({ target: loginCodes.email, set: row });
  await sendLoginCode(email, code);
  return process.env.BREVO_API_KEY || process.env.NODE_ENV === "production" ? null : code; // dev convenience only
}

export async function verifyCode(emailRaw: string, code: string) {
  await ready();
  const email = emailRaw.trim().toLowerCase();
  const [row] = await db.select().from(loginCodes).where(eq(loginCodes.email, email));
  if (!row || row.expiresAt.getTime() < Date.now()) throw new Error("This code has expired — request a new one");
  if (row.attempts >= 5) throw new Error("Too many attempts — request a new code");
  await db.update(loginCodes).set({ attempts: row.attempts + 1 }).where(eq(loginCodes.email, email));
  if (!eqSafe(row.codeHash, hmac(`${email}|${code.trim()}`))) throw new Error("That code isn't right");
  await db.delete(loginCodes).where(eq(loginCodes.email, email));
  const exp = Date.now() + TTL_MS;
  const payload = Buffer.from(`${email}|${exp}`).toString("base64url");
  (await cookies()).set(COOKIE, `${payload}.${hmac(payload)}`, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: TTL_MS / 1000 });
}

export async function customerEmail(): Promise<string | null> {
  if (!SECRET) return null;
  const v = (await cookies()).get(COOKIE)?.value;
  if (!v) return null;
  const [payload, sig] = v.split(".");
  if (!payload || !sig || !eqSafe(hmac(payload), sig)) return null;
  const [email, exp] = Buffer.from(payload, "base64url").toString().split("|");
  return Number(exp) > Date.now() ? email : null;
}

export async function signOutCustomer() {
  (await cookies()).delete(COOKIE);
}
