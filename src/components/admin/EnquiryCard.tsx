"use client";

import Link from "next/link";
import { useState } from "react";
import { adminPost, useAdminAction } from "./ui";

type E = {
  id: number;
  type: "quote" | "contact" | "vendor";
  name: string;
  email: string;
  phone: string;
  company: string | null;
  product: string | null;
  quantity: string | null;
  message: string;
  fileKey: string | null;
  fileName: string | null;
  extraFiles?: string | null;
  status: string;
  notes: string | null;
  createdAt: string;
};

type Msg = { id: number; sender: "admin" | "customer"; message: string; createdAt: string };

const STATUS = ["new", "quoted", "won", "closed"];

export function EnquiryCard({ e, messages = [] }: { e: E; messages?: Msg[] }) {
  const [notes, setNotes] = useState(e.notes ?? "");
  const [reply, setReply] = useState("");
  const { busy, err, run } = useAdminAction();
  const abroad = /^Country: /.test(e.message);
  const digits = e.phone.replace(/\D/g, "").replace(/^0+/, "");
  const wa = `https://wa.me/${abroad ? digits : `91${digits.slice(-10)}`}`;
  return (
    <div className="card p-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${e.type === "quote" ? "bg-electric/10 text-electric" : e.type === "vendor" ? "bg-amber-100 text-amber-800" : "bg-slate-100 text-slate-600"}`}>{e.type}</span>
            <span className="font-bold">{e.name}</span>
            {e.company && <span className="text-sm text-muted">· {e.company}</span>}
          </div>
          <div className="mt-1 text-sm">
            <a className="text-electric" href={`mailto:${e.email}`}>{e.email}</a> · <a className="text-electric" href={`tel:${e.phone}`}>{e.phone}</a> · <a className="text-emerald-700" href={wa} target="_blank">WhatsApp</a>
          </div>
        </div>
        <div className="text-right">
          {e.type !== "vendor" && <Link href={`/admin/quotes/new?enquiry=${e.id}`} className="btn-primary mr-2 !px-3 !py-1.5 text-xs">Create quote</Link>}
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
      {(e.product || e.quantity) && <div className="mt-3 text-sm font-semibold">{e.type === "vendor" ? `Supplies: ${e.product ?? "—"}${e.quantity ? ` · Capacity: ${e.quantity}` : ""}` : <>{e.product ?? "Custom job"}{e.quantity ? ` × ${e.quantity}` : ""}</>}</div>}
      <p className="mt-2 whitespace-pre-wrap rounded-xl bg-ice px-4 py-3 text-sm">{e.message}</p>
      {(e.fileKey || e.extraFiles) && (
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
          {e.fileKey && (
            <a href={`/api/admin/enquiry-file/${e.id}`} className="text-sm font-semibold text-electric">
              ⬇ {e.type === "vendor" ? "Catalogue: " : ""}{e.fileName}
            </a>
          )}
          {(e.extraFiles ? (JSON.parse(e.extraFiles) as { name: string; label: string }[]) : []).map((f, i) => (
            <a key={i} href={`/api/admin/enquiry-file/${e.id}/${i}`} className="text-sm font-semibold text-electric">⬇ {f.label}: {f.name}</a>
          ))}
        </div>
      )}

      {messages.length > 0 && (
        <div className="mt-3 space-y-2 border-l-2 border-ice pl-3">
          {messages.map((m) => (
            <div key={m.id} className={`rounded-lg px-3 py-2 text-sm ${m.sender === "admin" ? "bg-electric/10" : "bg-ice"}`}>
              <div className="text-[10px] font-bold uppercase tracking-wide text-muted">
                {m.sender === "admin" ? "You" : e.name} · {new Date(m.createdAt).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
              </div>
              <p className="mt-0.5 whitespace-pre-wrap">{m.message}</p>
            </div>
          ))}
        </div>
      )}
      <div className="mt-3 flex gap-2">
        <input
          className="input !py-2 text-sm"
          placeholder="Reply to the customer — emailed to them directly…"
          value={reply}
          onChange={(x) => setReply(x.target.value)}
        />
        <button
          className="btn-primary !py-2 text-xs"
          disabled={busy || !reply.trim()}
          onClick={() => run(async () => { await adminPost("enquiries/reply", { id: e.id, message: reply }); setReply(""); })}
        >
          Send reply
        </button>
      </div>
      <div className="mt-2 flex gap-2">
        <input className="input !py-2 text-sm" placeholder="Internal notes — quoted price, follow-up date…" value={notes} onChange={(x) => setNotes(x.target.value)} />
        <button className="btn-ghost !py-2 text-xs" disabled={busy || notes === (e.notes ?? "")} onClick={() => run(() => adminPost("enquiries/update", { id: e.id, notes }))}>Save</button>
      </div>
      {err && <p className="mt-1 text-xs text-red-600">{err}</p>}
    </div>
  );
}
