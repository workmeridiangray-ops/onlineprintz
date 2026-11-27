"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function TrackLookup() {
  const router = useRouter();
  const [number, setNumber] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function go(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const r = await fetch("/api/track/lookup", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ number, email }) });
    const d = await r.json();
    if (r.ok) router.push(d.url);
    else {
      setError(d.error);
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-5 py-20">
      <h1 className="text-3xl font-extrabold tracking-tight">Track your order</h1>
      <p className="mt-2 text-muted">Check status, upload artwork and download your GST invoice.</p>
      <form onSubmit={go} className="card mt-8 space-y-4 p-6">
        <label className="block"><span className="label">Order number</span><input className="input uppercase" placeholder="OPZ-…" value={number} onChange={(e) => setNumber(e.target.value)} /></label>
        <label className="block"><span className="label">Email used at checkout</span><input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
        {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
        <button className="btn-primary w-full" disabled={busy}>{busy ? "Finding…" : "Find my order"}</button>
      </form>
    </div>
  );
}
