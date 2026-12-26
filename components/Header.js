"use client";
import Link from "next/link";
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
  return (
    <header className="no-print sticky top-0 z-40 shadow-md" style={{ background: "linear-gradient(90deg,#0b2a4a,#0e7a4f)" }}>
      <div className="mx-auto max-w-6xl px-3 sm:px-4">
        <div className="flex items-center justify-between gap-2 py-2.5 sm:py-3">
          <Link href="/" className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center sm:h-11 sm:w-11 justify-center rounded-full text-lg font-extrabold" style={{ background: "linear-gradient(135deg,#e9b949,#d4a017)", color: "#231a00" }}>
              A2
            </span>
            <span className="min-w-0">
              <span className="block truncate text-[15px] font-extrabold leading-tight text-white sm:text-lg">{SCHOOL.name}</span>
              <span className="hidden text-xs text-emerald-100 sm:block">{SCHOOL.address}</span>
            </span>
          </Link>
          <div className="flex items-center gap-2">
            <Link href="/admission" className="btn-gold hidden sm:inline-block">Apply Online</Link>
            <Link href="/login" className="shrink-0 rounded-full border border-white/60 px-3.5 py-2 text-sm font-semibold text-white sm:px-4 sm:text-base">Login</Link>
          </div>
        </div>
        <nav className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-2.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="whitespace-nowrap rounded-full px-3 py-2 text-[13px] sm:px-3.5 sm:py-2.5 sm:text-sm font-medium text-white hover:bg-white/15">
              {n.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
