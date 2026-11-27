import "server-only";
import crypto from "crypto";
import { cookies } from "next/headers";

// Single-password admin login for the founding team. Upgrade to per-user accounts when staff grows.
const COOKIE = "op_admin";
const TTL_MS = 7 * 864e5;
const SECRET = process.env.ADMIN_SESSION_SECRET || (process.env.NODE_ENV === "production" ? "" : "dev-admin-secret");

function adminPassword() {
  if (process.env.ADMIN_PASSWORD) return process.env.ADMIN_PASSWORD;
  return process.env.NODE_ENV === "production" ? null : "admin"; // dev default only
}

const sign = (exp: number) => crypto.createHmac("sha256", SECRET).update(`admin|${exp}`).digest("hex");

export function checkPassword(pw: string) {
  const real = adminPassword();
  if (!real || !SECRET) return false;
  const a = crypto.createHash("sha256").update(pw).digest();
  const b = crypto.createHash("sha256").update(real).digest();
  return crypto.timingSafeEqual(a, b);
}

export async function startSession() {
  const exp = Date.now() + TTL_MS;
  (await cookies()).set(COOKIE, `${exp}.${sign(exp)}`, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: TTL_MS / 1000 });
}

export async function endSession() {
  (await cookies()).delete(COOKIE);
}

export async function isAdmin() {
  if (!SECRET) return false;
  const v = (await cookies()).get(COOKIE)?.value;
  if (!v) return false;
  const [expS, sig] = v.split(".");
  const exp = Number(expS);
  if (!exp || Date.now() > exp || !sig) return false;
  const a = Buffer.from(sign(exp));
  const b = Buffer.from(sig);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
