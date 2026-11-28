import Link from "next/link";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/server/admin-auth";
import { listEnquiries, listMessages } from "@/lib/server/admin-data";
import { PageHead } from "@/components/admin/ui";
import { EnquiryCard } from "@/components/admin/EnquiryCard";

export const dynamic = "force-dynamic";

const TABS = [["new", "New"], ["quoted", "Quoted"], ["won", "Won"], ["closed", "Closed"], ["all", "All"]] as const;
const TYPES = [["all", "All types"], ["quote", "Quotes"], ["contact", "Messages"], ["vendor", "Vendor applications"]] as const;

export default async function AdminEnquiries({ searchParams }: { searchParams: Promise<{ tab?: string; type?: string }> }) {
  if (!(await isAdmin())) redirect("/admin/login");
  const { tab = "new", type = "all" } = await searchParams;
  const rows = await listEnquiries(tab, type);
  const threads = await Promise.all(rows.map((e) => listMessages(e.id)));
  return (
    <>
      <div className="mx-auto max-w-5xl px-5 py-8">
        <PageHead title="Enquiries" sub="Bulk quote requests, contact messages and vendor applications from the website" />
        <div className="mt-6 flex flex-wrap gap-1.5">
          {TYPES.map(([k, l]) => (
            <Link key={k} href={`/admin/enquiries?tab=${tab}&type=${k}`} className={`rounded-full px-3 py-1.5 text-xs font-semibold ${type === k ? "bg-electric text-white" : "border border-line bg-white hover:bg-ice"}`}>{l}</Link>
          ))}
        </div>
        <div className="mt-4 flex gap-1.5">
          {TABS.map(([k, l]) => (
            <Link key={k} href={`/admin/enquiries?tab=${k}&type=${type}`} className={`rounded-lg px-3.5 py-2 text-sm font-semibold ${tab === k ? "bg-navy text-white" : "bg-white hover:bg-white/70"}`}>{l}</Link>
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
