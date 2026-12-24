import Link from "next/link";
import { inr } from "@/lib/pricing";
import type { ProductSummary } from "@/lib/types";
import { ProductVisual } from "./ProductVisual";

export function ProductCard({ product }: { product: ProductSummary }) {
  const from = product.fromPrice;
  return (
    <Link
      href={`/products/${product.slug}`}
      className="card group flex flex-col overflow-hidden transition duration-300 hover:-translate-y-1 hover:border-electric/30 hover:shadow-[0_24px_48px_-24px_rgba(7,27,58,0.35)]"
    >
      <div className="relative m-2 aspect-square overflow-hidden rounded-xl">
        <ProductVisual product={product} className="transition duration-500 group-hover:scale-[1.03]" />
        {product.featured && (
          <span className="absolute left-3 top-3 rounded-full bg-navy/90 px-2.5 py-1 text-[10.5px] font-semibold tracking-wide text-white backdrop-blur">
            Bestseller
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col px-5 pb-5 pt-3">
        <h3 className="text-[15px] font-semibold tracking-tight">{product.name}</h3>
        <p className="mt-1 line-clamp-2 text-[13px] leading-relaxed text-muted">{product.tagline}</p>
        <div className="mt-auto flex items-end justify-between border-t border-line/70 pt-4">
          <div>
            <div className="text-[10.5px] font-medium uppercase tracking-wider text-muted">{product.guide ? "Guide price from" : `${product.fromQty.toLocaleString("en-IN")} ${product.unitWord} from`}</div>
            <div className="text-lg font-extrabold tracking-tight text-navy">{from !== null ? inr(from) : product.guide ? "On request" : "—"}{product.guide && from !== null && <span className="text-xs font-semibold text-muted"> each</span>}</div>
          </div>
          <span className="grid h-9 w-9 place-items-center rounded-full border border-line text-electric transition group-hover:border-electric group-hover:bg-electric group-hover:text-white">→</span>
        </div>
      </div>
    </Link>
  );
}
