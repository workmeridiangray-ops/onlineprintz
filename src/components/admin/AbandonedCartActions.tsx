"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function ResendReminderButton({ email }: { email: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  return (
    <div className="inline-flex flex-col items-end">
      <button
        className="rounded-lg border border-line bg-white px-3 py-1.5 text-xs font-semibold hover:bg-ice disabled:opacity-50"
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          setErr(null);
          const r = await fetch("/api/admin/abandoned-carts/remind", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }) });
          const d = await r.json().catch(() => ({}));
          setBusy(false);
          if (!r.ok) return setErr(d.error ?? "Failed");
          router.refresh();
        }}
      >
        {busy ? "Sending…" : "Send reminder"}
      </button>
      {err && <span className="mt-1 text-[11px] text-red-600">{err}</span>}
    </div>
  );
}
