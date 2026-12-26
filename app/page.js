"use client";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { SCHOOL, CLASSES, FEE_STRUCTURE } from "../lib/data";
import { fetchCollection } from "../lib/store";

export default function HomePage() {
  const [notices, setNotices] = useState([]);
  useEffect(() => {
    fetchCollection("notices").then((n) => setNotices(n.slice(0, 3))).catch(() => setNotices([]));
  }, []);

  return (
    <div>
      {/* Hero */}
      <section className="reveal relative overflow-hidden rounded-[1.8rem] px-5 py-9 text-white shadow-2xl shadow-emerald-950/25 ring-1 ring-black/5 sm:px-11 sm:py-14" style={{ background: "linear-gradient(120deg,#0b2a4a 40%,#0e7a4f)" }}>
        <Image src="/images/happy-students.webp" alt="Happy students of A 2 PUBLIC SCHOOL with school bags, books and pencils" fill priority sizes="(max-width: 768px) 100vw, 1200px" className="object-cover object-[85%_center]" />
        <div className="absolute inset-0" style={{ background: "linear-gradient(90deg, rgba(11,42,74,0.96) 0%, rgba(11,42,74,0.88) 42%, rgba(14,122,79,0.35) 72%, rgba(14,122,79,0.08) 100%)" }} />
        <div className="relative max-w-2xl">
        <span className="inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-extrabold tracking-wide shadow-lg shadow-black/20" style={{ background: "linear-gradient(135deg,#e9b949,#d4a017)", color: "#231a00" }}>
          <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-800" /> Admissions Open {SCHOOL.session}
        </span>
        <h1 className="mt-5 text-[30px] font-extrabold leading-[1.12] sm:text-[54px]" style={{ color: "#ffffff", textShadow: "0 2px 14px rgba(0,0,0,0.35)" }}>{SCHOOL.name}</h1>
        <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-emerald-50/95 sm:text-[17px]">{SCHOOL.tagline}. Admission, fees, attendance, results and notices - everything online for parents, for classes Nursery to Class 5.</p>
        <div className="mt-7 flex flex-col gap-3 min-[420px]:flex-row min-[420px]:flex-wrap">
          <Link href="/admission" className="btn-gold">Apply for Admission</Link>
          <Link href="/login" className="btn-outline">Login</Link>
        </div>
        <div className="mt-8 grid max-w-lg grid-cols-3 gap-2.5 text-center sm:mt-9 sm:gap-3.5">
          <div className="rounded-2xl border border-white/25 bg-white/10 p-3 shadow-lg shadow-black/10 backdrop-blur-md sm:p-4"><p className="text-xl sm:text-2xl font-extrabold">7</p><p className="mt-0.5 text-[11px] leading-tight sm:text-xs">Classes (Nursery-5)</p></div>
          <div className="rounded-2xl border border-white/25 bg-white/10 p-3 shadow-lg shadow-black/10 backdrop-blur-md sm:p-4"><p className="text-base sm:text-2xl font-extrabold sm:text-2xl">Nursery-5</p><p className="mt-0.5 text-[11px] leading-tight sm:text-xs">All Classes</p></div>
          <div className="rounded-2xl border border-white/25 bg-white/10 p-3 shadow-lg shadow-black/10 backdrop-blur-md sm:p-4"><p className="text-xl sm:text-2xl font-extrabold">100%</p><p className="mt-0.5 text-[11px] leading-tight sm:text-xs">Online Updates</p></div>
        </div>
        </div>
      </section>

      {/* Quick actions for parents */}
      <section className="reveal reveal-1 mt-6 grid grid-cols-2 gap-3 sm:mt-9 sm:gap-4 lg:grid-cols-4">
        {[
          { href: "/admission", t: "Online Admission", d: "Apply in 2 minutes", icon: <path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" /> },
          { href: "/fees", t: "Pay Fees", d: "UPI payment + receipt", icon: <><rect x="2" y="5" width="20" height="14" rx="2" /><path d="M2 10h20" /></> },
          { href: "/notices", t: "Notice Board", d: "Latest school notices", icon: <><path d="M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8" /><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0" /></> },
          { href: "/login", t: "Login", d: "Result, fees, homework, attendance", icon: <><rect x="3" y="11" width="18" height="10" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></> },
        ].map((c) => (
          <Link key={c.href} href={c.href} className="card card-hover group !p-4 sm:!p-5">
            <span className="icon-circle transition group-hover:scale-110">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{c.icon}</svg>
            </span>
            <p className="mt-3 font-extrabold text-emerald-950">{c.t}</p>
            <p className="mt-1 text-sm leading-snug text-slate-500">{c.d}</p>
            <p className="mt-2.5 text-sm font-bold text-emerald-700">Open <span aria-hidden="true">→</span></p>
          </Link>
        ))}
      </section>

      {/* Learning at school */}
      <section className="card reveal reveal-2 mt-6 overflow-hidden !p-0 sm:mt-9">
        <div className="grid md:grid-cols-2">
          <div className="relative aspect-[4/3] md:aspect-auto md:min-h-64">
            <Image src="/images/learning-items.webp" alt="School books, pencils, crayons, school bag and alphabet blocks for young learners" fill loading="lazy" sizes="(max-width: 768px) 100vw, 600px" className="object-cover object-center" />
          </div>
          <div className="p-5 sm:p-9">
            <span className="eyebrow">Learning with Joy</span>
            <h2 className="section-title">Books, Pencils and Bright Beginnings</h2>
            <p className="mt-3 leading-relaxed text-slate-600">From Nursery to Class 5, children learn through reading, writing, drawing and activity-based lessons. Colourful books, pencils and classroom activities make every school day interesting and help build strong basics in English, Hindi and Mathematics.</p>
            <ul className="mt-4 space-y-2 text-slate-600">
              <li><strong className="text-emerald-900">Reading and Writing:</strong> daily practice with good handwriting habits.</li>
              <li><strong className="text-emerald-900">Activity Learning:</strong> drawing, colouring, rhymes and classroom activities.</li>
              <li><strong className="text-emerald-900">Personal Attention:</strong> every child is guided step by step by caring teachers.</li>
            </ul>
            <Link href="/admission" className="btn-green mt-5">Admission Open - Apply Now</Link>
          </div>
        </div>
      </section>

      {/* School life */}
      <section className="reveal mt-10 sm:mt-12">
        <span className="eyebrow">Our Campus</span>
        <h2 className="section-title">School Life</h2>
        <p className="section-sub">Learning, reading and creativity - every day at {SCHOOL.name}.</p>
        <div className="mt-4 grid gap-5 sm:grid-cols-3 sm:gap-4">
          {[
            { src: "/images/classroom-teacher.webp", pos: "object-[20%_30%]", t: "Classroom Learning", d: "Caring teachers guide every child step by step.", alt: "Teacher teaching young students in a bright classroom" },
            { src: "/images/library-reading.webp", pos: "object-[center_65%]", t: "Library Reading", d: "Story books build a love for reading from an early age.", alt: "Children reading story books in the school library" },
            { src: "/images/art-craft.webp", pos: "object-[center_60%]", t: "Art and Craft", d: "Drawing, colouring and craft make learning joyful.", alt: "Children enjoying art and craft activity with colours" },
          ].map((c) => (
            <div key={c.t} className="card card-hover group overflow-hidden !p-0">
              <div className="relative aspect-[4/3]">
                <Image src={c.src} alt={c.alt} fill loading="lazy" sizes="(max-width: 640px) 100vw, 400px" className={"object-cover transition duration-500 group-hover:scale-105 " + c.pos} />
              </div>
              <div className="p-4 sm:p-5">
                <p className="font-bold text-emerald-900">{c.t}</p>
                <p className="mt-1 text-sm text-slate-500">{c.d}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="reveal mt-6 grid gap-5 sm:mt-9 sm:gap-6 md:grid-cols-2">
        {/* Principal message */}
        <section className="card relative overflow-hidden">
          <span aria-hidden="true" className="pointer-events-none absolute -right-1 -top-6 select-none text-[110px] font-extrabold leading-none text-emerald-700/10" style={{ fontFamily: "Georgia, serif" }}>”</span>
          <span className="eyebrow">From the Principal</span>
          <h2 className="section-title !text-[22px]">Principal&apos;s Message</h2>
          <p className="relative mt-3 leading-relaxed text-slate-600">{SCHOOL.principalMessage}</p>
          <p className="mt-4 font-bold">{SCHOOL.principalName}</p>
          <p className="text-sm text-slate-500">Principal, {SCHOOL.name}</p>
        </section>

        {/* Latest notices */}
        <section className="card">
          <span className="eyebrow">Stay Updated</span>
          <h2 className="section-title !text-[22px]">Latest Notices</h2>
          <ul className="mt-4 space-y-2.5">
            {notices.length === 0 && <li className="text-sm text-slate-500">No notices yet.</li>}
            {notices.map((n) => (
              <li key={n.id} className="rounded-xl bg-slate-50 px-3.5 py-3 ring-1 ring-slate-100">
                <p className="font-semibold">{n.title}</p>
                <p className="text-sm text-slate-500">{n.date} - {n.body}</p>
              </li>
            ))}
          </ul>
          <Link href="/notices" className="btn-green mt-4">All Notices</Link>
        </section>
      </div>

      {/* Classes and fees summary */}
      <section className="card reveal mt-6 sm:mt-9">
        <span className="eyebrow">Session {SCHOOL.session}</span>
        <h2 className="section-title !text-[22px]">Classes &amp; Annual Fees</h2>
        <div className="mt-5 overflow-x-auto rounded-xl ring-1 ring-slate-200/70">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead>
              <tr><th>Class</th><th>Admission</th><th>Term 1</th><th>Term 2</th><th>Term 3</th><th>Total / Year</th></tr>
            </thead>
            <tbody>
              {FEE_STRUCTURE.map((f) => (
                <tr key={f.className}>
                  <td className="font-bold text-emerald-950">{f.className}</td>
                  <td>₹{f.admissionFee}</td><td>₹{f.term1}</td><td>₹{f.term2}</td><td>₹{f.term3}</td>
                  <td className="font-extrabold text-emerald-800">₹{f.admissionFee + f.term1 + f.term2 + f.term3}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-sm text-slate-500">Classes offered: {CLASSES.join(", ")}. Full details on the <Link className="font-semibold text-emerald-700" href="/fees">Fees page</Link>.</p>
      </section>
    </div>
  );
}
