import Link from "next/link";
import { SCHOOL } from "../lib/data";

export default function Footer() {
  return (
    <footer className="no-print mt-12 text-white" style={{ background: "linear-gradient(90deg,#0b2a4a,#0e7a4f)" }}>
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 sm:grid-cols-3 sm:gap-8 sm:py-10">
        <div>
          <p className="text-lg font-extrabold">{SCHOOL.name}</p>
          <p className="mt-2 text-sm text-emerald-100">{SCHOOL.tagline}. Classes: Nursery to Class 5.</p>
        </div>
        <div>
          <p className="font-bold">Quick Links</p>
          <ul className="mt-2 space-y-1 text-sm text-emerald-100">
            <li><Link href="/admission">Online Admission</Link></li>
            <li><Link href="/fees">Fee Structure</Link></li>
            <li><Link href="/notices">Notice Board</Link></li>
            <li><Link href="/login">Login</Link></li>
          </ul>
        </div>
        <div>
          <p className="font-bold">Contact</p>
          <p className="mt-2 text-sm text-emerald-100">
            {SCHOOL.address}<br />
            Phone / WhatsApp: {SCHOOL.phone}<br />
            Email: <span className="break-all">{SCHOOL.email}</span>
          </p>
        </div>
      </div>
      <div className="border-t border-white/20 py-3 text-center text-xs text-emerald-100">
        © {SCHOOL.session} {SCHOOL.name}. All rights reserved.
        <span className="mt-1 block text-[8px] leading-tight text-white/60">Designed &amp; Developed by Suman Kumar Paswan</span>
      </div>
    </footer>
  );
}
