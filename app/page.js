"use client";
import Link from "next/link";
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
      <section className="relative overflow-hidden rounded-3xl px-6 py-12 text-white sm:px-10" style={{ background: "linear-gradient(120deg,#0b2a4a 40%,#0e7a4f)" }}>
        <span className="inline-block rounded-full px-3 py-1 text-xs font-bold" style={{ background: "#d4a017", color: "#231a00" }}>
          Admissions Open {SCHOOL.session}
        </span>
        <h1 className="mt-4 text-3xl font-extrabold leading-tight sm:text-5xl">{SCHOOL.name}</h1>
        <p className="mt-3 max-w-xl text-emerald-50">{SCHOOL.tagline}. Admission, fees, attendance, results and notices - everything online for parents, for classes Nursery to Class 5.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/admission" className="btn-gold">Apply for Admission</Link>
          <Link href="/results" className="rounded-full border border-white/70 px-5 py-2.5 font-semibold text-white">Download Report Card</Link>
        </div>
        <div className="mt-8 grid max-w-lg grid-cols-3 gap-3 text-center">
          <div className="rounded-2xl bg-white/10 p-3"><p className="text-2xl font-extrabold">7</p><p className="text-xs">Classes (Nursery-5)</p></div>
          <div className="rounded-2xl bg-white/10 p-3"><p className="text-2xl font-extrabold">Nursery-5</p><p className="text-xs">All Classes</p></div>
          <div className="rounded-2xl bg-white/10 p-3"><p className="text-2xl font-extrabold">100%</p><p className="text-xs">Online Updates</p></div>
        </div>
      </section>

      {/* Quick actions for parents */}
      <section className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { href: "/admission", t: "Online Admission", d: "Apply in 2 minutes" },
          { href: "/fees", t: "Pay Fees", d: "UPI payment + receipt" },
          { href: "/notices", t: "Notice Board", d: "Latest school notices" },
          { href: "/login", t: "Parent Login", d: "Fees, homework, attendance" },
        ].map((c) => (
          <Link key={c.href} href={c.href} className="card hover:shadow-lg">
            <p className="font-bold text-emerald-900">{c.t}</p>
            <p className="mt-1 text-sm text-slate-500">{c.d}</p>
          </Link>
        ))}
      </section>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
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
      <section className="card mt-8">
        <h2 className="text-xl font-extrabold text-emerald-900">Classes &amp; Annual Fees</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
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
