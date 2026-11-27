import Link from "next/link";
import { defaultSelection } from "@/lib/catalog";
import { inr, quote } from "@/lib/pricing";
import type { Product } from "@/lib/types";
import { ProductArt } from "./ProductArt";

export function ProductCard({ product }: { product: Product }) {
  const q = quote(product, defaultSelection(product));
  const from = q.ok ? q.subtotal : null;
  return (
    <Link href={`/products/${product.slug}`} className="card group flex flex-col overflow-hidden transition hover:-translate-y-0.5 hover:border-electric/40 hover:shadow-[0_18px_40px_-20px_rgba(7,27,58,0.35)]">
      <div className="aspect-[16/11] bg-gradient-to-br from-ice to-[#e8f1fc]">
        <ProductArt art={product.art} slug={product.slug} />
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-semibold">{product.name}</h3>
        <p className="mt-1 line-clamp-2 text-sm text-muted">{product.tagline}</p>
        <div className="mt-auto flex items-end justify-between pt-4">
          <div>
            <div className="text-[11px] uppercase tracking-wider text-muted">
              {product.moq} {product.pricing.model === "book" ? (product.moq === 1 ? "copy" : "copies") : "pcs"} from
            </div>
            <div className="text-lg font-bold text-navy">{from !== null ? inr(from) : "—"}</div>
          </div>
          <span className="text-sm font-semibold text-electric transition group-hover:translate-x-0.5">Configure →</span>
        </div>
      </div>
    </Link>
  );
}
