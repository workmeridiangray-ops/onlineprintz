"use client";

import { useState } from "react";
import { uploadArtwork } from "@/lib/upload-client";
import { INDIAN_STATES } from "@/lib/gst";

const BUSINESS_TYPES = ["Printer / print shop", "Manufacturer", "Packaging maker", "Wholesaler / distributor", "Designer / studio", "Other"];

export function VendorForm() {
  const [f, setF] = useState({
    name: "",
    company: "",
    email: "",
    phone: "",
    businessType: BUSINESS_TYPES[0],
    city: "",
    state: "",
    gstin: "",
    product: "",
    quantity: "",
    website_url: "",
    message: "",
    website: "", // honeypot
  });
  const [file, setFile] = useState<{ key: string; name: string } | null>(null);
  const [pct, setPct] = useState<number | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });

  if (done)
    return (
      <div className="card p-10 text-center">
        <div className="brand-gradient mx-auto grid h-14 w-14 place-items-center rounded-2xl text-2xl text-white">✓</div>
        <h2 className="mt-5 text-2xl font-extrabold">Application received</h2>
        <p className="mt-2 text-muted">Thanks, {f.name.split(" ")[0]}. Our team will review your details and get back to {f.email} if there&apos;s a fit.</p>
      </div>
    );

  return (
    <form
      className="card space-y-5 p-7"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        setErr(null);
        const stateName = INDIAN_STATES.find((s) => s.code === f.state)?.name ?? "";
        const r = await fetch("/api/enquiries", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            type: "vendor",
            name: f.name,
            company: f.company,
            email: f.email,
            phone: f.phone,
            product: f.product,
            quantity: f.quantity,
            message: f.message,
            businessType: f.businessType,
            location: [f.city, stateName].filter(Boolean).join(", "),
            gstin: f.gstin.toUpperCase(),
            website_url: f.website_url,
            website: f.website,
            fileKey: file?.key,
            fileName: file?.name,
          }),
        });
        const d = await r.json();
        setBusy(false);
        if (!r.ok) return setErr(d.error);
        setDone(true);
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block"><span className="label">Your name</span><input className="input" value={f.name} onChange={set("name")} autoComplete="name" /></label>
        <label className="block"><span className="label">Business name</span><input className="input" value={f.company} onChange={set("company")} autoComplete="organization" /></label>
        <label className="block"><span className="label">Email</span><input className="input" type="email" value={f.email} onChange={set("email")} autoComplete="email" /></label>
        <label className="block"><span className="label">Mobile</span><input className="input" inputMode="tel" value={f.phone} onChange={set("phone")} autoComplete="tel" /></label>
        <label className="block">
          <span className="label">You are a</span>
          <select className="input" value={f.businessType} onChange={set("businessType")}>
            {BUSINESS_TYPES.map((t) => <option key={t}>{t}</option>)}
          </select>
        </label>
        <label className="block"><span className="label">GSTIN (optional)</span><input className="input uppercase" value={f.gstin} onChange={set("gstin")} maxLength={15} /></label>
        <label className="block"><span className="label">City</span><input className="input" value={f.city} onChange={set("city")} autoComplete="address-level2" /></label>
        <label className="block">
          <span className="label">State</span>
          <select className="input" value={f.state} onChange={set("state")}>
            <option value="">Select state</option>
            {INDIAN_STATES.map((s) => <option key={s.code} value={s.code}>{s.name}</option>)}
          </select>
        </label>
      </div>
      <label className="block">
        <span className="label">Products you make or supply</span>
        <input className="input" value={f.product} onChange={set("product")} placeholder="e.g. Corrugated boxes, PVC ID cards, offset printing, notebooks" />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block"><span className="label">Monthly capacity / MOQ (optional)</span><input className="input" value={f.quantity} onChange={set("quantity")} placeholder="e.g. 50,000 boxes / month" /></label>
        <label className="block"><span className="label">Website or catalogue link (optional)</span><input className="input" value={f.website_url} onChange={set("website_url")} placeholder="https://" /></label>
      </div>
      <label className="block">
        <span className="label">About your business</span>
        <textarea
          className="input min-h-[120px]"
          value={f.message}
          onChange={set("message")}
          placeholder="Machines and finishes you offer, years in business, typical turnaround, cities you deliver to, and why you'd be a good fit."
        />
      </label>
      {/* Honeypot — hidden from people, filled by bots */}
      <input tabIndex={-1} autoComplete="off" className="hidden" value={f.website} onChange={set("website")} aria-hidden />
      <label className="flex cursor-pointer items-center gap-3 rounded-xl border-2 border-dashed border-line px-4 py-3 text-sm hover:border-electric/60">
        <span className="brand-gradient grid h-8 w-8 place-items-center rounded-lg text-white">↑</span>
        <span className="text-muted">{pct !== null ? `Uploading ${pct}%…` : file ? file.name : "Attach your catalogue, price list or product photos (optional)"}</span>
        <input
          type="file"
          className="sr-only"
          onChange={async (e) => {
            const fl = e.target.files?.[0];
            if (!fl) return;
            setPct(0);
            try {
              setFile({ key: await uploadArtwork(fl, setPct), name: fl.name });
            } catch (x) {
              setErr(x instanceof Error ? x.message : "Upload failed");
            }
            setPct(null);
          }}
        />
      </label>
      {err && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{err}</p>}
      <button className="btn-primary w-full !py-3.5" disabled={busy || pct !== null}>{busy ? "Sending…" : "Submit application"}</button>
    </form>
  );
}
