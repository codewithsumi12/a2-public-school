"use client";
import { useState } from "react";
import Link from "next/link";
import { CLASSES, SCHOOL } from "../../lib/data";
import { load, save, logMessage, nextApplicationNo } from "../../lib/store";

export default function AdmissionPage() {
  const [form, setForm] = useState({ studentName: "", className: "Nursery", dob: "", parentName: "", mobile: "", address: "", docName: "" });
  const [done, setDone] = useState(null);

  function set(k, v) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  function submit(e) {
    e.preventDefault();
    if (!/^\d{10}$/.test(form.mobile)) {
      alert("Please enter a correct 10 digit mobile number.");
      return;
    }
    const appNo = nextApplicationNo();
    const admissions = load("admissions");
    admissions.unshift({
      id: Date.now(),
      appNo,
      ...form,
      status: "Pending",
      date: new Date().toISOString().slice(0, 10),
    });
    save("admissions", admissions);
    // WhatsApp confirmation is recorded in the Messages outbox. A real
    // WhatsApp API is not connected yet, so no message goes to the phone.
    logMessage(form.parentName, form.mobile, "Admission Confirmation",
      `Namaste ${form.parentName}, ${SCHOOL.name} me ${form.studentName} ke admission ke liye dhanyavaad. Aapka Application Number hai: ${appNo}. School office jald sampark karega.`);
    setDone(appNo);
  }

  if (done) {
    return (
      <div className="card mx-auto max-w-xl text-center">
        <h1 className="text-2xl font-extrabold text-emerald-800">Application Submitted</h1>
        <p className="mt-3 text-slate-600">Your Application Number is:</p>
        <p className="mt-2 text-3xl font-extrabold tracking-wide text-emerald-900">{done}</p>
        <p className="mt-3 text-sm text-slate-500">
          A confirmation has been noted for WhatsApp to the parent mobile number. Please keep this number safe.
          The school office will contact you for document verification.
        </p>
        <Link href="/" className="btn-green mt-6">Back to Home</Link>
      </div>
    );
  }

  return (
    <div className="card mx-auto max-w-2xl">
      <h1 className="text-2xl font-extrabold text-emerald-900">Online Admission Form</h1>
      <p className="mt-1 text-sm text-slate-500">Session {SCHOOL.session} - Nursery to Class 5. On submit you get a unique Application Number instantly.</p>
      <form onSubmit={submit} className="mt-5 grid gap-4 sm:grid-cols-2">
        <div><label className="label">Student Name *</label><input className="input" required value={form.studentName} onChange={(e) => set("studentName", e.target.value)} /></div>
        <div><label className="label">Class *</label>
          <select className="input" value={form.className} onChange={(e) => set("className", e.target.value)}>
            {CLASSES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div><label className="label">Date of Birth *</label><input type="date" className="input" required value={form.dob} onChange={(e) => set("dob", e.target.value)} /></div>
        <div><label className="label">Parent / Guardian Name *</label><input className="input" required value={form.parentName} onChange={(e) => set("parentName", e.target.value)} /></div>
        <div><label className="label">Parent Mobile (WhatsApp) *</label><input className="input" required maxLength={10} value={form.mobile} onChange={(e) => set("mobile", e.target.value.replace(/\D/g, ""))} placeholder="10 digit mobile number" /></div>
        <div><label className="label">Document (Birth Certificate / Aadhaar) - file name</label><input className="input" type="file" onChange={(e) => set("docName", e.target.files[0]?.name || "")} /></div>
        <div className="sm:col-span-2"><label className="label">Full Address *</label><textarea className="input" required rows={2} value={form.address} onChange={(e) => set("address", e.target.value)} /></div>
        <button className="btn-gold sm:col-span-2" type="submit">Submit Application</button>
      </form>
    </div>
  );
}
