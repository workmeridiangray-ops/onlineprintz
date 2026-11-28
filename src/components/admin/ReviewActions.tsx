"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

async function call(action: "approve" | "delete", body: Record<string, unknown>) {
  const r = await fetch(`/api/admin/reviews/${action}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  if (!r.ok) throw new Error((await r.json().catch(() => ({})))?.error ?? "Failed");
}

export function ReviewActions({ id, approved }: { id: number; approved: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <div className="flex shrink-0 items-center gap-2">
      {!approved && (
        <button
          className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
          disabled={busy}
          onClick={async () => { setBusy(true); await call("approve", { id, approved: true }).catch(() => {}); setBusy(false); router.refresh(); }}
        >
          Approve
        </button>
      )}
      {approved && (
        <button
          className="rounded-lg border border-line bg-white px-3 py-1.5 text-xs font-semibold hover:bg-ice disabled:opacity-50"
          disabled={busy}
          onClick={async () => { setBusy(true); await call("approve", { id, approved: false }).catch(() => {}); setBusy(false); router.refresh(); }}
        >
          Unpublish
        </button>
      )}
      <button
        className="rounded-lg border border-line bg-white px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
        disabled={busy}
        onClick={async () => {
          if (!confirm("Delete this review?")) return;
          setBusy(true);
          await call("delete", { id }).catch(() => {});
          setBusy(false);
          router.refresh();
        }}
      >
        Delete
      </button>
    </div>
  );
}
