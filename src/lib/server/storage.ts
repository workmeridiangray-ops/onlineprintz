import "server-only";
import { DATA_DIR } from "./data-dir";
import crypto from "crypto";
import fs from "fs";
import path from "path";
import { DeleteObjectCommand, GetObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

// Cloudflare R2 (S3-compatible, no egress fees). Without R2 env vars, files go to ./data/uploads (dev only).
const accountId = process.env.R2_ACCOUNT_ID;
const accessKeyId = process.env.R2_ACCESS_KEY_ID;
const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;
const bucket = process.env.R2_BUCKET;
export const r2Enabled = Boolean(accountId && accessKeyId && secretAccessKey && bucket);

const s3 = r2Enabled
  ? new S3Client({ region: "auto", endpoint: `https://${accountId}.r2.cloudflarestorage.com`, credentials: { accessKeyId: accessKeyId!, secretAccessKey: secretAccessKey! } })
  : null;

export const ALLOWED_EXT = ["pdf", "ai", "cdr", "psd", "png", "jpg", "jpeg", "eps", "tif", "tiff", "zip", "xlsx", "xls", "csv", "doc", "docx"];
export const MAX_BYTES = 200 * 1024 * 1024; // 200 MB

const LOCAL_DIR = path.join(DATA_DIR, "uploads");
const SECRET = process.env.UPLOAD_SIGNING_SECRET || process.env.ADMIN_SESSION_SECRET || "dev-only-upload-secret";

export function validateFile(name: string, size: number): string | null {
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  if (!ALLOWED_EXT.includes(ext)) return `File type .${ext} isn't supported. Use PDF, AI, CDR, PSD, EPS, TIFF, PNG, JPG, ZIP, Excel or Word.`;
  if (!size || size > MAX_BYTES) return "Files must be under 200 MB. For larger files, upload a ZIP or contact support.";
  return null;
}

export const IMAGE_EXT = ["jpg", "jpeg", "png", "webp", "avif"];

export function validateImage(name: string, size: number): string | null {
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  if (!IMAGE_EXT.includes(ext)) return "Use JPG, PNG, WebP or AVIF images";
  if (!size || size > 15 * 1024 * 1024) return "Images must be under 15 MB";
  return null;
}

export function newKey(name: string, prefix: "artwork" | "media" = "artwork") {
  const ext = name.split(".").pop()!.toLowerCase();
  const d = new Date();
  return `${prefix}/${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, "0")}/${crypto.randomBytes(12).toString("hex")}.${ext}`;
}

const sign = (key: string, exp: number) => crypto.createHmac("sha256", SECRET).update(`${key}|${exp}`).digest("hex");

/** URL the browser PUTs the file to directly (R2 presigned, or our local endpoint in dev). */
export async function uploadUrl(key: string, contentType: string) {
  if (s3) return getSignedUrl(s3, new PutObjectCommand({ Bucket: bucket, Key: key, ContentType: contentType }), { expiresIn: 900 });
  const exp = Date.now() + 15 * 60_000;
  return `/api/uploads/local?key=${encodeURIComponent(key)}&exp=${exp}&sig=${sign(key, exp)}`;
}

export function checkLocalSignature(key: string, exp: number, sig: string) {
  if (Date.now() > exp) return false;
  const a = Buffer.from(sign(key, exp));
  const b = Buffer.from(sig);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

/** Reads an object (used for public media in dev / without a public R2 domain). */
export async function readObject(key: string): Promise<Uint8Array | null> {
  if (s3) {
    try {
      const r = await s3.send(new GetObjectCommand({ Bucket: bucket, Key: key }));
      return r.Body ? await r.Body.transformToByteArray() : null;
    } catch {
      return null;
    }
  }
  const p = localPath(key);
  return fs.existsSync(p) ? new Uint8Array(await fs.promises.readFile(p)) : null;
}

export async function deleteObject(key: string) {
  if (s3) {
    await s3.send(new DeleteObjectCommand({ Bucket: bucket, Key: key }));
    return;
  }
  const p = localPath(key);
  if (fs.existsSync(p)) await fs.promises.unlink(p);
}

export function localPath(key: string) {
  const p = path.join(LOCAL_DIR, key);
  if (!p.startsWith(LOCAL_DIR + path.sep)) throw new Error("bad key");
  return p;
}

export async function writeLocal(key: string, body: ArrayBuffer) {
  const p = localPath(key);
  await fs.promises.mkdir(path.dirname(p), { recursive: true });
  await fs.promises.writeFile(p, Buffer.from(body));
}

/** Server-side write (R2 or local, whichever is active) — for bundled seed assets, not browser uploads. */
export async function putObject(key: string, body: Buffer, contentType: string) {
  if (s3) {
    await s3.send(new PutObjectCommand({ Bucket: bucket, Key: key, Body: body, ContentType: contentType }));
    return;
  }
  await writeLocal(key, body.buffer.slice(body.byteOffset, body.byteOffset + body.byteLength) as ArrayBuffer);
}

export async function fileExists(key: string) {
  if (s3) return true; // trusted: key was issued by us and the browser reported a successful PUT
  return fs.existsSync(localPath(key));
}

/** Short-lived download link for the admin team. */
export async function downloadUrl(key: string, fileName: string) {
  if (s3)
    return getSignedUrl(s3, new GetObjectCommand({ Bucket: bucket, Key: key, ResponseContentDisposition: `attachment; filename="${fileName.replace(/"/g, "")}"` }), { expiresIn: 600 });
  return null; // local: streamed by the admin route
}
