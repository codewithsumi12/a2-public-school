import Link from "next/link";
import { SCHOOL } from "../lib/data";

const LINKS = [
  { href: "/about", label: "About the School" },
  { href: "/admission", label: "Online Admission" },
  { href: "/fees", label: "Fee Structure" },
  { href: "/notices", label: "Notice Board" },
  { href: "/gallery", label: "Gallery" },
  { href: "/login", label: "Login" },
];

export default function Footer() {
  return (
    <footer className="no-print mt-14 text-white" style={{ background: "linear-gradient(115deg,#081f38 0%,#0b2a4a 45%,#0a5c3c 120%)" }}>
      <div className="h-1" style={{ background: "linear-gradient(90deg,#d4a017,#0e7a4f,#d4a017)" }} />
      <div className="mx-auto grid max-w-6xl gap-9 px-4 py-10 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
        <div className="sm:col-span-2 lg:col-span-1">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl text-lg font-extrabold ring-2 ring-white/20" style={{ background: "linear-gradient(135deg,#e9b949,#d4a017)", color: "#231a00", fontFamily: "var(--font-display)" }}>A2</span>
            <p className="text-lg font-extrabold leading-tight text-white" style={{ fontFamily: "var(--font-display)" }}>{SCHOOL.name}</p>
          </div>
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-emerald-50/85">{SCHOOL.tagline}. Classes Nursery to Class 5, with online admission, fees, attendance and notices for parents.</p>
        </div>
        <div>
          <p className="text-sm font-extrabold uppercase tracking-widest text-amber-300">Quick Links</p>
          <ul className="mt-3 space-y-2 text-sm text-emerald-50/90">
            {LINKS.map((l) => (
              <li key={l.href}><Link className="transition hover:text-amber-300" href={l.href}>{l.label}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-sm font-extrabold uppercase tracking-widest text-amber-300">Contact</p>
          <div className="mt-3 space-y-2 text-sm leading-relaxed text-emerald-50/90">
            <p>{SCHOOL.address}, {SCHOOL.state}</p>
            <p>Phone / WhatsApp<br /><a className="font-bold text-white hover:text-amber-300" href={"tel:+91" + SCHOOL.phone}>{SCHOOL.phone}</a></p>
            <p>Email<br /><a className="break-all font-semibold text-white hover:text-amber-300" href={"mailto:" + SCHOOL.email}>{SCHOOL.email}</a></p>
          </div>
        </div>
        <div>
          <p className="text-sm font-extrabold uppercase tracking-widest text-amber-300">School Office</p>
          <div className="mt-3 space-y-2 text-sm leading-relaxed text-emerald-50/90">
            <p>Principal<br /><span className="font-semibold text-white">{SCHOOL.principalName}</span></p>
            <p>Office Hours<br />Monday to Saturday<br />8:00 AM to 3:00 PM</p>
            <p>Session {SCHOOL.session}</p>
          </div>
        </div>
      </div>
      <div className="border-t border-white/15">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-1 px-4 py-4 text-center text-xs text-emerald-50/80 sm:flex-row sm:justify-between sm:px-6 sm:text-left">
          <span>© {SCHOOL.session} {SCHOOL.name}. All rights reserved.</span>
          <span className="text-[8px] leading-tight text-white/60">Designed &amp; Developed by Suman Kumar Paswan</span>
        </div>
      </div>
    </footer>
  );
}
