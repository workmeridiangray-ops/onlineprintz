import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/server/admin-auth";
import { loadCatalog } from "@/lib/server/store";
import { optionDisplay } from "@/lib/catalog";
import { AdminBar } from "@/components/admin/AdminBar";
import { PageHead } from "@/components/admin/ui";
import { MaterialLibrary } from "@/components/admin/MaterialLibrary";

export const dynamic = "force-dynamic";

export default async function Materials() {
  if (!(await isAdmin())) redirect("/admin/login");
  const { products } = await loadCatalog();
  const map = new Map<string, { label: string; products: number; image?: string; withPhoto: number }>();
  for (const p of products)
    for (const g of p.options)
      if (optionDisplay(g) === "swatches")
        for (const c of g.choices) {
          const k = c.label.trim().toLowerCase();
          const m = map.get(k) ?? { label: c.label.trim(), products: 0, withPhoto: 0 };
          m.products++;
          if (c.image) {
            m.withPhoto++;
            m.image ??= c.image;
          }
          map.set(k, m);
        }
  const list = [...map.values()].sort((a, b) => b.products - a.products);
  return (
    <>
      <AdminBar />
      <div className="mx-auto max-w-6xl px-5 py-8">
        <PageHead title="Materials" sub={`${list.length} materials used across products · one photo here updates every product that offers it`} />
        <MaterialLibrary items={list} />
      </div>
    </>
  );
}
