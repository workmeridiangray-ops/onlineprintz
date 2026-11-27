"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { inr } from "@/lib/pricing";
import type { OrderTotals } from "@/lib/order";

type Last = { receipt: string; token: string; demo: boolean; totals: OrderTotals; customer: { name: string; email: string }; etd?: number };

export default function SuccessPage() {
  const [o, setO] = useState<Last | null>(null);
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem("op_last_order");
      if (raw) setO(JSON.parse(raw));
    } catch {}
  }, []);

  return (
    <div className="mx-auto max-w-2xl px-5 py-20 text-center">
      <div className="brand-gradient mx-auto grid h-16 w-16 place-items-center rounded-2xl text-3xl text-white">✓</div>
      <h1 className="mt-6 text-3xl font-extrabold tracking-tight">Order placed{o ? `, ${o.customer.name.split(" ")[0]}` : ""}!</h1>
      {o && (
        <>
          <p className="mt-3 text-muted">
            Order <span className="font-semibold text-navy">{o.receipt}</span> · {inr(o.totals.total)} paid
          </p>
          {o.demo && (
            <p className="mx-auto mt-5 max-w-md rounded-lg bg-amber-50 px-4 py-2 text-sm text-amber-800">
              Demo mode: payment keys aren&apos;t connected yet, so no money was charged.
            </p>
          )}
          <div className="card mt-10 p-6 text-left">
            <h2 className="font-bold">What happens next</h2>
            <ol className="mt-4 space-y-3 text-sm text-muted">
              <li><span className="font-semibold text-navy">1. File check</span> — our team reviews your artwork and emails {o.customer.email} if anything needs fixing.</li>
              <li><span className="font-semibold text-navy">2. Printing</span> — production starts once your file is approved.</li>
              <li><span className="font-semibold text-navy">3. Dispatch</span> — you get a tracking link by email and SMS{o.etd ? `; delivery usually takes ~${o.etd} days after dispatch` : ""}.</li>
            </ol>
          </div>
        </>
      )}
      <div className="mt-10 flex flex-wrap justify-center gap-3">
        {o && <Link href={`/track/${o.receipt}?t=${o.token}`} className="btn-primary">Track order & upload files</Link>}
        <Link href="/products" className="btn-ghost">Continue shopping</Link>
      </div>
    </div>
  );
}
