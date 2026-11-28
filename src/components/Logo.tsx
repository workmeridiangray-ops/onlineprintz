import Image from "next/image";
import Link from "next/link";

export function Logo({ dark = false }: { dark?: boolean }) {
  return (
    <Link href="/" className="flex shrink-0 items-center gap-3" aria-label="Online Printz home">
      <Image src="/brand/mark.svg" alt="" width={45} height={40} priority unoptimized className="h-9 w-auto" />
      <span className={`h-8 w-px ${dark ? "bg-white/40" : "bg-navy/70"}`} />
      <span className={`leading-[0.95] ${dark ? "text-white" : "text-navy"}`}>
        <span className="block text-[15px] font-medium">Online</span>
        <span className="block text-[21px] font-extrabold tracking-tight">Printz</span>
      </span>
    </Link>
  );
}
