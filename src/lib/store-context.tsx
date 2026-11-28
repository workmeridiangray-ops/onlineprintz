"use client";

import { createContext, useContext } from "react";
import type { Category, ProductSummary, PublicSettings } from "./types";

export type StoreData = { products: ProductSummary[]; categories: Category[]; settings: PublicSettings };

const Ctx = createContext<StoreData | null>(null);

export function StoreProvider({ value, children }: { value: StoreData; children: React.ReactNode }) {
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useStore must be inside StoreProvider");
  return v;
}

export { mediaUrl } from "./media";
