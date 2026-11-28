"use client";

import type { ArchiveResult } from "@/lib/server/archive";
import { adminPost, useAdminAction } from "./ui";

export function ArchiveCard({ configured, connected, email, days, last, flash }: { configured: boolean; connected: boolean; email: string | null; days: number; last: ArchiveResult | null; flash?: string }) {
  const { busy, err, ok, run } = useAdminAction();
  return (
    <section className="card p-5">
      <h2 className="font-bold">Order file archive</h2>
      <p className="mt-1 text-xs text-muted">
        Artwork moves from R2 to Google Drive {days} days after an order is delivered or cancelled, then is deleted from R2 — keeping storage near-free. Runs daily at 2:30 am.
      </p>
      {flash === "connected" && <p className="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">Google Drive connected.</p>}
      {flash === "error" && <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">Couldn&apos;t connect Google Drive — please try again.</p>}
      <div className="mt-4 flex items-center justify-between gap-3">
        <span className="text-sm">
          {connected ? <>Connected: <b>{email}</b></> : configured ? "Not connected" : <span className="text-muted">Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to enable</span>}
        </span>
        <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${connected ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-800"}`}>{connected ? "Active" : "Off"}</span>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {/* Full page navigation to the OAuth redirect, not client routing. */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        {!connected && configured && <a href="/api/admin/drive/connect" className="btn-primary !py-2 text-xs">Connect Google Drive</a>}
        {connected && (
          <>
            <button className="btn-primary !py-2 text-xs" disabled={busy} onClick={() => run(() => adminPost("archive/run", {}), "Archive run finished")}>{busy ? "Moving files…" : "Run now"}</button>
            <button className="btn-ghost !py-2 text-xs" disabled={busy} onClick={() => { if (confirm("Disconnect Google Drive? Archiving stops until you reconnect.")) run(() => adminPost("drive/disconnect", {})); }}>Disconnect</button>
          </>
        )}
      </div>
      {(ok || err) && <p className={`mt-2 text-sm ${err ? "text-red-600" : "text-emerald-700"}`}>{err ?? ok}</p>}
      {last && (
        <div className="mt-4 rounded-xl bg-ice px-3 py-2.5 text-xs">
          <div className="font-semibold">Last run · {new Date(last.at).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</div>
          <div className="mt-0.5 text-muted">
            {last.moved} moved · {last.failed} failed{last.skipped ? ` · ${last.skipped} already gone` : ""}{last.remaining ? ` · ${last.remaining}+ waiting for next run` : ""}
          </div>
          {last.errors.slice(0, 3).map((e) => <div key={e} className="mt-1 text-red-600">{e}</div>)}
        </div>
      )}
    </section>
  );
}
