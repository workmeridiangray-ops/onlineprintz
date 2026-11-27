"use client";

import { useState } from "react";
import { inr } from "@/lib/pricing";
import { Field, adminPost, useAdminAction } from "./ui";

type Row = {
  code: string;
  type: "percent" | "flat";
  value: number;
  minSubtotal: number;
  maxDiscount: number | null;
  description: string | null;
  startsAt: string | null;
  endsAt: string | null;
  usageLimit: number | null;
  usedCount: number;
  perCustomerOnce: boolean;
  active: boolean;
};

const blank = { code: "", type: "percent" as const, value: 10, minSubtotal: 0, maxDiscount: null, description: "", startsAt: null, endsAt: null, usageLimit: null, perCustomerOnce: false, active: true, usedCount: 0 };

export function CouponManager({ initial }: { initial: Row[] }) {
  const [editing, setEditing] = useState<(Row & { isNew?: boolean }) | null>(null);
  const { busy, err, run, setErr } = useAdminAction();
  const today = new Date().toISOString().slice(0, 10);
  const statusOf = (c: Row) =>
    !c.active ? ["Paused", "bg-slate-100 text-slate-600"] :
    c.endsAt && c.endsAt < today ? ["Expired", "bg-red-50 text-red-700"] :
    c.startsAt && c.startsAt > today ? ["Scheduled", "bg-sky-50 text-sky-700"] :
    c.usageLimit !== null && c.usedCount >= c.usageLimit ? ["Used up", "bg-amber-50 text-amber-800"] :
    ["Live", "bg-emerald-50 text-emerald-700"];

  return (
    <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_380px]">
      <div className="card overflow-hidden">
        <div className="flex items-center justify-between border-b border-line px-5 py-3">
          <span className="text-sm font-semibold">{initial.length} codes</span>
          <button className="btn-primary !py-2 text-xs" onClick={() => { setErr(null); setEditing({ ...blank, description: "", isNew: true }); }}>+ New coupon</button>
        </div>
        {initial.length === 0 ? (
          <p className="px-5 py-12 text-center text-sm text-muted">No coupons yet. Try WELCOME10 — 10% off a first order.</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-ice text-left text-xs uppercase tracking-wider text-muted">
              <tr><th className="px-5 py-2.5">Code</th><th className="px-5 py-2.5">Discount</th><th className="px-5 py-2.5">Rules</th><th className="px-5 py-2.5">Used</th><th className="px-5 py-2.5">Status</th></tr>
            </thead>
            <tbody className="divide-y divide-line/70">
              {initial.map((c) => {
                const [label, cls] = statusOf(c);
                return (
                  <tr key={c.code} className="cursor-pointer hover:bg-ice/60" onClick={() => { setErr(null); setEditing(c); }}>
                    <td className="px-5 py-3"><span className="rounded-md bg-navy px-2 py-1 font-mono text-xs font-bold tracking-wider text-white">{c.code}</span><div className="mt-1 text-xs text-muted">{c.description}</div></td>
                    <td className="px-5 py-3 font-semibold">{c.type === "percent" ? `${c.value}%` : inr(c.value)}{c.maxDiscount ? <span className="block text-xs font-normal text-muted">max {inr(c.maxDiscount)}</span> : null}</td>
                    <td className="px-5 py-3 text-xs text-muted">
                      {c.minSubtotal ? `Min ${inr(c.minSubtotal)}` : "No minimum"}
                      {c.perCustomerOnce && <><br />Once per customer</>}
                      {c.endsAt && <><br />Until {c.endsAt}</>}
                    </td>
                    <td className="px-5 py-3">{c.usedCount}{c.usageLimit ? ` / ${c.usageLimit}` : ""}</td>
                    <td className="px-5 py-3"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${cls}`}>{label}</span></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {editing && (
        <form
          className="card h-fit space-y-4 p-5"
          onSubmit={async (e) => {
            e.preventDefault();
            const okk = await run(() => adminPost("coupons/save", { coupon: editing, isNew: !!editing.isNew }));
            if (okk) setEditing(null);
          }}
        >
          <h2 className="font-bold">{editing.isNew ? "New coupon" : `Edit ${editing.code}`}</h2>
          <Field label="Code"><input className="input font-mono uppercase" disabled={!editing.isNew} value={editing.code} onChange={(e) => setEditing({ ...editing, code: e.target.value.toUpperCase() })} placeholder="WELCOME10" /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Type">
              <select className="input" value={editing.type} onChange={(e) => setEditing({ ...editing, type: e.target.value as Row["type"] })}>
                <option value="percent">% off</option>
                <option value="flat">₹ off</option>
              </select>
            </Field>
            <Field label={editing.type === "percent" ? "Percent" : "Amount (₹)"}><input className="input" type="number" min="1" value={editing.value} onChange={(e) => setEditing({ ...editing, value: Number(e.target.value) })} /></Field>
            <Field label="Min order (₹)"><input className="input" type="number" min="0" value={editing.minSubtotal} onChange={(e) => setEditing({ ...editing, minSubtotal: Number(e.target.value) })} /></Field>
            <Field label="Max discount (₹)"><input className="input" type="number" min="0" placeholder="No cap" value={editing.maxDiscount ?? ""} onChange={(e) => setEditing({ ...editing, maxDiscount: e.target.value ? Number(e.target.value) : null })} /></Field>
            <Field label="Starts"><input className="input" type="date" value={editing.startsAt ?? ""} onChange={(e) => setEditing({ ...editing, startsAt: e.target.value || null })} /></Field>
            <Field label="Ends"><input className="input" type="date" value={editing.endsAt ?? ""} onChange={(e) => setEditing({ ...editing, endsAt: e.target.value || null })} /></Field>
            <Field label="Total uses"><input className="input" type="number" min="1" placeholder="Unlimited" value={editing.usageLimit ?? ""} onChange={(e) => setEditing({ ...editing, usageLimit: e.target.value ? Number(e.target.value) : null })} /></Field>
          </div>
          <Field label="Note (internal)"><input className="input" value={editing.description ?? ""} onChange={(e) => setEditing({ ...editing, description: e.target.value })} placeholder="Diwali campaign" /></Field>
          <div className="space-y-2 text-sm">
            <label className="flex items-center gap-2"><input type="checkbox" className="h-4 w-4 accent-electric" checked={editing.perCustomerOnce} onChange={(e) => setEditing({ ...editing, perCustomerOnce: e.target.checked })} /> Once per customer (by email)</label>
            <label className="flex items-center gap-2"><input type="checkbox" className="h-4 w-4 accent-electric" checked={editing.active} onChange={(e) => setEditing({ ...editing, active: e.target.checked })} /> Active</label>
          </div>
          {err && <p className="text-sm text-red-600">{err}</p>}
          <div className="flex gap-2">
            <button className="btn-primary flex-1" disabled={busy}>{busy ? "Saving…" : "Save coupon"}</button>
            <button type="button" className="btn-ghost" onClick={() => setEditing(null)}>Cancel</button>
          </div>
        </form>
      )}
    </div>
  );
}
