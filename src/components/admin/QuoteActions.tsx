"use client";

import { useState } from "react";
import { adminPost, useAdminAction } from "./ui";

export function QuoteActions({ number, status, url, phone, abroad, canConfirm }: { number: string; status: string; url: string; phone: string; abroad: boolean; canConfirm: boolean }) {
  const { busy, err, ok, run } = useAdminAction();
  const [ref, setRef] = useState("");
  const [copied, setCopied] = useState(false);
  const digits = phone.replace(/\D/g, "").replace(/^0+/, "");
  const wa = `https://wa.me/${abroad ? digits : `91${digits.slice(-10)}`}?text=${encodeURIComponent(`Your quote ${number} from Online Printz: ${url}`)}`;
  if (status === "paid" || status === "cancelled") return null;
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <button className="btn-primary !py-2.5" disabled={busy} onClick={() => run(() => adminPost("quotes/send", { number }), "Sent by email")}>{status === "draft" ? "Send by email" : "Send again"}</button>
        {status !== "draft" && (
          <>
            <button className="btn-ghost !py-2.5" onClick={() => navigator.clipboard.writeText(url).then(() => setCopied(true))}>{copied ? "Copied" : "Copy link"}</button>
            <a className="btn-ghost !py-2.5" href={wa} target="_blank">Share on WhatsApp</a>
          </>
        )}
        <button className="ml-auto text-sm font-semibold text-red-700" disabled={busy} onClick={() => confirm("Cancel this quote? The customer won't be able to accept or pay it.") && run(() => adminPost("quotes/cancel", { number }), "Cancelled")}>Cancel quote</button>
      </div>
      {status === "accepted" && canConfirm && (
        <form className="flex flex-wrap gap-2 rounded-xl bg-ice p-4" onSubmit={(e) => { e.preventDefault(); run(() => adminPost("quotes/bank-paid", { number, reference: ref }), "Order created"); }}>
          <span className="w-full text-sm font-semibold">Bank transfer received?</span>
          <input className="input !w-64 !py-2" placeholder="UTR / SWIFT reference" value={ref} onChange={(e) => setRef(e.target.value)} />
          <button className="btn-primary !py-2 text-sm" disabled={busy || !ref.trim()}>Mark paid and create order</button>
        </form>
      )}
      {ok && <p className="text-sm text-emerald-700">{ok}</p>}
      {err && <p className="text-sm text-red-600">{err}</p>}
    </div>
  );
}
