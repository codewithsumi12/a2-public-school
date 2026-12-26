"use client";
import { useState } from "react";
import { CLASSES, SUBJECTS } from "../../lib/data";
import { fetchCollection } from "../../lib/store";

export default function ResultsPage() {
  const [className, setClassName] = useState("Class 1");
  const [roll, setRoll] = useState("");
  const [card, setCard] = useState(null);
  const [msg, setMsg] = useState("");

  async function search(e) {
    e.preventDefault();
    let students = [];
    let allMarks = [];
    try {
      students = await fetchCollection("students");
      allMarks = await fetchCollection("marks");
    } catch (err) {
      setCard(null);
      setMsg(err.message + " Report cards are also available after parent login.");
      return;
    }
    const st = students.find((s) => s.className === className && String(s.rollNo) === String(roll).trim());
    if (!st) {
      setCard(null);
      setMsg("No student found for this class and roll number.");
      return;
    }
    const marks = allMarks.filter((m) => m.studentId === st.id);
    if (marks.length === 0) {
      setCard(null);
      setMsg("Marks for this student are not uploaded yet. Please check later.");
      return;
    }
    setMsg("");
    setCard({ student: st, marks });
  }

  const total = card ? card.marks.reduce((a, m) => a + Number(m.marks || 0), 0) : 0;
  const maxTotal = card ? card.marks.length * 100 : 0;
  const pct = maxTotal ? ((total / maxTotal) * 100).toFixed(1) : 0;

  return (
    <div className="mx-auto max-w-2xl">
      <div className="card no-print">
        <h1 className="text-2xl font-extrabold text-emerald-900">Report Card by Roll Number</h1>
        <p className="mt-1 text-sm text-slate-500">Enter class and roll number to see and download the report card - no need to visit the school.</p>
        <form onSubmit={search} className="mt-4 flex flex-wrap gap-3">
          <select className="input max-w-[180px]" value={className} onChange={(e) => setClassName(e.target.value)}>
            {CLASSES.map((c) => <option key={c}>{c}</option>)}
          </select>
          <input className="input max-w-[160px]" placeholder="Roll Number" value={roll} onChange={(e) => setRoll(e.target.value)} required />
          <button className="btn-green" type="submit">Search</button>
        </form>
        {msg && <p className="mt-3 text-sm font-medium text-red-600">{msg}</p>}
      </div>

      {card && (
        <div className="card mt-6" id="report-card">
          <div className="border-b pb-3 text-center">
            <p className="text-xl font-extrabold text-emerald-900">A 2 PUBLIC SCHOOL</p>
            <p className="text-sm text-slate-500">Raja Bazaar, Bailey Road, Patna-800014 - Report Card</p>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
            <p><strong>Name:</strong> {card.student.name}</p>
            <p><strong>Class:</strong> {card.student.className} - {card.student.section}</p>
            <p><strong>Roll No:</strong> {card.student.rollNo}</p>
            <p><strong>Father:</strong> {card.student.fatherName}</p>
          </div>
          <table className="mt-4 w-full text-left text-sm">
            <thead><tr className="border-b"><th className="py-2">Subject</th><th>Marks</th><th>Out of</th></tr></thead>
            <tbody>
              {SUBJECTS.map((sub) => {
                const m = card.marks.find((x) => x.subject === sub);
                return (
                  <tr key={sub} className="border-b border-slate-100">
                    <td className="py-2">{sub}</td><td>{m ? m.marks : "-"}</td><td>100</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p className="mt-4 font-bold">Total: {total} / {maxTotal} - Percentage: {pct}% - Result: {pct >= 33 ? "Pass" : "Needs Improvement"}</p>
          <button className="btn-gold no-print mt-5" onClick={() => window.print()}>Download / Print Report Card (PDF)</button>
        </div>
      )}
    </div>
  );
}
