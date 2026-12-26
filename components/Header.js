"use client";
import Link from "next/link";
import { SCHOOL } from "../lib/data";

const NAV = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/admission", label: "Admission" },
  { href: "/fees", label: "Fees" },
  { href: "/notices", label: "Notice Board" },
  { href: "/results", label: "Results" },
  { href: "/gallery", label: "Gallery" },
  { href: "/contact", label: "Contact" },
];

export default function Header() {
  return (
    <header className="no-print sticky top-0 z-40 shadow-md" style={{ background: "linear-gradient(90deg,#0b2a4a,#0e7a4f)" }}>
      <div className="mx-auto max-w-6xl px-4">
        <div className="flex items-center justify-between py-3">
          <Link href="/" className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-full text-lg font-extrabold" style={{ background: "linear-gradient(135deg,#e9b949,#d4a017)", color: "#231a00" }}>
              A2
            </span>
            <span>
              <span className="block text-base font-extrabold sm:text-lg leading-tight text-white">{SCHOOL.name}</span>
              <span className="block text-xs text-emerald-100">{SCHOOL.address}</span>
            </span>
          </Link>
          <div className="flex items-center gap-2">
            <Link href="/admission" className="btn-gold hidden sm:inline-block">Apply Online</Link>
            <Link href="/login" className="rounded-full border border-white/60 px-4 py-2 font-semibold text-white">Login</Link>
          </div>
        </div>
        <nav className="flex gap-1 overflow-x-auto pb-3">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="whitespace-nowrap rounded-full px-3.5 py-2.5 text-sm font-medium text-white hover:bg-white/15">
              {n.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
