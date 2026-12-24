import { requirePerm } from "@/lib/server/admin-auth";
import { getSettings } from "@/lib/server/store";
import { SettingsForm } from "@/components/admin/SettingsForm";
import { razorpayEnabled } from "@/lib/server/razorpay";
import { shiprocketEnabled } from "@/lib/server/shiprocket";
import { whatsappEnabled } from "@/lib/server/whatsapp";
import { r2Enabled } from "@/lib/server/storage";
import { driveConfigured, driveStatus } from "@/lib/server/drive";
import { lastArchiveRun } from "@/lib/server/archive";
import { ArchiveCard } from "@/components/admin/ArchiveCard";

export const dynamic = "force-dynamic";

export default async function AdminSettings({ searchParams }: { searchParams: Promise<{ drive?: string }> }) {
  await requirePerm("settings");
  const { drive } = await searchParams;
  const [s, ds, last] = await Promise.all([getSettings(), driveStatus(), lastArchiveRun()]);
  const integrations = [
    ["Razorpay payments", razorpayEnabled, "RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET"],
    ["Shiprocket shipping", shiprocketEnabled, "SHIPROCKET_EMAIL, SHIPROCKET_PASSWORD, SHIPROCKET_PICKUP_PINCODE"],
    ["Brevo emails", Boolean(process.env.BREVO_API_KEY), "BREVO_API_KEY"],
    ["WhatsApp updates", whatsappEnabled, "WHATSAPP_TOKEN, WHATSAPP_PHONE_NUMBER_ID"],
    ["Scheduled jobs", process.env.INTERNAL_CRON === "1", "INTERNAL_CRON=1"],
    ["Cloudflare R2 storage", r2Enabled, "R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET"],
    ["Turso database", Boolean(process.env.DATABASE_URL), "DATABASE_URL, DATABASE_AUTH_TOKEN"],
  ] as const;
  return (
    <>
      <div className="mx-auto max-w-5xl px-5 py-8">
        <h1 className="text-2xl font-extrabold tracking-tight">Settings</h1>
        <p className="mt-1 text-sm text-muted">Business details print on every GST invoice. The state decides CGST + SGST vs IGST.</p>
        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_300px]">
          <SettingsForm initial={s} />
          <aside className="h-fit space-y-6">
          <ArchiveCard configured={driveConfigured} connected={ds.connected} email={ds.email} days={s.archiveAfterDays} last={last} flash={drive} />
          <div className="card p-5">
            <h2 className="font-bold">Integrations</h2>
            <ul className="mt-3 space-y-3 text-sm">
              {integrations.map(([name, on, keys]) => (
                <li key={name}>
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{name}</span>
                    <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${on ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-800"}`}>{on ? "Connected" : name === "WhatsApp updates" || name === "Scheduled jobs" ? "Off" : "Demo mode"}</span>
                  </div>
                  {!on && <div className="mt-0.5 text-[11px] text-muted">Set {keys}</div>}
                </li>
              ))}
            </ul>
          </div>
          </aside>
        </div>
      </div>
    </>
  );
}
