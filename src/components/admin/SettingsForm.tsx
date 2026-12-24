"use client";

import { useState } from "react";
import { INDIAN_STATES } from "@/lib/gst";
import type { BusinessSettings } from "@/lib/server/store";
import { Field, adminPost, useAdminAction } from "./ui";

export function SettingsForm({ initial }: { initial: BusinessSettings }) {
  const [s, setS] = useState(initial);
  const { busy, err, ok, run } = useAdminAction();
  const f = (k: keyof BusinessSettings) => ({
    value: String(s[k] ?? ""),
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setS({ ...s, [k]: e.target.value }),
  });
  return (
    <form
      className="card space-y-6 p-6"
      onSubmit={(e) => {
        e.preventDefault();
        run(() => adminPost("settings/save", { settings: { ...s, freeShippingAbove: Number(s.freeShippingAbove), flatShipping: Number(s.flatShipping), archiveAfterDays: Number(s.archiveAfterDays) } }), "Settings saved");
      }}
    >
      <div>
        <h2 className="mb-4 font-bold">Business</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Store name (shown to customers)"><input className="input" {...f("storeName")} /></Field>
          <Field label="Legal name (on invoice)" hint="Exactly as on the GST certificate"><input className="input" {...f("legalName")} /></Field>
          <Field label="Address" className="md:col-span-2"><textarea className="input min-h-[72px]" {...f("address")} placeholder="Building, street, area" /></Field>
          <Field label="City"><input className="input" {...f("city")} /></Field>
          <Field label="Pincode"><input className="input" inputMode="numeric" maxLength={6} {...f("pincode")} /></Field>
          <Field label="State">
            <select className="input" {...f("state")}>{INDIAN_STATES.map((x) => <option key={x.code} value={x.code}>{x.name}</option>)}</select>
          </Field>
          <Field label="GSTIN" hint="Leave empty until registration is done"><input className="input uppercase" maxLength={15} {...f("gstin")} placeholder="19ABCDE1234F1Z5" /></Field>
          <Field label="Support email"><input className="input" type="email" {...f("email")} /></Field>
          <Field label="Support phone"><input className="input" {...f("phone")} /></Field>
        </div>
      </div>
      <div>
        <h2 className="mb-4 font-bold">Shipping & invoices</h2>
        <div className="grid gap-4 md:grid-cols-3">
          <Field label="Free shipping above (₹)"><input className="input" type="number" min="0" {...f("freeShippingAbove")} /></Field>
          <Field label="Flat shipping fee (₹)"><input className="input" type="number" min="0" {...f("flatShipping")} /></Field>
          <Field label="Invoice prefix" hint="e.g. OPZ → OPZ/26-27/00001 (GST allows 16 characters)"><input className="input uppercase" maxLength={4} {...f("invoicePrefix")} /></Field>
          <Field label="Move order files to Drive after (days)" hint="Counted from delivery or cancellation"><input className="input" type="number" min="1" max="365" {...f("archiveAfterDays")} /></Field>
        </div>
      </div>
      <div>
        <h2 className="mb-4 font-bold">Quotes & exports</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="LUT number (ARN)" hint="Letter of Undertaking for this financial year. Needed for overseas quotes once you have a GSTIN; it prints on export invoices."><input className="input uppercase" maxLength={40} {...f("lutNumber")} /></Field>
          <Field label="Bank details for transfers" hint="Shown on quotes. Include SWIFT for overseas buyers."><textarea className="input min-h-[96px]" maxLength={1000} {...f("bankDetails")} placeholder={"Account name\nBank and branch\nAccount number\nIFSC / SWIFT"} /></Field>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <button className="btn-primary" disabled={busy}>{busy ? "Saving…" : "Save settings"}</button>
        {ok && <span className="text-sm text-emerald-700">{ok}</span>}
        {err && <span className="text-sm text-red-600">{err}</span>}
      </div>
    </form>
  );
}
