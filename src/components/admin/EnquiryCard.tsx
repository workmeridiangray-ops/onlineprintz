"use client";

import { useState } from "react";
import { adminPost, useAdminAction } from "./ui";

type E = {
  id: number;
  type: "quote" | "contact";
  name: string;
  email: string;
  phone: string;
  company: string | null;
  product: string | null;
  quantity: string | null;
  message: string;
  fileKey: string | null;
  fileName: string | null;
  status: string;
  notes: string | null;
  createdAt: string;
};

const STATUS = ["new", "quoted", "won", "closed"];

export function EnquiryCard({ e }: { e: E }) {
  const [notes, setNotes] = useState(e.notes ?? "");
  const { busy, err, run } = useAdminAction();
  const wa = `https://wa.me/91${e.phone.replace(/\D/g, "").slice(-10)}`;
  return (
    <div className="card p-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${e.type === "quote" ? "bg-electric/10 text-electric" : "bg-slate-100 text-slate-600"}`}>{e.type}</span>
            <span className="font-bold">{e.name}</span>
            {e.company && <span className="text-sm text-muted">· {e.company}</span>}
          </div>
          <div className="mt-1 text-sm">
            <a className="text-electric" href={`mailto:${e.email}`}>{e.email}</a> · <a className="text-electric" href={`tel:${e.phone}`}>{e.phone}</a> · <a className="text-emerald-700" href={wa} target="_blank">WhatsApp</a>
          </div>
        </div>
        <div className="text-right">
          <select
            className="input !w-32 !py-1.5 text-sm capitalize"
            value={e.status}
            disabled={busy}
            onChange={(x) => run(() => adminPost("enquiries/update", { id: e.id, status: x.target.value }))}
          >
            {STATUS.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <div className="mt-1 text-xs text-muted">{new Date(e.createdAt).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</div>
        </div>
      </div>
      {(e.product || e.quantity) && <div className="mt-3 text-sm font-semibold">{e.product ?? "Custom job"}{e.quantity ? ` × ${e.quantity}` : ""}</div>}
      <p className="mt-2 whitespace-pre-wrap rounded-xl bg-ice px-4 py-3 text-sm">{e.message}</p>
      {e.fileKey && <a href={`/api/admin/enquiry-file/${e.id}`} className="mt-2 inline-block text-sm font-semibold text-electric">⬇ {e.fileName}</a>}
      <div className="mt-3 flex gap-2">
        <input className="input !py-2 text-sm" placeholder="Internal notes — quoted price, follow-up date…" value={notes} onChange={(x) => setNotes(x.target.value)} />
        <button className="btn-ghost !py-2 text-xs" disabled={busy || notes === (e.notes ?? "")} onClick={() => run(() => adminPost("enquiries/update", { id: e.id, notes }))}>Save</button>
      </div>
      {err && <p className="mt-1 text-xs text-red-600">{err}</p>}
    </div>
  );
}
