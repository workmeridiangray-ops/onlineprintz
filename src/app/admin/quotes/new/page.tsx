import { requirePerm } from "@/lib/server/admin-auth";
import { getEnquiry } from "@/lib/server/admin-data";
import { getSettings } from "@/lib/server/store";
import { PageHead } from "@/components/admin/ui";
import { QuoteEditor, type QuoteDraft } from "@/components/admin/QuoteEditor";

export const dynamic = "force-dynamic";

export default async function NewQuote({ searchParams }: { searchParams: Promise<{ enquiry?: string }> }) {
  await requirePerm("enquiries");
  const { enquiry } = await searchParams;
  const [e, s] = await Promise.all([enquiry ? getEnquiry(Number(enquiry)) : null, getSettings()]);
  // Overseas requests carry "Country: X" on the first line of the message.
  const country = e?.message.match(/^Country: (.+)/)?.[1].trim() ?? "India";
  const initial: QuoteDraft = {
    enquiryId: e?.id ?? null,
    name: e?.name ?? "", email: e?.email ?? "", phone: e?.phone ?? "", company: e?.company ?? "",
    country, currency: country === "India" ? "INR" : "USD", fxRate: country === "India" ? "1" : "",
    items: [{ name: e?.product ?? "", details: "", quantity: e?.quantity?.replace(/\D/g, "") ?? "", amount: "", hsn: "", gstRate: "18" }],
    shipping: "0", weightKg: "", notes: "",
    validUntil: new Date(Date.now() + 14 * 864e5).toISOString().slice(0, 10),
  };
  return (
    <div className="mx-auto max-w-5xl px-5 py-8">
      <PageHead title="New quote" sub="Save it first, check it, then send." />
      {e && <p className="mt-4 whitespace-pre-wrap rounded-xl bg-white px-4 py-3 text-sm"><b>They asked for:</b> {e.message}</p>}
      <QuoteEditor initial={initial} storeState={s.state} gstRegistered={Boolean(s.gstin)} />
    </div>
  );
}
