"use client";

import Image from "next/image";
import { useState } from "react";

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  return (
    <div className="grid min-h-screen place-items-center bg-navy px-5">
      <form
        className="w-full max-w-sm rounded-2xl bg-white p-8"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          const r = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password: pw }) });
          if (r.ok) window.location.href = "/admin";
          else {
            setErr((await r.json()).error);
            setBusy(false);
          }
        }}
      >
        <Image src="/brand/app-icon.png" alt="" width={56} height={54} />
        <h1 className="mt-5 text-2xl font-extrabold">Online Printz Admin</h1>
        <label className="mt-6 block">
          <span className="label">Email</span>
          <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" autoFocus />
          <span className="mt-1 block text-xs text-muted">Owner: leave this empty</span>
        </label>
        <label className="mt-4 block">
          <span className="label">Password</span>
          <input className="input" type="password" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="current-password" />
        </label>
        {err && <p className="mt-3 text-sm text-red-600">{err}</p>}
        <button className="btn-primary mt-5 w-full" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
      </form>
    </div>
  );
}
