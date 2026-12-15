import { mediaUrl } from "@/lib/media";
import type { Product } from "@/lib/types";
import { ProductArt } from "./ProductArt";

/** Real product photo if one is uploaded, otherwise the branded illustration on a studio backdrop. */
export function ProductVisual({ product, index = 0, className = "", priority = false }: { product: Pick<Product, "slug" | "art" | "images" | "name">; index?: number; className?: string; priority?: boolean }) {
  const img = product.images?.[index];
  if (img)
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={mediaUrl(img)} alt={index > 0 ? `${product.name}, photo ${index + 1}` : product.name} loading={priority ? "eager" : "lazy"} decoding="async" {...(priority ? { fetchPriority: "high" as const } : {})} className={`h-full w-full object-cover ${className}`} />;
  return (
    <div className={`studio relative h-full w-full ${className}`}>
      <div className="absolute inset-x-[22%] bottom-[12%] h-[8%] rounded-[50%] bg-black/10 blur-xl" />
      <div className="relative h-full w-full p-[6%]">
        <ProductArt art={product.art} slug={`${product.slug}-${index}`} />
      </div>
    </div>
  );
}
