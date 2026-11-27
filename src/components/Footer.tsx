import Link from "next/link";
import { CATEGORIES } from "@/lib/catalog";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="mt-24 bg-navy text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 md:grid-cols-4">
        <div className="md:col-span-1">
          <Logo dark />
          <p className="tracking-brand mt-5 text-[11px] text-white/70">PREMIUM PRINTING. MADE EASY.</p>
          <p className="mt-4 text-sm text-white/60">Business printing, packaging and books — priced instantly, delivered across India.</p>
        </div>
        <div>
          <h4 className="mb-4 text-sm font-semibold">Products</h4>
          <ul className="space-y-2 text-sm text-white/70">
            {CATEGORIES.map((c) => (
              <li key={c.id}>
                <Link href={`/products?category=${c.id}`} className="hover:text-ocean">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="mb-4 text-sm font-semibold">Help</h4>
          <ul className="space-y-2 text-sm text-white/70">
            <li><Link href="/track" className="hover:text-ocean">Track your order</Link></li>
            <li><Link href="/#how" className="hover:text-ocean">How ordering works</Link></li>
            <li><Link href="/#faq" className="hover:text-ocean">Artwork guidelines</Link></li>
            <li><Link href="/#faq" className="hover:text-ocean">Shipping & delivery</Link></li>
            <li><Link href="/#faq" className="hover:text-ocean">Refunds & reprints</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="mb-4 text-sm font-semibold">Contact</h4>
          <ul className="space-y-2 text-sm text-white/70">
            <li>support@onlineprintz.in</li>
            <li>Mon–Sat, 10am–7pm</li>
          </ul>
          <div className="mt-5 flex gap-2 text-[11px] text-white/60">
            <span className="rounded-md border border-white/20 px-2 py-1">Razorpay secured</span>
            <span className="rounded-md border border-white/20 px-2 py-1">Shiprocket delivery</span>
          </div>
        </div>
      </div>
      <div className="border-t border-white/10 py-5 text-center text-xs text-white/50">© {new Date().getFullYear()} Online Printz. All prices exclusive of GST.</div>
    </footer>
  );
}
