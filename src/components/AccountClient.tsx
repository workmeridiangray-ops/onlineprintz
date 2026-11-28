"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useCart } from "@/lib/cart";

export function AccountLogin() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"email" | "code">("email");
  const [err, setErr] = useState<string | null>(null);
  const [hint, setHint] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function call(path: string, body: object) {
    setBusy(true);
    setErr(null);
    const r = await fetch(`/api/account/${path}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const d = await r.json();
    setBusy(false);
    if (!r.ok) throw new Error(d.error);
    return d;
  }

  return (
    <form
      className="card mt-8 space-y-4 p-6"
      onSubmit={async (e) => {
        e.preventDefault();
        try {
          if (step === "email") {
            const d = await call("request", { email });
            setStep("code");
            setHint(d.devCode ? `Demo mode — your code is ${d.devCode}` : null);
          } else {
            await call("verify", { email, code });
            router.refresh();
          }
        } catch (x) {
          setErr(x instanceof Error ? x.message : "Failed");
        }
      }}
    >
      <label className="block"><span className="label">Email used at checkout</span><input className="input" type="email" value={email} disabled={step === "code"} onChange={(e) => setEmail(e.target.value)} autoComplete="email" /></label>
      {step === "code" && (
        <label className="block">
          <span className="label">6-digit code</span>
          <input className="input text-center text-2xl font-bold tracking-[0.5em]" inputMode="numeric" maxLength={6} autoFocus value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} autoComplete="one-time-code" />
          <span className="mt-1.5 block text-xs text-muted">Sent to {email}. <button type="button" className="font-semibold text-electric" onClick={() => { setStep("email"); setCode(""); }}>Change email</button></span>
        </label>
      )}
      {hint && <p className="rounded-lg bg-sky-50 px-3 py-2 text-sm text-sky-800">{hint}</p>}
      {err && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{err}</p>}
      <button className="btn-primary w-full" disabled={busy || (step === "code" && code.length !== 6)}>{busy ? "Please wait…" : step === "email" ? "Email me a code" : "Sign in"}</button>
    </form>
  );
}

export function SignOut() {
  const router = useRouter();
  return (
    <button className="btn-ghost !py-2 text-sm" onClick={async () => { await fetch("/api/account/logout", { method: "POST" }); router.refresh(); }}>
      Sign out
    </button>
  );
}

export function ReorderButton({ number }: { number: string }) {
  const router = useRouter();
  const { add } = useCart();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  return (
    <span>
      <button
        className="btn-primary !py-2 text-xs"
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          setErr(null);
          const r = await fetch("/api/account/reorder", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ number }) });
          const d = await r.json();
          setBusy(false);
          if (!r.ok) return setErr(d.error);
          for (const l of d.lines) add(l);
          router.push("/cart");
        }}
      >
        {busy ? "Adding…" : "Reorder"}
      </button>
      {err && <span className="ml-2 text-xs text-red-600">{err}</span>}
    </span>
  );
}

export function TicketThread({ id }: { id: number }) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  return (
    <div className="mt-3 flex gap-2">
      <input className="input !py-2 text-sm" placeholder="Reply…" value={message} onChange={(e) => setMessage(e.target.value)} />
      <button
        className="btn-primary !py-2 text-xs"
        disabled={busy || !message.trim()}
        onClick={async () => {
          setBusy(true);
          setErr(null);
          const r = await fetch("/api/account/ticket-reply", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, message }) });
          const d = await r.json().catch(() => ({}));
          setBusy(false);
          if (!r.ok) return setErr(d.error ?? "Failed");
          setMessage("");
          router.refresh();
        }}
      >
        Send
      </button>
      {err && <span className="ml-2 self-center text-xs text-red-600">{err}</span>}
    </div>
  );
}
