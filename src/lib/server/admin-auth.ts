import "server-only";
import crypto from "crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { asc, eq, sql } from "drizzle-orm";
import { db, ready } from "./db";
import { staff } from "./schema";
import { isRole, roleCan, type Perm, type Role } from "@/lib/roles";

// Two ways in: the owner password (ADMIN_PASSWORD, no email) and per-person staff accounts with a role.
const COOKIE = "op_admin";
const TTL_MS = 7 * 864e5;
const SECRET = process.env.ADMIN_SESSION_SECRET || (process.env.NODE_ENV === "production" ? "" : "dev-admin-secret");

export type Session = { id: number; name: string; role: Role };

function ownerPassword() {
  if (process.env.ADMIN_PASSWORD) return process.env.ADMIN_PASSWORD;
  return process.env.NODE_ENV === "production" ? null : "admin"; // dev default only
}

const hmac = (s: string) => crypto.createHmac("sha256", SECRET).update(s).digest("hex");
const safeEqual = (a: string, b: string) => {
  const A = Buffer.from(a);
  const B = Buffer.from(b);
  return A.length === B.length && crypto.timingSafeEqual(A, B);
};
/** Changing ADMIN_PASSWORD signs every owner session out. */
const ownerVersion = () => hmac(`owner|${ownerPassword() ?? ""}`).slice(0, 12);

const scrypt = (pw: string, salt: string) =>
  new Promise<string>((res, rej) => crypto.scrypt(pw, salt, 32, (e, k) => (e ? rej(e) : res(k.toString("hex")))));

async function hashPassword(pw: string) {
  const salt = crypto.randomBytes(16).toString("hex");
  return `${salt}:${await scrypt(pw, salt)}`;
}

// ── Sign-in throttle: per address and per account ───────────────────
const fails = new Map<string, number[]>();
const WINDOW = 15 * 60_000;
const recent = (k: string) => (fails.get(k) ?? []).filter((t) => Date.now() - t < WINDOW);

export async function signIn(emailRaw: string, password: string, ip: string) {
  if (!SECRET) throw new Error("Admin sign-in isn't configured on this server");
  const email = emailRaw.trim().toLowerCase();
  const keys: [string, number][] = [[`ip:${ip}`, 10], [`who:${email || "owner"}`, 30]];
  if (keys.some(([k, max]) => recent(k).length >= max)) throw new Error("Too many attempts. Wait 15 minutes and try again.");

  let token: string | null = null;
  if (!email) {
    const real = ownerPassword();
    if (real && safeEqual(hmac(password), hmac(real))) token = `0.${ownerVersion()}`;
  } else {
    await ready();
    const [s] = await db.select().from(staff).where(eq(staff.email, email));
    const [salt, hash] = (s?.passwordHash ?? "none:none").split(":");
    const ok = safeEqual(await scrypt(password, salt), hash); // always hash, so timing doesn't reveal which emails exist
    if (s?.active && ok) {
      token = `${s.id}.${s.sessionVersion}`;
      await db.update(staff).set({ lastLoginAt: new Date() }).where(eq(staff.id, s.id));
    }
  }
  if (!token) {
    if (fails.size > 5000) fails.clear();
    for (const [k] of keys) fails.set(k, [...recent(k), Date.now()]);
    throw new Error(email ? "Wrong email or password" : "Wrong password");
  }
  for (const [k] of keys) fails.delete(k);
  const body = `${token}.${Date.now() + TTL_MS}`;
  (await cookies()).set(COOKIE, `${body}.${hmac(body)}`, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: TTL_MS / 1000 });
}

export async function endSession() {
  (await cookies()).delete(COOKIE);
}

/** The signed-in person, or null. Checked against the database, so removing access takes effect immediately. */
export const currentStaff = cache(async (): Promise<Session | null> => {
  if (!SECRET) return null;
  const parts = (await cookies()).get(COOKIE)?.value.split(".");
  if (parts?.length !== 4) return null;
  const [id, ver, exp, sig] = parts;
  if (!safeEqual(hmac(`${id}.${ver}.${exp}`), sig) || !(Number(exp) > Date.now())) return null;
  if (id === "0") return ownerPassword() && safeEqual(ver, ownerVersion()) ? { id: 0, name: "Owner", role: "owner" } : null;
  await ready();
  const [s] = await db.select().from(staff).where(eq(staff.id, Number(id)));
  if (!s?.active || String(s.sessionVersion) !== ver || !isRole(s.role)) return null;
  return { id: s.id, name: s.name, role: s.role };
});

export const isAdmin = async () => Boolean(await currentStaff());
export async function can(perm: Perm) {
  const s = await currentStaff();
  return Boolean(s && roleCan(s.role, perm));
}

/** Page guard: sends signed-out people to login and people without the permission back to orders. */
export async function requirePerm(perm: Perm): Promise<Session> {
  const s = await currentStaff();
  if (!s) redirect("/admin/login");
  if (!roleCan(s.role, perm)) redirect("/admin?denied=1");
  return s;
}

// ── Staff management (owner only) ───────────────────────────────────
export async function listStaff() {
  await ready();
  const rows = await db.select().from(staff).orderBy(asc(staff.name));
  return rows.map((s) => ({ id: s.id, email: s.email, name: s.name, role: s.role, active: s.active, lastLoginAt: s.lastLoginAt?.toISOString() ?? null }));
}

const checkNewPassword = (pw: string) => {
  if (pw.length < 10) throw new Error("Use a password of at least 10 characters");
};

export async function saveStaff(input: { id?: number; name?: string; email?: string; role?: string; password?: string; active?: boolean }) {
  await ready();
  const password = String(input.password ?? "");
  if (input.role !== undefined && !isRole(input.role)) throw new Error("Choose a role");
  if (!input.id) {
    const name = String(input.name ?? "").trim().slice(0, 80);
    const email = String(input.email ?? "").trim().toLowerCase();
    if (name.length < 2) throw new Error("Enter their name");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Enter a valid email");
    if (!isRole(input.role)) throw new Error("Choose a role");
    checkNewPassword(password);
    const [dupe] = await db.select({ id: staff.id }).from(staff).where(eq(staff.email, email));
    if (dupe) throw new Error("Someone with that email already has a login");
    await db.insert(staff).values({ name, email, role: input.role, passwordHash: await hashPassword(password), createdAt: new Date() });
    return;
  }
  if (password) checkNewPassword(password);
  await db
    .update(staff)
    .set({
      ...(input.role ? { role: input.role } : {}),
      ...(input.active === undefined ? {} : { active: Boolean(input.active) }),
      ...(password ? { passwordHash: await hashPassword(password) } : {}),
      sessionVersion: sql`${staff.sessionVersion} + 1`,
    })
    .where(eq(staff.id, input.id));
}
