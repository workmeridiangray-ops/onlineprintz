"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";

export function AdminBar() {
  const router = useRouter();
  return (
    <header className="bg-navy text-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3.5">
        <Link href="/admin" className="flex items-center gap-3">
          <Image src="/brand/mark-white.png" alt="" width={32} height={28} />
          <span className="font-bold">Online Printz <span className="font-normal text-white/60">Admin</span></span>
        </Link>
        <div className="flex items-center gap-5 text-sm">
          <Link href="/" target="_blank" className="text-white/70 hover:text-white">View store ↗</Link>
          <button
            className="text-white/70 hover:text-white"
            onClick={async () => {
              await fetch("/api/admin/logout", { method: "POST" });
              router.push("/admin/login");
            }}
          >
            Sign out
          </button>
        </div>
      </div>
    </header>
  );
}
