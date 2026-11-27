import { mediaUrl } from "@/lib/media";
import type { Product } from "@/lib/types";
import { ProductArt } from "./ProductArt";

/** Real product photo if one is uploaded, otherwise the branded illustration on a studio backdrop. */
export function ProductVisual({ product, index = 0, className = "", priority = false }: { product: Pick<Product, "slug" | "art" | "images" | "name">; index?: number; className?: string; priority?: boolean }) {
  const img = product.images?.[index];
  if (img)
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={mediaUrl(img)} alt={product.name} loading={priority ? "eager" : "lazy"} className={`h-full w-full object-cover ${className}`} />;
  return (
    <div className={`studio relative h-full w-full ${className}`}>
      <div className="absolute inset-x-[18%] bottom-[12%] h-[10%] rounded-[50%] bg-navy/15 blur-xl" />
      <div className="relative h-full w-full p-[6%]">
        <ProductArt art={product.art} slug={`${product.slug}-${index}`} />
      </div>
    </div>
  );
}
