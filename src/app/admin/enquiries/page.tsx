import Link from "next/link";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/server/admin-auth";
import { listEnquiries, listMessages } from "@/lib/server/admin-data";
import { AdminBar } from "@/components/admin/AdminBar";
import { PageHead } from "@/components/admin/ui";
import { EnquiryCard } from "@/components/admin/EnquiryCard";

export const dynamic = "force-dynamic";

const TABS = [["new", "New"], ["quoted", "Quoted"], ["won", "Won"], ["closed", "Closed"], ["all", "All"]] as const;

export default async function AdminEnquiries({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  if (!(await isAdmin())) redirect("/admin/login");
  const { tab = "new" } = await searchParams;
  const rows = await listEnquiries(tab);
  const threads = await Promise.all(rows.map((e) => listMessages(e.id)));
  return (
    <>
      <AdminBar />
      <div className="mx-auto max-w-5xl px-5 py-8">
        <PageHead title="Enquiries" sub="Bulk quote requests and contact messages from the website" />
        <div className="mt-6 flex gap-1.5">
          {TABS.map(([k, l]) => (
            <Link key={k} href={`/admin/enquiries?tab=${k}`} className={`rounded-lg px-3.5 py-2 text-sm font-semibold ${tab === k ? "bg-navy text-white" : "bg-white hover:bg-white/70"}`}>{l}</Link>
          ))}
        </div>
        <div className="mt-4 space-y-3">
          {rows.length === 0 && <p className="card px-5 py-14 text-center text-sm text-muted">Nothing here.</p>}
          {rows.map((e, i) => (
            <EnquiryCard
              key={e.id}
              e={{ ...e, createdAt: e.createdAt.toISOString() }}
              messages={threads[i].map((m) => ({ ...m, createdAt: m.createdAt.toISOString() }))}
            />
          ))}
        </div>
      </div>
    </>
  );
}
