"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export async function adminPost(path: string, body: object) {
  const r = await fetch(`/api/admin/${path}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.error ?? "Failed");
  return d;
}

/** Runs an admin action with busy/error state, then refreshes server data. */
export function useAdminAction() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);
  const run = async (fn: () => Promise<unknown>, success?: string) => {
    setBusy(true);
    setErr(null);
    setOk(null);
    try {
      await fn();
      if (success) setOk(success);
      router.refresh();
      return true;
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Failed");
      return false;
    } finally {
      setBusy(false);
    }
  };
  return { busy, err, ok, run, setErr };
}

export function PageHead({ title, sub, children }: { title: string; sub?: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">{title}</h1>
        {sub && <p className="mt-1 text-sm text-muted">{sub}</p>}
      </div>
      {children}
    </div>
  );
}

export function Field({ label, hint, children, className = "" }: { label: string; hint?: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={`block ${className}`}>
      <span className="label">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-muted">{hint}</span>}
    </label>
  );
}

/** Compact numeric cell for rate tables. Empty = not offered. */
export function NumCell({ value, onChange, placeholder = "—", step = "0.01" }: { value: number | undefined; onChange: (v: number | undefined) => void; placeholder?: string; step?: string }) {
  return (
    <input
      type="number"
      step={step}
      min="0"
      className="w-full rounded-lg border border-line bg-white px-2.5 py-1.5 text-right text-sm tabular-nums outline-none focus:border-electric focus:ring-2 focus:ring-electric/15"
      value={value ?? ""}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value === "" ? undefined : Number(e.target.value))}
    />
  );
}

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 40) || "option";
