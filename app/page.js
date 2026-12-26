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
      <section className="relative overflow-hidden rounded-3xl px-5 py-8 text-white sm:px-10 sm:py-12" style={{ background: "linear-gradient(120deg,#0b2a4a 40%,#0e7a4f)" }}>
        <Image src="/images/happy-students.webp" alt="Happy students of A 2 PUBLIC SCHOOL with school bags, books and pencils" fill priority sizes="(max-width: 768px) 100vw, 1200px" className="object-cover object-[85%_center]" />
        <div className="absolute inset-0" style={{ background: "linear-gradient(90deg, rgba(11,42,74,0.96) 0%, rgba(11,42,74,0.88) 42%, rgba(14,122,79,0.35) 72%, rgba(14,122,79,0.08) 100%)" }} />
        <div className="relative max-w-2xl">
        <span className="inline-block rounded-full px-3 py-1 text-xs font-bold" style={{ background: "#d4a017", color: "#231a00" }}>
          Admissions Open {SCHOOL.session}
        </span>
        <h1 className="mt-4 text-[26px] font-extrabold leading-snug sm:text-5xl sm:leading-tight">{SCHOOL.name}</h1>
        <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-emerald-50 sm:text-base">{SCHOOL.tagline}. Admission, fees, attendance, results and notices - everything online for parents, for classes Nursery to Class 5.</p>
        <div className="mt-6 flex flex-col gap-3 min-[420px]:flex-row min-[420px]:flex-wrap">
          <Link href="/admission" className="btn-gold">Apply for Admission</Link>
          <Link href="/login" className="inline-flex min-h-11 items-center justify-center rounded-full border border-white/70 px-5 py-2.5 text-center font-semibold text-white">Login</Link>
        </div>
        <div className="mt-7 grid max-w-lg grid-cols-3 gap-2 text-center sm:mt-8 sm:gap-3">
          <div className="rounded-2xl bg-white/10 p-2.5 backdrop-blur-sm sm:p-3"><p className="text-xl sm:text-2xl font-extrabold">7</p><p className="mt-0.5 text-[11px] leading-tight sm:text-xs">Classes (Nursery-5)</p></div>
          <div className="rounded-2xl bg-white/10 p-2.5 backdrop-blur-sm sm:p-3"><p className="text-base sm:text-2xl font-extrabold sm:text-2xl">Nursery-5</p><p className="mt-0.5 text-[11px] leading-tight sm:text-xs">All Classes</p></div>
          <div className="rounded-2xl bg-white/10 p-2.5 backdrop-blur-sm sm:p-3"><p className="text-xl sm:text-2xl font-extrabold">100%</p><p className="mt-0.5 text-[11px] leading-tight sm:text-xs">Online Updates</p></div>
        </div>
        </div>
      </section>

      {/* Quick actions for parents */}
      <section className="mt-6 grid grid-cols-2 gap-3 sm:mt-8 sm:gap-4 lg:grid-cols-4">
        {[
          { href: "/admission", t: "Online Admission", d: "Apply in 2 minutes" },
          { href: "/fees", t: "Pay Fees", d: "UPI payment + receipt" },
          { href: "/notices", t: "Notice Board", d: "Latest school notices" },
          { href: "/login", t: "Login", d: "Result, fees, homework, attendance" },
        ].map((c) => (
          <Link key={c.href} href={c.href} className="card !p-4 hover:shadow-lg sm:!p-5">
            <p className="font-bold text-emerald-900">{c.t}</p>
            <p className="mt-1 text-sm text-slate-500">{c.d}</p>
          </Link>
        ))}
      </section>

      {/* Learning at school */}
      <section className="card mt-6 overflow-hidden !p-0 sm:mt-8">
        <div className="grid md:grid-cols-2">
          <div className="relative aspect-[4/3] md:aspect-auto md:min-h-64">
            <Image src="/images/learning-items.webp" alt="School books, pencils, crayons, school bag and alphabet blocks for young learners" fill loading="lazy" sizes="(max-width: 768px) 100vw, 600px" className="object-cover object-center" />
          </div>
          <div className="p-5 sm:p-8">
            <span className="inline-block rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">Learning with Joy</span>
            <h2 className="mt-3 text-xl font-extrabold leading-snug text-emerald-900 sm:text-2xl">Books, Pencils and Bright Beginnings</h2>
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
      <section className="mt-8">
        <h2 className="text-xl font-extrabold text-emerald-900">School Life</h2>
        <p className="mt-1 text-sm text-slate-500">Learning, reading and creativity - every day at {SCHOOL.name}.</p>
        <div className="mt-4 grid gap-5 sm:grid-cols-3 sm:gap-4">
          {[
            { src: "/images/classroom-teacher.webp", pos: "object-[20%_30%]", t: "Classroom Learning", d: "Caring teachers guide every child step by step.", alt: "Teacher teaching young students in a bright classroom" },
            { src: "/images/library-reading.webp", pos: "object-[center_65%]", t: "Library Reading", d: "Story books build a love for reading from an early age.", alt: "Children reading story books in the school library" },
            { src: "/images/art-craft.webp", pos: "object-[center_60%]", t: "Art and Craft", d: "Drawing, colouring and craft make learning joyful.", alt: "Children enjoying art and craft activity with colours" },
          ].map((c) => (
            <div key={c.t} className="card overflow-hidden !p-0">
              <div className="relative aspect-[4/3]">
                <Image src={c.src} alt={c.alt} fill loading="lazy" sizes="(max-width: 640px) 100vw, 400px" className={"object-cover " + c.pos} />
              </div>
              <div className="p-4">
                <p className="font-bold text-emerald-900">{c.t}</p>
                <p className="mt-1 text-sm text-slate-500">{c.d}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="mt-6 grid gap-5 sm:mt-8 sm:gap-6 md:grid-cols-2">
        {/* Principal message */}
        <section className="card">
          <h2 className="text-xl font-extrabold text-emerald-900">Principal&apos;s Message</h2>
          <p className="mt-3 text-slate-600">{SCHOOL.principalMessage}</p>
          <p className="mt-4 font-bold">{SCHOOL.principalName}</p>
          <p className="text-sm text-slate-500">Principal, {SCHOOL.name}</p>
        </section>

        {/* Latest notices */}
        <section className="card">
          <h2 className="text-xl font-extrabold text-emerald-900">Latest Notices</h2>
          <ul className="mt-3 space-y-3">
            {notices.length === 0 && <li className="text-sm text-slate-500">No notices yet.</li>}
            {notices.map((n) => (
              <li key={n.id} className="border-b border-slate-100 pb-2">
                <p className="font-semibold">{n.title}</p>
                <p className="text-sm text-slate-500">{n.date} - {n.body}</p>
              </li>
            ))}
          </ul>
          <Link href="/notices" className="btn-green mt-4">All Notices</Link>
        </section>
      </div>

      {/* Classes and fees summary */}
      <section className="card mt-6 sm:mt-8">
        <h2 className="text-xl font-extrabold text-emerald-900">Classes &amp; Annual Fees</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead>
              <tr className="border-b"><th className="py-2">Class</th><th>Admission</th><th>Term 1</th><th>Term 2</th><th>Term 3</th><th>Total / Year</th></tr>
            </thead>
            <tbody>
              {FEE_STRUCTURE.map((f) => (
                <tr key={f.className} className="border-b border-slate-100">
                  <td className="py-2 font-semibold">{f.className}</td>
                  <td>₹{f.admissionFee}</td><td>₹{f.term1}</td><td>₹{f.term2}</td><td>₹{f.term3}</td>
                  <td className="font-bold">₹{f.admissionFee + f.term1 + f.term2 + f.term3}</td>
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
