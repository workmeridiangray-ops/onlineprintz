"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { COUNTRIES } from "@/lib/countries";
import { CURRENCIES, fmtMoney, isExport, quoteTotals } from "@/lib/quote";
import { Field, adminPost, useAdminAction } from "./ui";

type Item = { name: string; details: string; quantity: string; amount: string; hsn: string; gstRate: string };
export type QuoteDraft = {
  number?: string; enquiryId: number | null; name: string; email: string; phone: string; company: string; country: string; currency: string; fxRate: string;
  items: Item[]; shipping: string; weightKg: string; notes: string; validUntil: string;
};
const BLANK: Item = { name: "", details: "", quantity: "", amount: "", hsn: "", gstRate: "18" };

export function QuoteEditor({ initial, storeState, gstRegistered }: { initial: QuoteDraft; storeState: string; gstRegistered: boolean }) {
  const router = useRouter();
  const [q, setQ] = useState(initial);
  const { busy, err, ok, run } = useAdminAction();
  const f = (k: Exclude<keyof QuoteDraft, "items" | "enquiryId">) => ({ value: q[k] ?? "", onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setQ({ ...q, [k]: e.target.value }) });
  const item = (n: number, k: keyof Item) => ({ value: q.items[n][k], onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setQ({ ...q, items: q.items.map((x, i) => (i === n ? { ...x, [k]: e.target.value } : x)) }) });
  const abroad = isExport(q.country);
  const nums = q.items.map((i) => ({ amount: Number(i.amount) || 0, gstRate: Number(i.gstRate) }));
  const t = quoteTotals(nums, Number(q.shipping) || 0, { country: q.country, storeState, gstRegistered });
  const fx = Number(q.fxRate);

  return (
    <form
      className="mt-6 space-y-6"
      onSubmit={(e) => {
        e.preventDefault();
        const items = q.items.map((i) => ({ ...i, quantity: Number(i.quantity), amount: Number(i.amount), gstRate: Number(i.gstRate) }));
        run(async () => {
          const d = await adminPost("quotes/save", { quote: { ...q, items, fxRate: fx, shipping: Number(q.shipping), weightKg: Number(q.weightKg) } });
          if (!q.number) router.push(`/admin/quotes/${d.number}`);
        }, "Saved. Send it again so the customer sees the changes.");
      }}
    >
      <section className="card grid gap-4 p-6 md:grid-cols-2">
        <h2 className="font-bold md:col-span-2">Customer</h2>
        <Field label="Name"><input className="input" {...f("name")} /></Field>
        <Field label="Company (optional)"><input className="input" {...f("company")} /></Field>
        <Field label="Email"><input className="input" type="email" {...f("email")} /></Field>
        <Field label="Phone" hint={abroad ? "With country code" : undefined}><input className="input" {...f("phone")} /></Field>
        <Field label="Country">
          <select className="input" value={q.country} onChange={(e) => { const c = e.target.value; setQ({ ...q, country: c, ...(c === "India" ? { currency: "INR", fxRate: "1" } : q.currency === "INR" ? { currency: "USD", fxRate: "" } : {}) }); }}>
            {[...new Set([...COUNTRIES, q.country])].map((c) => <option key={c}>{c}</option>)}
          </select>
        </Field>
        <Field label="Currency">
          <select className="input" value={q.currency} disabled={!abroad} onChange={(e) => setQ({ ...q, currency: e.target.value, fxRate: e.target.value === "INR" ? "1" : "" })}>{CURRENCIES.map((c) => <option key={c}>{c}</option>)}</select>
        </Field>
        {q.currency !== "INR" && <Field label={`Rupees per 1 ${q.currency}`} hint="Used for the INR value on the GST export invoice"><input className="input" type="number" step="0.0001" min="0" {...f("fxRate")} /></Field>}
      </section>

      <section className="card p-6">
        <h2 className="font-bold">Items</h2>
        <div className="mt-4 space-y-5">
          {q.items.map((_, n) => (
            <div key={n} className="grid gap-3 border-b border-line pb-5 md:grid-cols-12">
              <Field label="Item" className="md:col-span-5"><input className="input" {...item(n, "name")} /></Field>
              <Field label="Specs shown to the customer" className="md:col-span-7"><input className="input" {...item(n, "details")} placeholder="Size, paper, printing, finish" /></Field>
              <Field label="Quantity" className="md:col-span-3"><input className="input" type="number" min="1" {...item(n, "quantity")} /></Field>
              <Field label={`Amount for all (${q.currency}${gstRegistered && !abroad ? ", before GST" : ""})`} className="md:col-span-4"><input className="input" type="number" step="0.01" min="0" {...item(n, "amount")} /></Field>
              <Field label="HSN" className="md:col-span-2"><input className="input" inputMode="numeric" {...item(n, "hsn")} placeholder="4819" /></Field>
              <Field label="GST %" className="md:col-span-2"><select className="input" {...item(n, "gstRate")}>{[0, 5, 12, 18, 28, 40].map((r) => <option key={r}>{r}</option>)}</select></Field>
              {q.items.length > 1 && <button type="button" className="self-end pb-3 text-sm font-semibold text-red-700 md:col-span-1" onClick={() => setQ({ ...q, items: q.items.filter((_, i) => i !== n) })}>Remove</button>}
            </div>
          ))}
        </div>
        <button type="button" className="btn-ghost mt-4 !py-2 text-sm" onClick={() => setQ({ ...q, items: [...q.items, BLANK] })}>Add item</button>
      </section>

      <section className="card grid gap-4 p-6 md:grid-cols-3">
        <Field label={`Shipping to their door (${q.currency})`}><input className="input" type="number" step="0.01" min="0" {...f("shipping")} /></Field>
        <Field label="Packed weight (kg)"><input className="input" type="number" step="0.01" min="0" {...f("weightKg")} /></Field>
        <Field label="Valid until"><input className="input" type="date" {...f("validUntil")} /></Field>
        <Field label="Message to the customer" hint="Delivery time, proofing, who pays customs" className="md:col-span-3"><textarea className="input min-h-[96px]" {...f("notes")} /></Field>
      </section>

      <div className="card flex flex-wrap items-center justify-between gap-4 p-6">
        <div>
          <div className="text-2xl font-extrabold">{fmtMoney(t.total, q.currency)}</div>
          <div className="text-xs text-muted">
            {abroad ? "Export, no GST added" : gstRegistered ? `Includes ${fmtMoney(t.taxTotal, q.currency)} GST` : "No GST: add your GSTIN in Settings once registered"}
            {q.currency !== "INR" && fx > 0 && ` · about ${fmtMoney(Math.round(t.total * fx), "INR")}`}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {ok && q.number && <span className="text-sm text-emerald-700">{ok}</span>}
          {err && <span className="text-sm text-red-600">{err}</span>}
          <button className="btn-primary" disabled={busy}>{busy ? "Saving…" : q.number ? "Save changes" : "Save quote"}</button>
        </div>
      </div>
    </form>
  );
}
