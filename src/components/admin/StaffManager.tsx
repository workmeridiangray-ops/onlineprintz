"use client";

import { useState } from "react";
import { ROLES, type Role } from "@/lib/roles";
import { Field, adminPost, useAdminAction } from "./ui";

type S = { id: number; email: string; name: string; role: string; active: boolean; lastLoginAt: string | null };
const EMPTY = { name: "", email: "", role: "production", password: "" };
const roles = Object.entries(ROLES) as [Role, (typeof ROLES)[Role]][];

export function StaffManager({ staff }: { staff: S[] }) {
  const [f, setF] = useState(EMPTY);
  const { busy, err, ok, run } = useAdminAction();
  const set = (k: keyof typeof EMPTY) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value });
  return (
    <div className="mt-6 space-y-6">
      <form
        className="card p-6"
        onSubmit={async (e) => {
          e.preventDefault();
          if (await run(() => adminPost("staff/save", f), `${f.name} can now sign in. Send them the password yourself.`)) setF(EMPTY);
        }}
      >
        <h2 className="font-bold">Add someone</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <Field label="Name"><input className="input" value={f.name} onChange={set("name")} autoComplete="off" /></Field>
          <Field label="Email"><input className="input" type="email" value={f.email} onChange={set("email")} autoComplete="off" /></Field>
          <Field label="Role" hint={ROLES[f.role as Role].blurb}>
            <select className="input" value={f.role} onChange={set("role")}>{roles.map(([k, r]) => <option key={k} value={k}>{r.label}</option>)}</select>
          </Field>
          <Field label="Password" hint="At least 10 characters"><input className="input" type="password" value={f.password} onChange={set("password")} autoComplete="new-password" /></Field>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button className="btn-primary" disabled={busy}>Add login</button>
          {ok && <span className="text-sm text-emerald-700">{ok}</span>}
          {err && <span className="text-sm text-red-600">{err}</span>}
        </div>
      </form>
      <div className="card divide-y divide-line">
        {staff.length === 0 && <p className="px-5 py-10 text-center text-sm text-muted">No staff logins yet. Only the owner password works.</p>}
        {staff.map((s) => <StaffRow key={s.id} s={s} />)}
      </div>
    </div>
  );
}

function StaffRow({ s }: { s: S }) {
  const { busy, err, ok, run } = useAdminAction();
  const [pw, setPw] = useState<string | null>(null);
  return (
    <div className="p-5">
      <div className="flex flex-wrap items-center gap-3">
        <div className="min-w-0 basis-full sm:flex-1 sm:basis-0">
          <div className="font-semibold">{s.name} {!s.active && <span className="ml-1 rounded bg-slate-100 px-1.5 py-0.5 text-xs text-slate-600">Access removed</span>}</div>
          <div className="text-xs text-muted">{s.email} · {s.lastLoginAt ? `last signed in ${new Date(s.lastLoginAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}` : "never signed in"}</div>
        </div>
        <select className="input !w-36 !py-1.5 text-sm" aria-label={`Role for ${s.name}`} value={s.role} disabled={busy} onChange={(e) => run(() => adminPost("staff/save", { id: s.id, role: e.target.value }), "Role changed")}>
          {roles.map(([k, r]) => <option key={k} value={k}>{r.label}</option>)}
        </select>
        <button className="btn-ghost !py-2 text-xs" onClick={() => setPw(pw === null ? "" : null)}>New password</button>
        <button className="btn-ghost !py-2 text-xs" disabled={busy} onClick={() => run(() => adminPost("staff/save", { id: s.id, active: !s.active }), s.active ? "Access removed" : "Access restored")}>{s.active ? "Remove access" : "Restore access"}</button>
      </div>
      {pw !== null && (
        <form className="mt-3 flex gap-2" onSubmit={async (e) => { e.preventDefault(); if (await run(() => adminPost("staff/save", { id: s.id, password: pw }), "Password changed")) setPw(null); }}>
          <input className="input !py-2" type="password" autoComplete="new-password" placeholder="New password, at least 10 characters" value={pw} onChange={(e) => setPw(e.target.value)} />
          <button className="btn-primary !py-2 text-xs" disabled={busy || pw.length < 10}>Save</button>
        </form>
      )}
      {ok && <p className="mt-2 text-xs text-emerald-700">{ok}</p>}
      {err && <p className="mt-2 text-xs text-red-600">{err}</p>}
    </div>
  );
}
