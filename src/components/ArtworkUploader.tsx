"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { uploadArtwork } from "@/lib/upload-client";

/** Upload-after-ordering button on the customer tracking page. */
export function ArtworkUploader({ number, token, itemId, label }: { number: string; token: string; itemId: number; label: string }) {
  const router = useRouter();
  const [pct, setPct] = useState<number | null>(null);
  const [err, setErr] = useState<string | null>(null);

  async function onFile(file?: File) {
    if (!file) return;
    setErr(null);
    setPct(0);
    try {
      const key = await uploadArtwork(file, setPct);
      const r = await fetch(`/api/orders/${number}/artwork`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ t: token, itemId, key, name: file.name }),
      });
      if (!r.ok) throw new Error((await r.json()).error);
      router.refresh();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setPct(null);
    }
  }

  return (
    <div>
      <label className={`btn-primary cursor-pointer !py-2 text-xs ${pct !== null ? "pointer-events-none opacity-70" : ""}`}>
        {pct !== null ? `Uploading ${pct}%` : label}
        <input type="file" className="sr-only" accept=".pdf,.ai,.cdr,.psd,.png,.jpg,.jpeg,.eps,.tif,.tiff,.zip" onChange={(e) => onFile(e.target.files?.[0])} />
      </label>
      {err && <p className="mt-1 text-xs text-red-600">{err}</p>}
    </div>
  );
}
