"use client";

import { useState } from "react";
import { mediaUrl } from "@/lib/media";
import { adminPost, useAdminAction } from "./ui";

type Item = { label: string; products: number; image?: string; withPhoto: number };

export function MaterialLibrary({ items }: { items: Item[] }) {
  const { err, ok, run } = useAdminAction();
  const [busy, setBusy] = useState<string | null>(null);

  async function upload(label: string, file: File) {
    setBusy(label);
    await run(async () => {
      const s = await adminPost("media/sign", { name: file.name, size: file.size, type: file.type });
      const r = await fetch(s.url, { method: "PUT", headers: { "Content-Type": s.contentType }, body: file });
      if (!r.ok) throw new Error("Upload failed");
      const d = await adminPost("materials/photo", { label, key: s.key });
      return d;
    }, `Photo added to “${label}”`);
    setBusy(null);
  }

  return (
    <>
      {(ok || err) && <p className={`mt-4 text-sm ${err ? "text-red-600" : "text-emerald-700"}`}>{err ?? ok}</p>}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((m) => (
          <div key={m.label} className="card overflow-hidden">
            <div className="aspect-[4/3] border-b border-line bg-ice">
              {m.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={mediaUrl(m.image)} alt={m.label} className="h-full w-full object-cover" />
              ) : (
                <div className="grid h-full place-items-center text-xs text-muted">No photo yet</div>
              )}
            </div>
            <div className="p-3.5">
              <div className="text-sm font-semibold leading-snug">{m.label}</div>
              <div className="mt-0.5 text-xs text-muted">
                {m.products} product{m.products > 1 ? "s" : ""}{m.withPhoto && m.withPhoto < m.products ? ` · ${m.withPhoto} with photo` : ""}
              </div>
              <div className="mt-3 flex items-center gap-2">
                <label className="btn-ghost cursor-pointer !px-3 !py-1.5 text-xs">
                  {busy === m.label ? "Uploading…" : m.image ? "Replace photo" : "+ Add photo"}
                  <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="sr-only" disabled={!!busy} onChange={(e) => e.target.files?.[0] && upload(m.label, e.target.files[0])} />
                </label>
                {m.image && (
                  <button className="text-xs text-red-600" disabled={!!busy} onClick={() => { if (confirm(`Remove the photo from every product offering “${m.label}”?`)) run(() => adminPost("materials/photo", { label: m.label, key: null })); }}>
                    Remove
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
