import "server-only";
import { DATA_DIR } from "./data-dir";
import fs from "fs";
import path from "path";
import { eq } from "drizzle-orm";
import { db, ready } from "./db";
import { settings } from "./schema";
import { SITE_URL } from "./email";

// Google Drive via OAuth on the business's own Google account (works with personal Google One storage —
// service accounts can't, they have no storage quota). Scope drive.file: the app only sees files it created.
const CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;
export const driveConfigured = Boolean(CLIENT_ID && CLIENT_SECRET) || process.env.ARCHIVE_TEST_TARGET === "local";
export const REDIRECT_URI = `${SITE_URL}/api/admin/drive/callback`;
const ROOT_NAME = "Online Printz — Order Files";

type DriveState = { refreshToken: string; email: string; rootId?: string; connectedAt: string };

async function getState(): Promise<DriveState | null> {
  await ready();
  const [row] = await db.select().from(settings).where(eq(settings.key, "drive"));
  return row ? JSON.parse(row.value) : null;
}
async function setState(s: DriveState | null) {
  await ready();
  if (!s) return db.delete(settings).where(eq(settings.key, "drive"));
  const value = JSON.stringify(s);
  await db.insert(settings).values({ key: "drive", value }).onConflictDoUpdate({ target: settings.key, set: { value } });
}

export async function driveStatus() {
  if (process.env.ARCHIVE_TEST_TARGET === "local") return { connected: true, email: "local test folder (./data/drive-test)" };
  const s = await getState();
  return s ? { connected: true, email: s.email } : { connected: false, email: null };
}

export function authUrl(state: string) {
  const q = new URLSearchParams({
    client_id: CLIENT_ID!,
    redirect_uri: REDIRECT_URI,
    response_type: "code",
    scope: "https://www.googleapis.com/auth/drive.file openid email",
    access_type: "offline",
    prompt: "consent",
    state,
  });
  return `https://accounts.google.com/o/oauth2/v2/auth?${q}`;
}

export async function connectWithCode(code: string) {
  const r = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ code, client_id: CLIENT_ID!, client_secret: CLIENT_SECRET!, redirect_uri: REDIRECT_URI, grant_type: "authorization_code" }),
  });
  const d = await r.json();
  if (!r.ok || !d.refresh_token) throw new Error(d.error_description ?? "Google didn't return a refresh token — try connecting again");
  const info = await fetch("https://openidconnect.googleapis.com/v1/userinfo", { headers: { Authorization: `Bearer ${d.access_token}` } }).then((x) => x.json());
  await setState({ refreshToken: d.refresh_token, email: info.email ?? "Google account", connectedAt: new Date().toISOString() });
}

export async function disconnect() {
  await setState(null);
}

async function accessToken(s: DriveState) {
  const r = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ refresh_token: s.refreshToken, client_id: CLIENT_ID!, client_secret: CLIENT_SECRET!, grant_type: "refresh_token" }),
  });
  const d = await r.json();
  if (!r.ok) throw new Error(`Google Drive access was revoked or expired — reconnect Drive in Settings (${d.error})`);
  return d.access_token as string;
}

/** Uploader bound to one access token, with a folder cache for the run. */
export async function openDrive() {
  if (process.env.ARCHIVE_TEST_TARGET === "local") return localTestDrive();
  const s = await getState();
  if (!s) throw new Error("Google Drive isn't connected");
  const token = await accessToken(s);
  const auth = { Authorization: `Bearer ${token}` };
  const folders = new Map<string, string>();

  async function folder(name: string, parent?: string): Promise<string> {
    const k = `${parent ?? "root"}/${name}`;
    if (folders.has(k)) return folders.get(k)!;
    const q = `name='${name.replace(/'/g, "\\'")}' and mimeType='application/vnd.google-apps.folder' and trashed=false and '${parent ?? "root"}' in parents`;
    const found = await fetch(`https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(q)}&fields=files(id)`, { headers: auth }).then((r) => r.json());
    let id: string | undefined = found.files?.[0]?.id;
    if (!id) {
      const r = await fetch("https://www.googleapis.com/drive/v3/files?fields=id", {
        method: "POST",
        headers: { ...auth, "Content-Type": "application/json" },
        body: JSON.stringify({ name, mimeType: "application/vnd.google-apps.folder", parents: parent ? [parent] : undefined }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(`Drive folder: ${d.error?.message ?? r.status}`);
      id = d.id as string;
    }
    folders.set(k, id);
    return id;
  }

  return {
    async upload(pathParts: string[], fileName: string, bytes: Uint8Array) {
      let parent = await folder(ROOT_NAME);
      for (const p of pathParts) parent = await folder(p, parent);
      const init = await fetch("https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&fields=id,webViewLink", {
        method: "POST",
        headers: { ...auth, "Content-Type": "application/json", "X-Upload-Content-Length": String(bytes.byteLength) },
        body: JSON.stringify({ name: fileName, parents: [parent] }),
      });
      if (!init.ok) throw new Error(`Drive upload start failed (${init.status})`);
      const put = await fetch(init.headers.get("location")!, { method: "PUT", headers: { "Content-Length": String(bytes.byteLength) }, body: Buffer.from(bytes) });
      const d = await put.json();
      if (!put.ok || !d.id) throw new Error(`Drive upload failed (${put.status})`);
      return { id: d.id as string, link: (d.webViewLink as string) ?? `https://drive.google.com/file/d/${d.id}/view` };
    },
  };
}

/** Test double: writes to ./data/drive-test so the archive job can be exercised without Google. */
function localTestDrive() {
  return {
    async upload(pathParts: string[], fileName: string, bytes: Uint8Array) {
      const dir = path.join(DATA_DIR, "drive-test", ROOT_NAME, ...pathParts);
      await fs.promises.mkdir(dir, { recursive: true });
      await fs.promises.writeFile(path.join(dir, fileName), bytes);
      const id = `local-${Date.now().toString(36)}`;
      return { id, link: `file://${path.join(dir, fileName)}` };
    },
  };
}
