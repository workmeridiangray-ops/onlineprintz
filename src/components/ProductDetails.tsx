import Link from "next/link";
import type { Product } from "@/lib/types";
import { artworkTips, productDetails } from "@/lib/product-copy";

/** Long-form product information, generated live from the product's own options. */
export function ProductDetails({ product: p }: { product: Product }) {
  const d = productDetails(p);
  const unplain = p.category !== "ready" && p.category !== "ready-to-buy";
  const isBook = p.pricing.model === "book";
  const steps: [string, string][] = [
    [
      "Choose your options",
      `Pick the ${[d.sizes.length ? d.sizeLabel.toLowerCase() : null, ...d.materials.map((m) => m.label.toLowerCase())].filter(Boolean).join(", ") || "options"}${isBook ? ", page count" : ""} and quantity above. The price updates instantly — bigger quantities cost less per piece.`,
    ],
    unplain
      ? ["Upload your artwork", `Attach your design file before adding to cart${p.notePrompt ? ", and use the notes box for any special instructions" : ""}. No design yet? Send us your logo and brief through a quote request.`]
      : ["Add to cart", "This item ships plain, so there's nothing to upload — just add it to your cart."],
    ["Pay securely", "Check out with UPI, cards, netbanking or wallets through Razorpay. You'll get an order confirmation by email straight away."],
    unplain
      ? ["We check, print and ship", `A print specialist checks your file for free and contacts you if anything needs fixing. Once approved, your order is dispatched in ${p.dispatchDays} with tracking.`]
      : ["We pack and ship", `Your order is packed and dispatched in ${p.dispatchDays}, and you'll receive a tracking link by email.`],
  ];

  return (
    <section className="mt-20 grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
      <div className="space-y-6">
        <div className="card p-7">
          <p className="eyebrow">About this product</p>
          <h2 className="mt-2 text-2xl font-extrabold tracking-tight">{p.name}</h2>
          <p className="mt-3 leading-relaxed text-navy/80">{p.description}</p>
          <dl className="mt-6 grid gap-4 text-sm sm:grid-cols-3">
            <div className="rounded-xl bg-ice px-4 py-3">
              <dt className="text-xs font-semibold uppercase tracking-wide text-muted">Minimum order</dt>
              <dd className="mt-1 font-bold">{p.moq.toLocaleString("en-IN")} {isBook ? (p.moq === 1 ? "copy" : "copies") : "pcs"}</dd>
            </div>
            <div className="rounded-xl bg-ice px-4 py-3">
              <dt className="text-xs font-semibold uppercase tracking-wide text-muted">Dispatch</dt>
              <dd className="mt-1 font-bold">{p.dispatchDays}</dd>
            </div>
            <div className="rounded-xl bg-ice px-4 py-3">
              <dt className="text-xs font-semibold uppercase tracking-wide text-muted">{d.sizes.length ? `${d.sizeLabel} options` : "Options"}</dt>
              <dd className="mt-1 font-bold">{d.sizes.length || p.options.length} available</dd>
            </div>
          </dl>
        </div>

        {d.materials.length > 0 && (
          <div className="card p-7">
            <h3 className="text-lg font-bold">Materials &amp; finishes, explained</h3>
            <p className="mt-1 text-sm text-muted">Not sure which to pick? Here&apos;s what each option means.</p>
            <div className="mt-5 space-y-6">
              {d.materials.map((g) => (
                <div key={g.label}>
                  <div className="text-xs font-bold uppercase tracking-wider text-electric">{g.label}</div>
                  <ul className="mt-2 divide-y divide-line/70">
                    {g.items.map((it) => (
                      <li key={it.label} className="py-2.5 text-sm">
                        <span className="font-semibold">{it.label}</span>
                        {it.note && <span className="text-muted"> — {it.note}</span>}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        )}

        {(d.sizes.length > 0 || d.others.length > 0) && (
          <div className="card p-7">
            {d.sizes.length > 0 && (
              <>
                <h3 className="text-lg font-bold">Available {d.sizeLabel.toLowerCase()}s</h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {d.sizes.map((s) => (
                    <span key={s} className="rounded-lg border border-line bg-white px-2.5 py-1 text-xs font-medium">{s}</span>
                  ))}
                </div>
                {unplain && <p className="mt-3 text-xs text-muted">Need a size that isn&apos;t listed? <Link href="/quote" className="font-semibold text-electric">Ask for a custom quote</Link>.</p>}
              </>
            )}
            {d.others.map((g) => (
              <div key={g.label} className={d.sizes.length ? "mt-6" : ""}>
                <div className="text-xs font-bold uppercase tracking-wider text-electric">{g.label}</div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {g.items.map((it) => (
                    <span key={it.label} title={it.note} className="rounded-lg border border-line bg-white px-2.5 py-1 text-xs font-medium">{it.label}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="space-y-6 lg:sticky lg:top-32 lg:self-start">
        <div className="card p-7">
          <h3 className="text-lg font-bold">How to order</h3>
          <ol className="mt-5 space-y-5">
            {steps.map(([t, body], i) => (
              <li key={t} className="flex gap-4">
                <span className="brand-gradient grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-bold text-white">{i + 1}</span>
                <div>
                  <div className="font-semibold">{t}</div>
                  <p className="mt-0.5 text-sm leading-relaxed text-muted">{body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div className="card p-7">
          <h3 className="text-lg font-bold">{unplain ? "Preparing your artwork" : "Good to know"}</h3>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-relaxed text-muted">
            {artworkTips(p).map((t) => <li key={t}>{t}</li>)}
          </ul>
          <p className="mt-5 border-t border-line pt-4 text-xs leading-relaxed text-muted">
            Every order is made to your specification, so payments are non-refundable. If anything is wrong with your order, email us within 7 days of
            delivery — see our <Link href="/refund-policy" className="font-semibold text-electric">Cancellation &amp; Refund Policy</Link>.
          </p>
        </div>
      </div>
    </section>
  );
}
