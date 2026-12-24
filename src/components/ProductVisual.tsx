import Image from "next/image";
import { mediaUrl } from "@/lib/media";
import type { Product } from "@/lib/types";
import { ProductArt } from "./ProductArt";

/** Real product photo if one is uploaded, otherwise the branded illustration on a studio backdrop. */
export function ProductVisual({ product, index = 0, className = "", priority = false, sizes = "(max-width: 640px) 100vw, 400px" }: { product: Pick<Product, "slug" | "art" | "images" | "name">; index?: number; className?: string; priority?: boolean; sizes?: string }) {
  const img = product.images?.[index];
  if (img)
    return <Image src={mediaUrl(img)} width={800} height={800} sizes={sizes} alt={index > 0 ? `${product.name}, photo ${index + 1}` : product.name} priority={priority} className={`h-full w-full object-cover ${className}`} />;
  return (
    <div className={`studio relative h-full w-full ${className}`}>
      <div className="absolute inset-x-[22%] bottom-[12%] h-[8%] rounded-[50%] bg-black/10 blur-xl" />
      <div className="relative h-full w-full p-[6%]">
        <ProductArt art={product.art} slug={`${product.slug}-${index}`} />
      </div>
    </div>
  );
}
