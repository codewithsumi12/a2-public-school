"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SCHOOL } from "../lib/data";

const NAV = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/admission", label: "Admission" },
  { href: "/fees", label: "Fees" },
  { href: "/notices", label: "Notice Board" },
  { href: "/gallery", label: "Gallery" },
  { href: "/contact", label: "Contact" },
];

export default function Header() {
  const pathname = usePathname();
  const isActive = (href) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  return (
    <header className="no-print sticky top-0 z-40 shadow-lg shadow-emerald-950/20" style={{ background: "linear-gradient(100deg,#0b2a4a 0%,#0d3d5c 45%,#0e7a4f 115%)" }}>
      <div className="hidden border-b border-white/10 bg-black/15 sm:block">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-1.5 text-[12px] font-medium text-emerald-50/90">
          <span>{SCHOOL.address}</span>
          <span>Phone / WhatsApp: <a className="font-bold text-white hover:text-amber-300" href={"tel:+91" + SCHOOL.phone}>{SCHOOL.phone}</a></span>
        </div>
      </div>
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex items-center justify-between gap-3 py-3 sm:py-3.5">
          <Link href="/" className="flex min-w-0 items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-lg font-extrabold ring-2 ring-white/25 sm:h-12 sm:w-12" style={{ background: "linear-gradient(135deg,#e9b949,#d4a017)", color: "#231a00", fontFamily: "var(--font-display)" }}>
              A2
            </span>
            <span className="min-w-0">
              <span className="block truncate text-[16px] font-extrabold leading-tight tracking-tight text-white sm:text-[22px]" style={{ fontFamily: "var(--font-display)" }}>{SCHOOL.name}</span>
              <span className="block truncate text-[11px] font-medium text-emerald-100/90 sm:text-[13px]">Nursery to Class 5 · {SCHOOL.city}</span>
            </span>
          </Link>
          <div className="flex shrink-0 items-center gap-2.5">
            <Link href="/admission" className="btn-gold hidden !min-h-0 !px-5 !py-2.5 text-sm md:inline-flex">Apply Online</Link>
            <Link href="/login" className="btn-outline !min-h-0 !px-5 !py-2.5 text-sm">Login</Link>
          </div>
        </div>
        <nav aria-label="Main menu" className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              aria-current={isActive(n.href) ? "page" : undefined}
              className={
                "relative whitespace-nowrap rounded-full px-3.5 py-2 text-[13px] font-semibold transition sm:px-4 sm:text-sm " +
                (isActive(n.href)
                  ? "bg-white text-emerald-950 shadow-md shadow-black/20"
                  : "text-white/90 hover:bg-white/15 hover:text-white")
              }
            >
              {n.label}
              {isActive(n.href) && <span className="absolute inset-x-4 -bottom-0.5 h-0.5 rounded-full" style={{ background: "#d4a017" }} />}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
