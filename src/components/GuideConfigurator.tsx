"use client";

import { useMemo, useRef, useState } from "react";
import { optionDisplay } from "@/lib/catalog";
import { COUNTRIES } from "@/lib/countries";
import { inr } from "@/lib/pricing";
import { useStore } from "@/lib/store-context";
import { askOptions, askTypes, isLastQuestion, mainTypeQuestions, type TypeQuestion } from "@/lib/type-questions";
import type { GuideType, Product } from "@/lib/types";
import { uploadArtwork } from "@/lib/upload-client";
import { QuantityPicker } from "./Configurator";

type Choice = { value: string; label: string };

function Question({ id, label, choices, value, dropdown, onPick }: { id: string; label: string; choices: Choice[]; value: string; dropdown: boolean; onPick: (v: string) => void }) {
  if (dropdown)
    return (
      <div>
        <label className="label" htmlFor={`q-${id}`}>{label}</label>
        <select id={`q-${id}`} className="select" value={value} onChange={(e) => onPick(e.target.value)}>
          {choices.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
        </select>
      </div>
    );
  return (
    <fieldset>
      <legend className="label">{label}</legend>
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
        {choices.map((c) => {
          const on = c.value === value;
          return (
            <button key={c.value} type="button" aria-pressed={on} onClick={() => onPick(c.value)} className={`rounded-xl border bg-white px-3.5 py-3 text-left text-sm font-semibold leading-snug transition ${on ? "border-electric text-electric ring-2 ring-electric/25" : "border-line hover:border-electric/50"}`}>
              {c.label}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

/** Made-to-order products: the customer answers questions, sees an estimate, then sends everything as a quote request. */
export function GuideConfigurator({ product: p, types }: { product: Product; types: GuideType[] }) {
  const { settings } = useStore();
  const presets = p.qtyPresets.length ? p.qtyPresets : [1];
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [picked, setPicked] = useState<Record<string, string>>({});
  const [qtyText, setQtyText] = useState(() => String(types[0].bulk ? (presets.find((n) => n >= 100) ?? presets[presets.length - 1]) : presets[0]));
  const [note, setNote] = useState("");
  const [file, setFile] = useState<{ key: string; name: string } | null>(null);
  const [pct, setPct] = useState<number | null>(null);
  const [f, setF] = useState({ name: "", email: "", phone: "", company: "", country: "India", website: "" });
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);

  const { questions, type } = askTypes(types, answers, p.name);
  const main = useMemo(() => mainTypeQuestions(types), [types]);
  const asked = askOptions(p.options, type.name);
  const late = asked.filter(isLastQuestion);
  const early = asked.filter((g) => !isLastQuestion(g));
  const shown = questions.filter((q) => main.includes(q.id));
  const more = questions.filter((q) => !main.includes(q.id));
  const style = shown.filter((q) => q.id === "style");
  const quantity = parseInt(qtyText || "0", 10) || 0;
  const total = type.price != null && quantity > 0 ? Math.round(type.price * quantity * 100) / 100 : null;
  const choiceOf = (g: Product["options"][number]) => g.choices.find((c) => c.id === picked[g.id]) ?? g.choices[0];
  const typeQuestion = (q: TypeQuestion) => <Question key={q.id} id={q.id} label={q.label} choices={q.choices} value={q.value} dropdown={q.choices.length > 6} onPick={(v) => setAnswers({ ...Object.fromEntries(questions.map((x) => [x.id, x.value])), [q.id]: v })} />;
  const ownQuestion = (g: Product["options"][number]) => <Question key={g.id} id={g.id} label={g.label} choices={g.choices.map((c) => ({ value: c.id, label: c.label }))} value={choiceOf(g).id} dropdown={optionDisplay(g) === "dropdown"} onPick={(v) => setPicked({ ...picked, [g.id]: v })} />;
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value });

  async function send() {
    setBusy(true);
    setErr(null);
    const lines = [
      ...questions.filter((q) => q.value || main.includes(q.id)).map((q) => `${q.label}: ${q.choices.find((c) => c.value === q.value)!.label}`),
      ...asked.map((g) => `${g.label}: ${choiceOf(g).label}`),
      ...(note.trim() ? [`Notes: ${note.trim()}`] : []),
      `Estimate shown: ${total != null ? `${inr(total)} for ${quantity.toLocaleString("en-IN")} (${inr(type.price!)} each)` : "on request"}`,
    ];
    try {
      const r = await fetch("/api/enquiries", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...f, type: "quote", product: `${p.name}: ${type.name}`, quantity: String(quantity), message: lines.join("\n"), fileKey: file?.key, fileName: file?.name }) });
      const d = await r.json();
      if (r.ok) setDone(true);
      else setErr(d.error);
    } catch {
      setErr("Your request wasn't sent. Check your connection and try again.");
    }
    setBusy(false);
  }

  if (done)
    return (
      <div className="card p-10 text-center lg:self-start" role="status">
        <div className="brand-gradient mx-auto grid h-14 w-14 place-items-center rounded-2xl text-2xl text-white">✓</div>
        <h2 className="mt-5 text-2xl font-extrabold">Quote request received</h2>
        <p className="mt-2 text-muted">We&apos;ll reply to {f.email} within one working day.</p>
      </div>
    );

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
      <div className="space-y-7">
        {style.map(typeQuestion)}
        {early.slice(0, 1).map(ownQuestion)}
        {shown.filter((q) => q.id !== "style").map(typeQuestion)}
        {early.slice(1).map(ownQuestion)}

        {more.length > 0 && (
          <details className="card px-5 py-4">
            <summary className="cursor-pointer text-sm font-semibold">More options: {more.map((q) => (q.value ? `${q.label.toLowerCase()} (${q.value.toLowerCase()})` : q.label.toLowerCase())).join(", ")}</summary>
            <div className="mt-5 space-y-6">{more.map(typeQuestion)}</div>
          </details>
        )}

        <QuantityPicker
          options={presets.map((n) => ({ qty: n, total: type.price != null ? Math.round(type.price * n * 100) / 100 : null, unit: type.price, save: 0 }))}
          value={quantity}
          unitWord="pcs"
          allowCustom
          min={1}
          hint="Enter the number of pieces you need."
          customText={qtyText}
          onPick={(n) => setQtyText(String(n))}
          onCustom={setQtyText}
        />

        {late.map(ownQuestion)}

        <label className="block">
          <span className="label">Anything else we should know?</span>
          <textarea className="input min-h-[88px]" maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} />
          {p.notePrompt && <span className="mt-1.5 block text-xs text-muted">{p.notePrompt}</span>}
        </label>

        <div>
          <span className="label">Artwork</span>
          <label className={`flex cursor-pointer items-center gap-4 rounded-xl border-2 border-dashed bg-white px-5 py-5 transition hover:border-electric/60 ${file ? "border-emerald-400" : "border-line"}`}>
            <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-lg text-lg text-white ${file ? "bg-emerald-500" : "brand-gradient"}`}>{file ? "✓" : "↑"}</span>
            <span className="min-w-0 flex-1 text-sm">
              <span className="block truncate font-semibold">{pct !== null ? `Uploading… ${pct}%` : file ? file.name : "Upload your design (optional)"}</span>
              <span className="text-muted">{file ? "Uploaded. Click to replace." : "PDF, AI, CDR, PSD, EPS, PNG or JPG, up to 200 MB. You can also send it after the quote."}</span>
            </span>
            <input
              type="file"
              className="sr-only"
              accept=".pdf,.ai,.cdr,.psd,.png,.jpg,.jpeg,.eps,.tif,.tiff,.zip"
              disabled={pct !== null}
              onChange={async (e) => {
                const fl = e.target.files?.[0];
                if (!fl) return;
                setErr(null);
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
        </div>
      </div>

      <aside className="lg:sticky lg:top-32 lg:self-start">
        <div className="card overflow-hidden">
          <div className="bg-navy p-6 text-white" aria-live="polite">
            <div className="text-sm text-white/70">Estimated price</div>
            {total != null ? (
              <>
                <div className="mt-1 text-4xl font-extrabold tabular-nums">{inr(total)}</div>
                <div className="mt-1 text-sm text-white/70">{quantity.toLocaleString("en-IN")} pcs · {inr(type.price!)} per piece{settings.gstRegistered ? " · + GST" : ""}</div>
              </>
            ) : (
              <div className="mt-1 text-lg font-bold">{quantity > 0 ? "We'll price this for you" : "Enter a quantity"}</div>
            )}
          </div>
          <form className="space-y-4 p-6" onSubmit={(e) => { e.preventDefault(); if (open) send(); else { setOpen(true); setTimeout(() => nameRef.current?.focus()); } }}>
            <p className="text-sm leading-relaxed text-muted">
              {total != null && type.bulk && quantity < 100 ? "Runs under 100 pieces usually cost more per piece. " : ""}
              Your quote confirms the final price for your size and printing, with shipping included.
            </p>
            {open && (
              <div className="space-y-3">
                <label className="block"><span className="label">Full name</span><input ref={nameRef} className="input" value={f.name} onChange={set("name")} autoComplete="name" /></label>
                <label className="block"><span className="label">Email</span><input className="input" type="email" value={f.email} onChange={set("email")} autoComplete="email" /></label>
                <label className="block"><span className="label">Country</span><select className="input" value={f.country} onChange={set("country")} autoComplete="country-name">{COUNTRIES.map((c) => <option key={c}>{c}</option>)}</select></label>
                <label className="block"><span className="label">{f.country === "India" ? "Mobile" : "Phone / WhatsApp (with country code)"}</span><input className="input" inputMode="tel" value={f.phone} onChange={set("phone")} autoComplete="tel" /></label>
                <label className="block"><span className="label">Company (optional)</span><input className="input" value={f.company} onChange={set("company")} autoComplete="organization" /></label>
                <input tabIndex={-1} autoComplete="off" className="hidden" value={f.website} onChange={set("website")} aria-hidden />
              </div>
            )}
            {err && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{err}</p>}
            <button className="btn-primary w-full !py-3.5 !text-base" disabled={busy || pct !== null || quantity < 1}>{busy ? "Sending…" : open ? "Send my request" : "Get my quote"}</button>
          </form>
        </div>
      </aside>
    </div>
  );
}
