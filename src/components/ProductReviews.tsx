"use client";

import { useEffect, useState } from "react";

type Review = { id: number; name: string; rating: number; comment: string; orderNumber: string | null; createdAt: string };

function Stars({ n, onPick }: { n: number; onPick?: (n: number) => void }) {
  return (
    <span className="text-amber-500">
      {[1, 2, 3, 4, 5].map((i) => (
        <button key={i} type="button" disabled={!onPick} className={onPick ? "cursor-pointer" : "cursor-default"} onClick={() => onPick?.(i)}>
          {i <= n ? "★" : "☆"}
        </button>
      ))}
    </span>
  );
}

export function ProductReviews({ slug }: { slug: string }) {
  const [data, setData] = useState<{ rows: Review[]; average: number; count: number } | null>(null);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [orderNumber, setOrderNumber] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const load = () => fetch(`/api/reviews?slug=${encodeURIComponent(slug)}`).then((r) => r.json()).then(setData).catch(() => {});
  useEffect(() => { load(); }, [slug]); // eslint-disable-line react-hooks/exhaustive-deps

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !comment.trim()) return setMsg("Please add your name and a short review");
    setBusy(true);
    setMsg(null);
    try {
      const r = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, name, rating, comment, orderNumber: orderNumber || undefined }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error ?? "Could not submit review");
      setMsg("Thanks! Your review will appear once it's checked.");
      setName(""); setComment(""); setOrderNumber(""); setRating(5); setOpen(false);
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="mt-24">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="eyebrow">Reviews</p>
          <h2 className="mt-2 text-2xl font-extrabold tracking-tight">
            {data && data.count > 0 ? (
              <>
                <Stars n={Math.round(data.average)} /> <span className="ml-1 align-middle text-base font-semibold text-muted">{data.average.toFixed(1)} · {data.count} review{data.count === 1 ? "" : "s"}</span>
              </>
            ) : (
              "Be the first to review this product"
            )}
          </h2>
        </div>
        <button type="button" className="btn-ghost" onClick={() => setOpen((v) => !v)}>
          {open ? "Cancel" : "Write a review"}
        </button>
      </div>

      {open && (
        <form onSubmit={submit} className="card mt-5 max-w-xl space-y-4 p-6">
          <div>
            <span className="label">Your rating</span>
            <Stars n={rating} onPick={setRating} />
          </div>
          <label className="block"><span className="label">Your name</span><input className="input" value={name} onChange={(e) => setName(e.target.value)} /></label>
          <label className="block"><span className="label">Order number (optional — shows a verified badge)</span><input className="input" value={orderNumber} onChange={(e) => setOrderNumber(e.target.value)} placeholder="OPZ-XXXXXXX" /></label>
          <label className="block"><span className="label">Review</span><textarea className="input min-h-[90px]" maxLength={1000} value={comment} onChange={(e) => setComment(e.target.value)} /></label>
          {msg && <p className="text-sm text-muted">{msg}</p>}
          <button type="submit" className="btn-primary" disabled={busy}>{busy ? "Submitting…" : "Submit review"}</button>
        </form>
      )}
      {!open && msg && <p className="mt-3 text-sm text-muted">{msg}</p>}

      {data && data.rows.length > 0 && (
        <ul className="mt-6 space-y-4">
          {data.rows.map((r) => (
            <li key={r.id} className="card p-5">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <Stars n={r.rating} /> <span>{r.name}</span>
                {r.orderNumber && <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">Verified buyer</span>}
              </div>
              <p className="mt-2 text-sm text-navy">{r.comment}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
