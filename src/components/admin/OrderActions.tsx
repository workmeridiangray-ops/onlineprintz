"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

async function post(number: string, action: string, body: object) {
  const r = await fetch(`/api/admin/orders/${number}/${action}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.error ?? "Failed");
}

function useAction() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    setErr(null);
    try {
      await fn();
      router.refresh();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Failed");
    } finally {
      setBusy(false);
    }
  };
  return { busy, err, run };
}

export function FileReview({ number, itemId }: { number: string; itemId: number }) {
  const { busy, err, run } = useAction();
  const [rejecting, setRejecting] = useState(false);
  const [note, setNote] = useState("");
  return (
    <div className="mt-3">
      {!rejecting ? (
        <div className="flex gap-2">
          <button className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50" disabled={busy} onClick={() => run(() => post(number, "file", { itemId, decision: "approve" }))}>
            ✓ Approve file
          </button>
          <button className="rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50" disabled={busy} onClick={() => setRejecting(true)}>
            Reject…
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          <textarea className="input !py-2 text-xs" rows={2} placeholder="What should the customer fix? e.g. Add 3 mm bleed; image is 72 DPI, need 300 DPI" value={note} onChange={(e) => setNote(e.target.value)} />
          <div className="flex gap-2">
            <button className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-50" disabled={busy || !note.trim()} onClick={() => run(() => post(number, "file", { itemId, decision: "reject", note }))}>
              Send to customer
            </button>
            <button className="text-xs text-muted" onClick={() => setRejecting(false)}>Cancel</button>
          </div>
        </div>
      )}
      {err && <p className="mt-1 text-xs text-red-600">{err}</p>}
    </div>
  );
}

const NEXT: Record<string, [string, string][]> = {
  paid: [["file_check", "Start file check"]],
  file_check: [["printing", "Send to print"]],
  printing: [["dispatched", "Mark dispatched"]],
  dispatched: [["delivered", "Mark delivered"]],
};

export function StatusActions({ number, status, canPrint, hasAwb }: { number: string; status: string; canPrint: boolean; hasAwb: boolean }) {
  const { busy, err, run } = useAction();
  const next = NEXT[status] ?? [];
  return (
    <div className="space-y-3">
      {next.map(([s, label]) => {
        const blocked = (s === "printing" && !canPrint) || (s === "dispatched" && !hasAwb);
        return (
          <div key={s}>
            <button className="btn-primary w-full" disabled={busy || blocked} onClick={() => run(() => post(number, "status", { status: s }))}>
              {label}
            </button>
            {blocked && <p className="mt-1.5 text-xs text-muted">{s === "printing" ? "Approve every file first." : "Add the AWB below first."}</p>}
          </div>
        );
      })}
      {!["cancelled", "refunded", "delivered", "pending_payment"].includes(status) && (
        <button
          className="w-full rounded-xl border border-red-200 bg-white px-4 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-50"
          disabled={busy}
          onClick={() => {
            const reason = prompt("Reason for cancelling (shown in the order log). To return the money, use Refund afterwards.");
            if (reason) run(() => post(number, "status", { status: "cancelled", note: reason }));
          }}
        >
          Cancel order
        </button>
      )}
      {err && <p className="text-sm text-red-600">{err}</p>}
    </div>
  );
}

export function RefundForm({ number, left, online }: { number: string; left: number; online: boolean }) {
  const { busy, err, run } = useAction();
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState(String(left));
  const [note, setNote] = useState("");
  const [outside, setOutside] = useState(!online);
  if (!open)
    return (
      <button className="w-full rounded-xl border border-red-200 bg-white px-4 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-50" onClick={() => { setAmount(String(left)); setOpen(true); }}>
        Refund
      </button>
    );
  return (
    <form
      className="space-y-3"
      onSubmit={(e) => {
        e.preventDefault();
        run(async () => {
          await post(number, "refund", { amount: Number(amount), note, outside });
          setOpen(false);
        });
      }}
    >
      <label className="block">
        <span className="label">Amount (₹, incl. GST)</span>
        <input className="input !py-2" type="number" step="0.01" min="0.01" max={left} value={amount} onChange={(e) => setAmount(e.target.value)} />
        <span className="mt-1 block text-xs text-muted">Up to ₹{left.toLocaleString("en-IN")}. Lower it for a part refund.</span>
      </label>
      <input className="input !py-2" placeholder="Reason (staff only)" value={note} onChange={(e) => setNote(e.target.value)} />
      <label className="flex gap-2 text-sm">
        <input type="checkbox" checked={outside} onChange={(e) => setOutside(e.target.checked)} className="mt-1" />
        <span>I&apos;ve already returned this money outside this site. Only record it.</span>
      </label>
      <button className="w-full rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50" disabled={busy || !(Number(amount) > 0)}>
        {busy ? "Working…" : outside ? "Record refund and issue credit note" : `Refund ₹${Number(amount).toLocaleString("en-IN")} now`}
      </button>
      <button type="button" className="w-full text-sm font-semibold text-muted" disabled={busy} onClick={() => setOpen(false)}>Cancel</button>
      {err && <p className="text-sm text-red-600">{err}</p>}
    </form>
  );
}

export function ShipmentForm({ number, shiprocket, awb, courier, trackingUrl, hasShiprocketShipment }: { number: string; shiprocket: boolean; awb?: string | null; courier?: string | null; trackingUrl?: string | null; hasShiprocketShipment?: boolean }) {
  const { busy, err, run } = useAction();
  const [f, setF] = useState({ awb: awb ?? "", courier: courier ?? "", trackingUrl: trackingUrl ?? "" });
  const [labelErr, setLabelErr] = useState<string | null>(null);
  return (
    <div className="space-y-3">
      {shiprocket && !awb && (
        <button className="btn-ghost w-full" disabled={busy} onClick={() => run(() => post(number, "shipment", { mode: "shiprocket" }))}>
          {busy ? "Booking…" : "Book with Shiprocket"}
        </button>
      )}
      {hasShiprocketShipment && awb && (
        <button
          className="btn-ghost w-full"
          disabled={busy}
          onClick={async () => {
            setLabelErr(null);
            try {
              const r = await fetch(`/api/admin/orders/${number}/label`, { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
              const d = await r.json();
              if (!r.ok) throw new Error(d.error ?? "Failed");
              window.open(d.url, "_blank");
            } catch (e) {
              setLabelErr(e instanceof Error ? e.message : "Failed");
            }
          }}
        >
          Print shipping label
        </button>
      )}
      {labelErr && <p className="text-xs text-red-600">{labelErr}</p>}
      <div className="grid gap-2">
        <input className="input !py-2" placeholder="AWB / tracking number" value={f.awb} onChange={(e) => setF({ ...f, awb: e.target.value })} />
        <input className="input !py-2" placeholder="Courier (e.g. Delhivery)" value={f.courier} onChange={(e) => setF({ ...f, courier: e.target.value })} />
        <input className="input !py-2" placeholder="Tracking link (optional)" value={f.trackingUrl} onChange={(e) => setF({ ...f, trackingUrl: e.target.value })} />
        <button className="btn-ghost" disabled={busy || !f.awb.trim()} onClick={() => run(() => post(number, "shipment", f))}>
          Save shipment details
        </button>
      </div>
      {!shiprocket && <p className="text-xs text-muted">Connect Shiprocket to book couriers in one click.</p>}
      {err && <p className="text-sm text-red-600">{err}</p>}
    </div>
  );
}

export function NoteForm({ number }: { number: string }) {
  const { busy, err, run } = useAction();
  const [m, setM] = useState("");
  return (
    <form
      className="flex gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        run(async () => {
          await post(number, "note", { message: m });
          setM("");
        });
      }}
    >
      <input className="input !py-2" placeholder="Internal note (not shown to customer)" value={m} onChange={(e) => setM(e.target.value)} />
      <button className="btn-ghost !py-2" disabled={busy || !m.trim()}>Add</button>
      {err && <p className="text-xs text-red-600">{err}</p>}
    </form>
  );
}
