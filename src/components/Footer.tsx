import Link from "next/link";
import type { Category, PublicSettings } from "@/lib/types";
import { Logo } from "./Logo";

export function Footer({ categories, settings }: { categories: Category[]; settings: PublicSettings }) {
  return (
    <footer className="relative mt-28 overflow-hidden bg-navy text-white">
      <div className="pointer-events-none absolute -right-40 -top-40 h-96 w-96 rounded-full bg-electric/20 blur-[120px]" />
      <div className="relative mx-auto grid max-w-7xl gap-10 px-5 py-16 md:grid-cols-[1.3fr_1fr_1fr_1fr]">
        <div>
          <Logo dark />
          <p className="tracking-brand mt-5 text-[11px] text-white/60">PREMIUM PRINTING. MADE EASY.</p>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/60">
            Business printing, packaging and books — priced instantly, checked by hand, and delivered across India from {settings.city}.
          </p>
        </div>
        <div>
          <h4 className="mb-4 text-sm font-semibold">Products</h4>
          <ul className="space-y-2.5 text-sm text-white/65">
            {categories.map((c) => (
              <li key={c.id}><Link href={`/products?category=${c.id}`} className="hover:text-ocean">{c.name}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="mb-4 text-sm font-semibold">Help</h4>
          <ul className="space-y-2.5 text-sm text-white/65">
            <li><Link href="/track" className="hover:text-ocean">Track your order</Link></li>
            <li><Link href="/account" className="hover:text-ocean">My account</Link></li>
            <li><Link href="/quote" className="hover:text-ocean">Bulk & custom quotes</Link></li>
            <li><Link href="/business" className="hover:text-ocean">For businesses</Link></li>
            <li><Link href="/international" className="hover:text-ocean">International orders</Link></li>
            <li><Link href="/blog" className="hover:text-ocean">Print guides</Link></li>
            <li><Link href="/about" className="hover:text-ocean">About us</Link></li>
            <li><Link href="/contact" className="hover:text-ocean">Contact us</Link></li>
            <li><Link href="/artwork-guidelines" className="hover:text-ocean">Artwork guidelines</Link></li>
            <li><Link href="/editorial-policy" className="hover:text-ocean">How we write our guides</Link></li>
            <li><Link href="/vendors" className="hover:text-ocean">Become a vendor</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="mb-4 text-sm font-semibold">Contact</h4>
          <ul className="space-y-2.5 text-sm text-white/65">
            <li><a href={`mailto:${settings.email}`} className="hover:text-ocean">{settings.email}</a></li>
            {settings.phone && <li><a href={`tel:${settings.phone}`} className="hover:text-ocean">{settings.phone}</a></li>}
            {settings.phone && <li><a href={`https://wa.me/${settings.phone.replace(/\D/g, "").replace(/^(\d{10})$/, "91$1")}`} className="hover:text-ocean" target="_blank" rel="noopener noreferrer">WhatsApp us</a></li>}
            <li>{settings.city}, India</li>
            <li>Mon–Sat, 10am–7pm</li>
          </ul>
          <div className="mt-5 flex flex-wrap gap-2 text-[11px] text-white/55">
            <span className="rounded-md border border-white/15 px-2 py-1">Razorpay secured</span>
            <span className="rounded-md border border-white/15 px-2 py-1">Shiprocket delivery</span>
          </div>
        </div>
      </div>
      <div className="relative border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-5 py-5 text-xs text-white/45 md:flex-row">
          <span>© {new Date().getFullYear()} {settings.storeName}.{settings.gstRegistered ? " All prices exclusive of GST." : ""}</span>
          <nav className="flex flex-wrap justify-center gap-x-5 gap-y-2">
            <Link href="/terms" className="hover:text-white">Terms &amp; Conditions</Link>
            <Link href="/privacy" className="hover:text-white">Privacy Policy</Link>
            <Link href="/refund-policy" className="hover:text-white">Cancellation &amp; Refund</Link>
            <Link href="/shipping-policy" className="hover:text-white">Shipping Policy</Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
