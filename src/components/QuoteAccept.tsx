"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { INDIAN_STATES } from "@/lib/gst";
import type { QuoteAddress } from "@/lib/quote";

export function QuoteAccept({ number, token, country, total, online, bankDetails, accepted, initial }: { number: string; token: string; country: string; total: string; online: boolean; bankDetails: string; accepted: boolean; initial: QuoteAddress }) {
  const router = useRouter();
  const [a, setA] = useState(initial);
  const [busy, setBusy] = useState<"online" | "bank" | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [showBank, setShowBank] = useState(false);
  const india = country === "India";
  const f = (k: Exclude<keyof QuoteAddress, "whatsapp">) => ({ value: a[k] ?? "", onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setA({ ...a, [k]: e.target.value }) });

  async function accept(method: "online" | "bank") {
    setBusy(method);
    setErr(null);
    try {
      const r = await fetch(`/api/quotes/${number}/accept`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token, method, address: a }) });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error ?? "Something went wrong");
      if (d.url) return void (window.location.href = d.url);
      setShowBank(true);
      router.refresh();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Something went wrong");
    }
    setBusy(null);
  }

  return (
    <form className="card p-6" onSubmit={(e) => { e.preventDefault(); accept(online ? "online" : "bank"); }}>
      <h2 className="text-lg font-bold">{accepted ? "Accepted, waiting for payment" : "Accept this quote"}</h2>
      <p className="mt-1 text-sm text-muted">Tell us where to deliver. You can upload your artwork right after payment, and nothing prints until your files are approved.</p>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <label className="block"><span className="label">Recipient name</span><input className="input" autoComplete="name" {...f("name")} /></label>
        <label className="block"><span className="label">Phone{india ? "" : " with country code"}</span><input className="input" inputMode="tel" autoComplete="tel" {...f("phone")} /></label>
        <label className="block"><span className="label">Company (optional)</span><input className="input" autoComplete="organization" {...f("company")} /></label>
        {india && <label className="block"><span className="label">GSTIN (optional)</span><input className="input uppercase" maxLength={15} {...f("gstin")} /></label>}
        <label className="block sm:col-span-2"><span className="label">Delivery address</span><textarea className="input min-h-[84px]" autoComplete="street-address" {...f("address")} /></label>
        <label className="block"><span className="label">City</span><input className="input" autoComplete="address-level2" {...f("city")} /></label>
        <label className="block">
          <span className="label">{india ? "State" : "State or region"}</span>
          {india ? (
            <select className="input" {...f("state")}><option value="">Choose…</option>{INDIAN_STATES.map((s) => <option key={s.code} value={s.code}>{s.name}</option>)}</select>
          ) : <input className="input" autoComplete="address-level1" {...f("state")} />}
        </label>
        <label className="block"><span className="label">{india ? "Pincode" : "Postal code"}</span><input className="input" autoComplete="postal-code" {...f("pincode")} /></label>
        <div className="self-end pb-3 text-sm font-semibold">{country}</div>
        <label className="flex items-start gap-2.5 text-sm sm:col-span-2"><input type="checkbox" className="mt-1" checked={Boolean(a.whatsapp)} onChange={(e) => setA({ ...a, whatsapp: e.target.checked })} /><span>Send me order updates on WhatsApp at this number</span></label>
      </div>
      {err && <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{err}</p>}
      <div className="mt-6 flex flex-wrap gap-3">
        {online && <button type="submit" className="btn-primary !py-3.5" disabled={busy !== null}>{busy === "online" ? "Opening payment…" : `Accept and pay ${total}`}</button>}
        <button type="button" className={online ? "btn-ghost !py-3.5" : "btn-primary !py-3.5"} disabled={busy !== null} onClick={() => accept("bank")}>{busy === "bank" ? "Saving…" : accepted ? "Show bank details" : "Accept, pay by bank transfer"}</button>
      </div>
      {showBank && (
        <div className="mt-6 rounded-xl bg-ice p-5 text-sm">
          <p className="font-bold">Quote accepted. Transfer {total} and use {number} as the reference.</p>
          {bankDetails ? <p className="mt-3 whitespace-pre-wrap leading-relaxed">{bankDetails}</p> : <p className="mt-2">We&apos;ll email you our bank details shortly.</p>}
          <p className="mt-3 text-muted">We&apos;ll confirm by email when it arrives and start your order.</p>
        </div>
      )}
    </form>
  );
}
