"use client";
import Link from "next/link";
import { FEE_STRUCTURE, SCHOOL } from "../../lib/data";

export default function FeesPage() {
  return (
    <div>
      <div className="card">
        <h1 className="text-2xl font-extrabold text-emerald-900">Fee Structure {SCHOOL.session}</h1>
        <p className="mt-1 text-slate-500">Pay online by UPI after login. After payment, enter the UTR number - the school verifies it and your PDF receipt is generated.</p>
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b"><th className="py-2">Class</th><th>Admission Fee</th><th>Term 1 (Due)</th><th>Term 2 (Due)</th><th>Term 3 (Due)</th><th>Total / Year</th></tr>
            </thead>
            <tbody>
              {FEE_STRUCTURE.map((f) => (
                <tr key={f.className} className="border-b border-slate-100">
                  <td className="py-2 font-semibold">{f.className}</td>
                  <td>₹{f.admissionFee}</td>
                  <td>₹{f.term1} <span className="text-slate-400">({f.dueTerm1})</span></td>
                  <td>₹{f.term2} <span className="text-slate-400">({f.dueTerm2})</span></td>
                  <td>₹{f.term3} <span className="text-slate-400">({f.dueTerm3})</span></td>
                  <td className="font-bold">₹{f.admissionFee + f.term1 + f.term2 + f.term3}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <ul className="mt-4 list-disc space-y-1 pl-5 text-sm text-slate-600">
          <li>Late fee: ₹50 per week after the due date, maximum ₹1,500 per term - calculated automatically after login.</li>
          <li>Direct UPI payment to the school UPI ID has 0% charge. The UPI ID is shown after login, once the office sets it.</li>
          <li>Fee reminders are sent before the due date through the school message system.</li>
        </ul>
        <Link href="/login" className="btn-gold mt-5 w-full sm:w-auto">Login to Pay Fees</Link>
      </div>
    </div>
  );
}
