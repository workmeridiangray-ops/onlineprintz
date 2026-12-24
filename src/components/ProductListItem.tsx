import Link from "next/link";
import { inr } from "@/lib/pricing";
import type { ProductSummary } from "@/lib/types";
import { ProductVisual } from "./ProductVisual";

/** Compact horizontal row used by the products page's "List" view. */
export function ProductListItem({ product }: { product: ProductSummary }) {
  const from = product.fromPrice;
  return (
    <Link
      href={`/products/${product.slug}`}
      className="card group flex items-center gap-4 overflow-hidden p-3 transition hover:border-electric/30 hover:shadow-[0_18px_36px_-24px_rgba(7,27,58,0.3)] sm:gap-5 sm:p-4"
    >
      <div className="relative aspect-square w-20 shrink-0 overflow-hidden rounded-lg sm:w-28">
        <ProductVisual product={product} className="transition duration-500 group-hover:scale-[1.03]" />
        {product.featured && (
          <span className="absolute left-1.5 top-1.5 rounded-full bg-navy/90 px-1.5 py-0.5 text-[9px] font-semibold tracking-wide text-white backdrop-blur sm:left-2 sm:top-2 sm:px-2 sm:py-1 sm:text-[10.5px]">
            Bestseller
          </span>
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h3 className="truncate text-[15px] font-semibold tracking-tight">{product.name}</h3>
          <p className="mt-0.5 line-clamp-1 text-[13px] leading-relaxed text-muted sm:line-clamp-2 sm:max-w-md">{product.tagline}</p>
          {product.subcategory && <p className="mt-1 text-[11px] uppercase tracking-wide text-muted/70">{product.subcategory}</p>}
        </div>
        <div className="flex shrink-0 items-center justify-between gap-4 sm:flex-col sm:items-end sm:justify-center sm:gap-0.5">
          <div className="text-right">
            <div className="text-[10.5px] font-medium uppercase tracking-wider text-muted">{product.guide ? "Guide price from" : `${product.fromQty.toLocaleString("en-IN")} ${product.unitWord} from`}</div>
            <div className="text-lg font-extrabold tracking-tight text-navy">{from !== null ? inr(from) : product.guide ? "On request" : "—"}{product.guide && from !== null && <span className="text-xs font-semibold text-muted"> each</span>}</div>
          </div>
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line text-electric transition group-hover:border-electric group-hover:bg-electric group-hover:text-white">→</span>
        </div>
      </div>
    </Link>
  );
}
