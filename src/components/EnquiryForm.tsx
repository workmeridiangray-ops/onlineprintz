"use client";

import { useState } from "react";
import { useStore } from "@/lib/store-context";
import { uploadArtwork } from "@/lib/upload-client";
import { COUNTRIES } from "@/lib/countries";

export function EnquiryForm({ type, defaultCountry = "India", fixedProduct, types }: { type: "quote" | "contact"; defaultCountry?: string; /** Quote for this product only, with its types to pick from. */ fixedProduct?: string; types?: string[] }) {
  const { products } = useStore();
  const [f, setF] = useState({ name: "", email: "", phone: "", company: "", product: fixedProduct ?? "", quantity: "", message: "", website: "", country: defaultCountry });
  const [kind, setKind] = useState("");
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
        <h2 className="mt-5 text-2xl font-extrabold">{type === "quote" ? "Quote request received" : "Message sent"}</h2>
        <p className="mt-2 text-muted">We&apos;ll reply to {f.email} within one working day.</p>
      </div>
    );

  return (
    <form
      className="card space-y-5 p-7"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        setErr(null);
        const r = await fetch("/api/enquiries", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...f, product: kind ? `${f.product}: ${kind}` : f.product, type, fileKey: file?.key, fileName: file?.name }) });
        const d = await r.json();
        setBusy(false);
        if (!r.ok) return setErr(d.error);
        setDone(true);
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block"><span className="label">Full name</span><input className="input" value={f.name} onChange={set("name")} autoComplete="name" /></label>
        <label className="block"><span className="label">Company (optional)</span><input className="input" value={f.company} onChange={set("company")} autoComplete="organization" /></label>
        <label className="block"><span className="label">Email</span><input className="input" type="email" value={f.email} onChange={set("email")} autoComplete="email" /></label>
        <label className="block">
          <span className="label">Country</span>
          <select className="input" value={f.country} onChange={set("country")} autoComplete="country-name">
            {COUNTRIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </label>
        <label className="block">
          <span className="label">{f.country === "India" ? "Mobile" : "Phone / WhatsApp (with country code)"}</span>
          <input className="input" inputMode="tel" value={f.phone} onChange={set("phone")} autoComplete="tel" placeholder={f.country === "India" ? "10-digit mobile" : "+1 555 123 4567"} />
        </label>
        {type === "quote" && (
          <>
            <label className="block">
              <span className="label">Product</span>
              {fixedProduct ? (
                <select className="input" value={kind} onChange={(e) => setKind(e.target.value)} aria-label={`Type of ${fixedProduct}`}>
                  <option value="">{fixedProduct}: not sure yet</option>
                  {types?.map((t) => <option key={t}>{t}</option>)}
                </select>
              ) : (
              <select className="input" value={f.product} onChange={set("product")}>
                <option value="">Something custom</option>
                {products.map((p) => <option key={p.slug} value={p.name}>{p.name}</option>)}
              </select>
              )}
            </label>
            <label className="block"><span className="label">Quantity</span><input className="input" value={f.quantity} onChange={set("quantity")} placeholder="e.g. 5,000" /></label>
          </>
        )}
      </div>
      <label className="block">
        <span className="label">{type === "quote" ? "Specifications" : "Message"}</span>
        <textarea
          className="input min-h-[130px]"
          value={f.message}
          onChange={set("message")}
          placeholder={type === "quote" ? (f.country === "India" ? "Size, paper / material, finish (foil, spot UV, embossing…), colours, deadline and delivery city." : "Size, paper / material, finish, colours, deadline, delivery city and whether you need door delivery or pickup by your freight forwarder.") : "How can we help?"}
        />
      </label>
      {/* Honeypot — hidden from people, filled by bots */}
      <input tabIndex={-1} autoComplete="off" className="hidden" value={f.website} onChange={set("website")} aria-hidden />
      <label className="flex cursor-pointer items-center gap-3 rounded-xl border-2 border-dashed border-line px-4 py-3 text-sm hover:border-electric/60">
        <span className="brand-gradient grid h-8 w-8 place-items-center rounded-lg text-white">↑</span>
        <span className="text-muted">{pct !== null ? `Uploading ${pct}%…` : file ? file.name : "Attach a reference file or design (optional)"}</span>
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
      <button className="btn-primary w-full !py-3.5" disabled={busy || pct !== null}>{busy ? "Sending…" : type === "quote" ? "Request my quote" : "Send message"}</button>
    </form>
  );
}
