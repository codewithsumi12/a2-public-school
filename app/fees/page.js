"use client";
import Link from "next/link";
import { FEE_STRUCTURE, SCHOOL } from "../../lib/data";

export default function FeesPage() {
  return (
    <div>
      <div className="card reveal sm:!p-8">
        <span className="eyebrow">Fees</span>
        <h1 className="section-title">Fee Structure {SCHOOL.session}</h1>
        <p className="section-sub max-w-2xl">Pay online by UPI after login. After payment, enter the UTR number - the school verifies it and your PDF receipt is generated.</p>
        <div className="mt-6 overflow-x-auto rounded-xl ring-1 ring-slate-200/70">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr><th>Class</th><th>Admission Fee</th><th>Term 1 (Due)</th><th>Term 2 (Due)</th><th>Term 3 (Due)</th><th>Total / Year</th></tr>
            </thead>
            <tbody>
              {FEE_STRUCTURE.map((f) => (
                <tr key={f.className}>
                  <td className="font-bold text-emerald-950">{f.className}</td>
                  <td>₹{f.admissionFee}</td>
                  <td>₹{f.term1} <span className="text-slate-400">({f.dueTerm1})</span></td>
                  <td>₹{f.term2} <span className="text-slate-400">({f.dueTerm2})</span></td>
                  <td>₹{f.term3} <span className="text-slate-400">({f.dueTerm3})</span></td>
                  <td className="font-extrabold text-emerald-800">₹{f.admissionFee + f.term1 + f.term2 + f.term3}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <ul className="mt-5 list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-600 marker:text-emerald-600">
          <li>Late fee: ₹50 per week after the due date, maximum ₹1,500 per term - calculated automatically after login.</li>
          <li>Direct UPI payment to the school UPI ID has 0% charge. The UPI ID is shown after login, once the office sets it.</li>
          <li>Fee reminders are sent before the due date through the school message system.</li>
        </ul>
        <Link href="/login" className="btn-gold mt-5 w-full sm:w-auto">Login to Pay Fees</Link>
      </div>
    </div>
  );
}
