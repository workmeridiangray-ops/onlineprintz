/** Public URL for a product/category image stored in R2 (or local in dev). Safe on server and client. */
export function mediaUrl(key: string) {
  if (/^https?:\/\//.test(key) || key.startsWith("/")) return key;
  const base = process.env.NEXT_PUBLIC_MEDIA_BASE;
  return base ? `${base.replace(/\/$/, "")}/${key}` : `/media/${key}`;
}
