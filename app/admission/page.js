"use client";
import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { CLASSES, SCHOOL } from "../../lib/data";


export default function AdmissionPage() {
  const [form, setForm] = useState({ studentName: "", className: "Nursery", dob: "", parentName: "", mobile: "", parentEmail: "", address: "", docName: "" });
  const [error, setError] = useState("");
  const [done, setDone] = useState(null);

  function set(k, v) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function submit(e) {
    e.preventDefault();
    setError("");
    if (!/^\d{10}$/.test(form.mobile)) {
      alert("Please enter a correct 10 digit mobile number.");
      return;
    }
    const appNo = "A2PS/" + new Date().getFullYear() + "/" + String(Date.now()).slice(-6);
    const res = await fetch("/api/data/admissions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: Date.now(), appNo, ...form,
        status: "Pending",
        date: new Date().toISOString().slice(0, 10),
      }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error || "Could not submit. Please try again or contact the school office.");
      return;
    }
    setDone(appNo);
  }

  if (done) {
    return (
      <div className="card reveal mx-auto max-w-xl text-center sm:!p-9">
        <h1 className="text-2xl font-extrabold text-emerald-800">Application Submitted</h1>
        <p className="mt-3 text-slate-600">Your Application Number is:</p>
        <p className="mt-2 break-all text-2xl font-extrabold tracking-wide sm:text-3xl text-emerald-900">{done}</p>
        <p className="mt-3 text-sm text-slate-500">
          A confirmation email has been sent to the parent email address. Please keep this number safe.
          The school office will contact you for document verification.
        </p>
        <Link href="/" className="btn-green mt-6">Back to Home</Link>
      </div>
    );
  }

  return (
    <div className="card reveal mx-auto max-w-2xl sm:!p-8">
      <div className="relative mb-6 h-36 overflow-hidden rounded-3xl shadow-lg shadow-emerald-950/10 ring-1 ring-black/5 sm:h-52">
        <Image src="/images/playground-sports.webp" alt="Children playing sports in the school playground" fill loading="lazy" sizes="(max-width: 768px) 100vw, 700px" className="object-cover object-[center_60%]" />
        <div className="absolute inset-0" style={{ background: "linear-gradient(90deg, rgba(11,42,74,0.72), rgba(14,122,79,0.15))" }} />
        <p className="absolute bottom-4 left-5 right-5 text-lg font-extrabold text-white drop-shadow sm:text-2xl">Admissions Open {SCHOOL.session}</p>
      </div>
      <span className="eyebrow">Admission</span>
      <h1 className="section-title">Online Admission Form</h1>
      <p className="section-sub">Session {SCHOOL.session} - Nursery to Class 5. On submit you get a unique Application Number instantly.</p>
      <form onSubmit={submit} className="mt-6 grid gap-4 sm:grid-cols-2 sm:gap-5">
        <div><label className="label">Student Name *</label><input className="input" required value={form.studentName} onChange={(e) => set("studentName", e.target.value)} /></div>
        <div><label className="label">Class *</label>
          <select className="input" value={form.className} onChange={(e) => set("className", e.target.value)}>
            {CLASSES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div><label className="label">Date of Birth *</label><input type="date" className="input" required value={form.dob} onChange={(e) => set("dob", e.target.value)} /></div>
        <div><label className="label">Parent / Guardian Name *</label><input className="input" required value={form.parentName} onChange={(e) => set("parentName", e.target.value)} /></div>
        <div><label className="label">Parent Mobile (WhatsApp) *</label><input className="input" required maxLength={10} value={form.mobile} onChange={(e) => set("mobile", e.target.value.replace(/\D/g, ""))} placeholder="10 digit mobile number" /></div>
        <div><label className="label">Parent Email</label><input className="input" type="email" value={form.parentEmail} onChange={(e) => set("parentEmail", e.target.value)} placeholder="For admission and fee updates" /></div>
        <div><label className="label">Document (Birth Certificate / Aadhaar) - file name</label><input className="input" type="file" onChange={(e) => set("docName", e.target.files[0]?.name || "")} /></div>
        <div className="sm:col-span-2"><label className="label">Full Address *</label><textarea className="input" required rows={2} value={form.address} onChange={(e) => set("address", e.target.value)} /></div>
        {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700 ring-1 ring-red-100 sm:col-span-2">{error}</p>}
        <button className="btn-gold w-full sm:col-span-2" type="submit">Submit Application</button>
      </form>
    </div>
  );
}
