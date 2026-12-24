"use client";

import { useState } from "react";
import type { Product } from "@/lib/types";
import { ProductVisual } from "./ProductVisual";

export function ProductGallery({ product }: { product: Product }) {
  const count = Math.max(1, product.images?.length ?? 0);
  const [i, setI] = useState(0);
  return (
    <div>
      <div className="card overflow-hidden p-2">
        <div className="aspect-square overflow-hidden rounded-xl">
          <ProductVisual product={product} index={i} priority sizes="(max-width: 1024px) 100vw, 400px" />
        </div>
      </div>
      {count > 1 && (
        <div className="mt-3 grid grid-cols-5 gap-2">
          {product.images!.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setI(idx)}
              className={`aspect-square overflow-hidden rounded-lg border-2 transition ${idx === i ? "border-electric" : "border-transparent opacity-70 hover:opacity-100"}`}
              aria-label={`Image ${idx + 1}`}
            >
              <ProductVisual product={product} index={idx} sizes="96px" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
