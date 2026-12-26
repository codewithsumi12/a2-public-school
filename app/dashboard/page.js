"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { CLASSES, SUBJECTS, TIMETABLE, EXAMS, SCHOOL, feeForClass, annualTotal, lateFeeFor } from "../../lib/data";
import { useStore, logMessage, sendEmailEvent, fetchCollection } from "../../lib/store";
import { downloadFeeReceiptPdf } from "../../lib/receiptPdf";

function parseCSV(text) {
  const lines = text.trim().split(/\r?\n/);
  if (lines.length < 2) return [];
  const head = lines[0].split(",").map((h) => h.trim().toLowerCase());
  return lines.slice(1).filter(Boolean).map((line) => {
    const cells = line.split(",").map((c) => c.trim());
    const row = {};
    head.forEach((h, i) => (row[h] = cells[i] || ""));
    return row;
  });
}

function downloadCSV(name, rows) {
  const csv = rows.map((r) => r.map((c) => `"${String(c ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  a.download = name;
  a.click();
}

export default function Dashboard() {
  const [session, setSession] = useState(null);
  const [tab, setTab] = useState("overview");
  const [students, setStudents, sReady] = useStore("students", []);
  const [teachers, setTeachers] = useStore("teachers", []);
  const [admissions, setAdmissions] = useStore("admissions", []);
  const [payments, setPayments] = useStore("payments", []);
  const [attendance, setAttendance] = useStore("attendance", {});
  const [marks, setMarks] = useStore("marks", []);
  const [notices, setNotices] = useStore("notices", []);
  const [messages, setMessages] = useStore("messages", []);
  const [homework, setHomework] = useStore("homework", []);
  const [issues, setIssues] = useStore("issues", []);
  const [books, setBooks] = useStore("books", []);
  const [busRoutes, setBusRoutes] = useStore("busRoutes", []);
  const [salary, setSalary] = useStore("salary", []);

  useEffect(() => {
    try {
      setSession(JSON.parse(localStorage.getItem("a2ps_session") || "null"));
    } catch (e) {}
  }, []);

  function refreshMessages() {
    setTimeout(() => fetchCollection("messages").then(setMessages).catch(() => {}), 800);
  }
  function addMessage(to, phone, type, text) {
    logMessage(to, phone, type, text, messages, setMessages);
  }

  if (!sReady) return <p className="card">Loading...</p>;
  if (!session) {
    return (
      <div className="card mx-auto max-w-md text-center">
        <h1 className="text-xl font-extrabold">Please login first</h1>
        <Link href="/login" className="btn-gold mt-4">Go to Login</Link>
      </div>
    );
  }

  const isAdmin = session.role === "admin";
  const isTeacher = session.role === "teacher";
  const isParent = session.role === "parent";
  const myChildren = isParent ? students.filter((s) => session.studentIds?.includes(s.id)) : [];

  const TABS = isAdmin
    ? ["overview", "admissions", "students", "teachers", "attendance", "fees", "results", "notices", "homework", "transport", "exams", "library", "staff", "messages", "my password"]
    : isTeacher
    ? ["attendance", "homework", "results", "notices", "timetable", "my password"]
    : ["my children", "fees", "attendance", "homework", "notices", "transport", "leave"];

  return (
    <div>
      <div className="no-print reveal flex flex-wrap items-center justify-between gap-3 rounded-3xl px-5 py-5 text-white shadow-xl shadow-emerald-950/20 sm:px-7" style={{ background: "linear-gradient(110deg,#0b2a4a,#0e7a4f 130%)" }}>
        <div>
          <h1 className="text-xl font-extrabold capitalize text-white sm:text-[28px]">{session.role} Dashboard</h1>
          <p className="mt-0.5 text-sm text-emerald-50/90">Welcome, {session.name} · {SCHOOL.name}</p>
        </div>
        <button className="btn-outline !min-h-0 !px-5 !py-2.5 text-sm" onClick={async () => { await fetch("/api/login", { method: "DELETE" }); localStorage.removeItem("a2ps_session"); location.href = "/login"; }}>
          Logout
        </button>
      </div>

      <div className="no-print -mx-1 mt-4 flex gap-2 overflow-x-auto px-1 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {TABS.map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`whitespace-nowrap rounded-full px-4 py-2.5 text-[13px] font-bold capitalize transition sm:text-sm ${tab === t ? "bg-gradient-to-r from-emerald-700 to-emerald-950 text-white shadow-lg shadow-emerald-900/25" : "bg-white text-slate-600 ring-1 ring-slate-200 hover:ring-emerald-300 hover:text-emerald-800"}`}>
            {t}
          </button>
        ))}
      </div>

      <div className="mt-5">
        {tab === "overview" && isAdmin && (
          <Overview students={students} teachers={teachers} admissions={admissions} payments={payments} attendance={attendance} />
        )}
        {tab === "admissions" && isAdmin && (
          <Admissions admissions={admissions} setAdmissions={setAdmissions} students={students} setStudents={setStudents} refreshMessages={refreshMessages} />
        )}
        {tab === "students" && isAdmin && (
          <StudentsAdmin students={students} setStudents={setStudents} setPayments={setPayments} setAttendance={setAttendance} setMarks={setMarks} />
        )}
        {tab === "teachers" && isAdmin && <TeachersAdmin teachers={teachers} setTeachers={setTeachers} />}
        {tab === "staff" && isAdmin && <Staff teachers={teachers} salary={salary} setSalary={setSalary} />}
        {tab === "attendance" && (
          <Attendance isParent={isParent} myChildren={myChildren} students={students} attendance={attendance} setAttendance={setAttendance} refreshMessages={refreshMessages} />
        )}
        {tab === "fees" && (
          <Fees isAdmin={isAdmin} isParent={isParent} myChildren={myChildren} students={students} payments={payments} setPayments={setPayments} refreshMessages={refreshMessages} />
        )}
        {tab === "results" && (
          <Results isParent={isParent} myChildren={myChildren} students={students} marks={marks} setMarks={setMarks} />
        )}
        {tab === "notices" && (
          <Notices isAdmin={isAdmin} notices={notices} setNotices={setNotices} students={students} refreshMessages={refreshMessages} />
        )}
        {tab === "homework" && (
          <Homework canAdd={!isParent} homework={homework} setHomework={setHomework} students={students} refreshMessages={refreshMessages} />
        )}
        {tab === "timetable" && <TimetableView />}
        {tab === "my password" && isTeacher && <ChangeMyPassword endpoint="/api/teacher-accounts" />}
        {tab === "my password" && isAdmin && (
          <ChangeMyPassword
            endpoint="/api/admin-account"
            note="Admin password yahin se badal sakte hain. Naya password set hone ke baad login isi naye password se hoga, purana Vercel wala password nahi chalega. Agar kabhi Vercel me ADMIN_PASSWORD badal kar redeploy karein, to naya Vercel password chal jayega aur dashboard wala password hat jayega."
          />
        )}
        {tab === "transport" && <Transport students={isParent ? myChildren : students} showAll={!isParent} busRoutes={busRoutes} setBusRoutes={setBusRoutes} isAdmin={isAdmin} />}
        {tab === "exams" && isAdmin && <Exams students={students} />}
        {tab === "library" && isAdmin && <Library students={students} issues={issues} setIssues={setIssues} books={books} setBooks={setBooks} refreshMessages={refreshMessages} />}
        {tab === "messages" && isAdmin && <Messages messages={messages} />}
        {tab === "my children" && isParent && (
          <div className="grid gap-4 sm:grid-cols-2">
            {myChildren.map((s) => (
              <div key={s.id} className="card">
                <p className="text-lg font-extrabold">{s.name}</p>
                <p className="text-sm text-slate-500">{s.className} - Section {s.section} - Roll {s.rollNo}</p>
                <p className="text-sm text-slate-500">Father: {s.fatherName} | DOB: {s.dob}</p>
                <p className="text-sm text-slate-500">Address: {s.address}</p>
              </div>
            ))}
            {myChildren.length === 0 && <p className="card">No student is linked with this number yet.</p>}
          </div>
        )}
        {tab === "leave" && isParent && <Leave myChildren={myChildren} refreshMessages={refreshMessages} />}
      </div>
    </div>
  );
}

function Overview({ students, teachers, admissions, payments, attendance }) {
  const collected = payments.filter((p) => p.status === "Verified").reduce((a, p) => a + Number(p.amount || 0), 0);
  const pending = payments.filter((p) => p.status === "Pending").length;
  const today = new Date().toISOString().slice(0, 10);
  const todayAtt = attendance[today] || {};
  const marked = Object.keys(todayAtt).length;
  const present = Object.values(todayAtt).filter(Boolean).length;
  const byClass = CLASSES.map((c) => ({ c, n: students.filter((s) => s.className === c).length }));
  const max = Math.max(...byClass.map((x) => x.n), 1);
  const cards = [
    { t: "Total Students", v: students.length },
    { t: "Total Teachers", v: teachers.length },
    { t: "Pending Admissions", v: admissions.filter((a) => a.status === "Pending").length },
    { t: "Fees Collected", v: "₹" + collected },
    { t: "Payments to Verify", v: pending },
    { t: "Today Attendance", v: marked ? present + " / " + marked + " present" : "Not marked yet" },
  ];
  return (
    <div>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3">
        {cards.map((c) => (
          <div key={c.t} className="card card-hover relative overflow-hidden"><span className="absolute inset-x-0 top-0 h-1" style={{ background: "linear-gradient(90deg,#0e7a4f,#d4a017)" }} /><p className="text-[13px] font-bold uppercase tracking-wide text-slate-500">{c.t}</p><p className="mt-1.5 text-[26px] font-extrabold leading-tight text-emerald-950">{c.v}</p></div>
        ))}
      </div>
      <div className="card mt-5">
        <h3 className="text-[17px] font-extrabold">Students by Class</h3>
        <div className="mt-3 space-y-2">
          {byClass.map((x) => (
            <div key={x.c} className="flex items-center gap-3 text-sm">
              <span className="w-20 font-medium">{x.c}</span>
              <div className="h-5 flex-1 overflow-hidden rounded-full bg-slate-100"><div className="h-5 rounded-full transition-all duration-500" style={{ width: (x.n / max) * 100 + "%", background: "linear-gradient(90deg,#0e7a4f,#d4a017)" }} /></div>
              <span className="font-bold">{x.n}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Admissions({ admissions, setAdmissions, students, setStudents, refreshMessages }) {
  function decide(a, status) {
    setAdmissions(admissions.map((x) => (x.id === a.id ? { ...x, status } : x)));
    if (status === "Approved") {
      const roll = students.filter((s) => s.className === a.className).length + 1;
      setStudents([...students, { id: Date.now(), name: a.studentName, className: a.className, rollNo: roll, section: "A", dob: a.dob, gender: "", fatherName: a.parentName, motherName: "", parentPhone: a.mobile, parentEmail: a.parentEmail || "", address: a.address }]);
      logMessage(a.parentName, a.mobile, "Admission Approved", `Congratulations! Admission of ${a.studentName} in ${a.className} at ${SCHOOL.name} is confirmed. Roll Number: ${roll}.`);
      sendEmailEvent(a.parentEmail, a.parentName, "admission_confirmed", "Admission Confirmed - " + a.studentName + " | A 2 PUBLIC SCHOOL", "Namaste " + a.parentName + ",\n\nCongratulations! The admission of " + a.studentName + " in " + a.className + " at A 2 PUBLIC SCHOOL has been confirmed.\n\nApplication Number: " + a.appNo + "\nRoll Number: " + roll + "\n\nPlease visit the school office to complete the remaining formalities and fee payment. For any question, please call or WhatsApp us on 6206919573.\n\nWith regards,\nA 2 PUBLIC SCHOOL\nRaja Bazaar, Bailey Road, Patna-800014", { intro: "Congratulations! The admission of your child at A 2 PUBLIC SCHOOL has been confirmed. Welcome to the A 2 PUBLIC SCHOOL family.", rows: [["Student Name", a.studentName], ["Class", a.className], ["Roll Number", roll], ["Application Number", a.appNo], ["Parent / Guardian", a.parentName], ["Mobile Number", a.mobile]], note: "Please visit the school office to complete the remaining formalities and fee payment. Bring the birth certificate and two passport-size photographs of the student." });
    } else {
      logMessage(a.parentName, a.mobile, "Admission Update", `Please contact the school office about the admission of ${a.studentName} (Application ${a.appNo}).`);
      sendEmailEvent(a.parentEmail, a.parentName, "admission_rejected", "Admission Application Update - " + a.studentName + " | A 2 PUBLIC SCHOOL", "Namaste " + a.parentName + ",\n\nWe are sorry to inform you that the admission application of " + a.studentName + " for " + a.className + " (Application Number: " + a.appNo + ") could not be accepted this time.\n\nFor more information, please contact the school office on 6206919573.\n\nWith regards,\nA 2 PUBLIC SCHOOL\nRaja Bazaar, Bailey Road, Patna-800014", { intro: "We are sorry to inform you that the admission application of your child could not be accepted this time.", rows: [["Student Name", a.studentName], ["Class", a.className], ["Application Number", a.appNo], ["Parent / Guardian", a.parentName]], note: "For more information, please contact the school office on 6206919573." });
    }
    refreshMessages();
  }
  const pending = admissions.filter((a) => a.status === "Pending");
  const merit = admissions.filter((a) => a.status === "Approved");
  return (
    <div className="space-y-5">
      <div className="card">
        <h3 className="text-[17px] font-extrabold">Pending Applications ({pending.length})</h3>
        {pending.map((a) => (
          <div key={a.id} className="mt-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3 text-sm">
            <div><p className="font-semibold">{a.studentName} - {a.className}</p><p className="text-slate-500">{a.appNo} | {a.parentName} | {a.mobile} | DOB {a.dob}</p></div>
            <div className="flex gap-2">
              <button className="rounded-full bg-emerald-600 px-4 py-2 text-sm font-bold text-white shadow-md shadow-emerald-600/25 transition hover:bg-emerald-700" onClick={() => decide(a, "Approved")}>Approve</button>
              <button className="rounded-full bg-red-500 px-4 py-2 text-sm font-bold text-white shadow-md shadow-red-500/25 transition hover:bg-red-600" onClick={() => decide(a, "Rejected")}>Reject</button>
            </div>
          </div>
        ))}
        {pending.length === 0 && <p className="mt-2 text-sm text-slate-500">No pending applications.</p>}
      </div>
      <div className="card">
        <h3 className="text-[17px] font-extrabold">Merit / Approved List ({merit.length})</h3>
        {merit.map((a) => <p key={a.id} className="mt-2 text-sm">{a.appNo} - {a.studentName} ({a.className})</p>)}
        {merit.length === 0 && <p className="mt-2 text-sm text-slate-500">No approved applications yet.</p>}
      </div>
    </div>
  );
}

const EMPTY_STUDENT = { name: "", className: "Nursery", rollNo: "", dob: "", gender: "Boy", fatherName: "", motherName: "", parentPhone: "", parentEmail: "", address: "" };

function StudentsAdmin({ students, setStudents, setPayments, setAttendance, setMarks }) {
  const [q, setQ] = useState("");
  const [cls, setCls] = useState("All");
  const [form, setForm] = useState(null);
  const [csvMsg, setCsvMsg] = useState("");
  const [parentPasswords, setParentPasswords] = useState({});

  useEffect(() => {
    fetch("/api/parent-accounts")
      .then((r) => (r.ok ? r.json() : []))
      .then((rows) => {
        const map = {};
        (rows || []).forEach((r) => (map[r.phone] = r.passwordSet));
        setParentPasswords(map);
      })
      .catch(() => setParentPasswords({}));
  }, []);

  async function resetParentPassword(student) {
    const phone = String(student.parentPhone || "").replace(/\D/g, "").slice(-10);
    if (!confirm("Remove the parent password for " + phone + "? The parent will set a new password from the Login page.")) return;
    const res = await fetch("/api/parent-accounts?phone=" + phone, { method: "DELETE" });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return alert(data.error || "Could not remove the parent password.");
    setParentPasswords({ ...parentPasswords, [phone]: false });
    alert(data.message);
  }

  const list = students.filter((s) => (cls === "All" || s.className === cls) && (s.name + s.fatherName + s.parentPhone + s.rollNo).toLowerCase().includes(q.toLowerCase()));

  function saveForm(e) {
    e.preventDefault();
    if (!/^\d{10}$/.test(form.parentPhone)) return alert("Parent phone must be 10 digits - this is used for parent login with the parent password.");
    if (form.id) setStudents(students.map((s) => (s.id === form.id ? form : s)));
    else setStudents([...students, { ...form, id: Date.now(), section: "A", rollNo: Number(form.rollNo) || students.filter((s) => s.className === form.className).length + 1 }]);
    setForm(null);
  }

  function importCSV(e) {
    const file = e.target.files[0];
    if (!file) return;
    file.text().then((text) => {
      const rows = parseCSV(text);
      let added = 0, skipped = 0;
      const news = [];
      rows.forEach((r, i) => {
        const className = CLASSES.find((c) => c.toLowerCase() === String(r.class || r.classname || "").toLowerCase());
        const phone = String(r.parentphone || r.phone || "").replace(/\D/g, "").slice(-10);
        if (!r.name || !className || phone.length !== 10) { skipped++; return; }
        news.push({ id: Date.now() + i, name: r.name, className, rollNo: Number(r.roll || r.rollno) || 0, section: "A", dob: r.dob || "", gender: r.gender || "", fatherName: r.fathername || r.father || "", motherName: r.mothername || "", parentPhone: phone, parentEmail: r.parentemail || r.email || "", address: r.address || "" });
        added++;
      });
      const withRoll = news.map((s) => s.rollNo ? s : { ...s, rollNo: students.filter((x) => x.className === s.className).length + news.filter((x) => x.className === s.className).indexOf(s) + 1 });
      setStudents([...students, ...withRoll]);
      setCsvMsg(`Import done: ${added} students added, ${skipped} rows skipped (wrong class or phone).`);
    });
  }


  return (
    <div className="card">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-[17px] font-extrabold">Students ({students.length})</h3>
        <div className="flex flex-wrap gap-2">
          <button className="btn-green" onClick={() => setForm({ ...EMPTY_STUDENT })}>+ Add Existing Student</button>
          <button className="rounded-full bg-slate-800 px-4 py-2.5 text-sm font-bold text-white shadow-md transition hover:bg-slate-900" onClick={() => downloadCSV("students-template.csv", [["name", "class", "roll", "dob", "gender", "fatherName", "motherName", "parentPhone", "parentEmail", "address"]])}>Download Template</button>
        </div>
      </div>
      <div className="mt-3 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-900">
        <strong>Purane Students Add Karein (old register admissions):</strong> prepare a CSV with columns
        name, class, roll, dob, gender, fatherName, motherName, parentPhone, parentEmail, address and import it below.
        Excel file ko pehle Save As &gt; CSV karke upload karein. Parent mobile and parent email are used for parent login: the parent sets their own password from the Login page with an email verification code.
        <div className="mt-2"><input type="file" accept=".csv" onChange={importCSV} /></div>
        {csvMsg && <p className="mt-2 font-semibold">{csvMsg}</p>}
      </div>
      {form && (
        <form onSubmit={saveForm} className="mt-4 grid gap-3 rounded-xl border p-4 sm:grid-cols-3">
          <div><label className="label">Student Name</label><input className="input" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
          <div><label className="label">Class</label><select className="input" value={form.className} onChange={(e) => setForm({ ...form, className: e.target.value })}>{CLASSES.map((c) => <option key={c}>{c}</option>)}</select></div>
          <div><label className="label">Roll No</label><input className="input" type="number" value={form.rollNo} onChange={(e) => setForm({ ...form, rollNo: e.target.value })} /></div>
          <div><label className="label">DOB</label><input className="input" type="date" value={form.dob} onChange={(e) => setForm({ ...form, dob: e.target.value })} /></div>
          <div><label className="label">Father Name</label><input className="input" value={form.fatherName} onChange={(e) => setForm({ ...form, fatherName: e.target.value })} /></div>
          <div><label className="label">Mother Name</label><input className="input" value={form.motherName} onChange={(e) => setForm({ ...form, motherName: e.target.value })} /></div>
          <div><label className="label">Parent Email</label><input className="input" type="email" value={form.parentEmail || ""} onChange={(e) => setForm({ ...form, parentEmail: e.target.value })} /></div>
          <div><label className="label">Parent Phone (for login)</label><input className="input" maxLength={10} value={form.parentPhone} onChange={(e) => setForm({ ...form, parentPhone: e.target.value.replace(/\D/g, "") })} /></div>
          <div className="sm:col-span-2"><label className="label">Address</label><input className="input" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></div>
          <div className="flex gap-2 sm:col-span-3">
            <button className="btn-gold" type="submit">Save Student</button>
            <button type="button" className="rounded-full bg-slate-200 px-4 py-2 font-semibold" onClick={() => setForm(null)}>Cancel</button>
          </div>
        </form>
      )}
      <div className="mt-4 flex flex-wrap gap-3">
        <input className="input w-full sm:max-w-xs" placeholder="Search name / father / phone / roll" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="input w-full min-[420px]:w-auto min-[420px]:max-w-[160px]" value={cls} onChange={(e) => setCls(e.target.value)}><option>All</option>{CLASSES.map((c) => <option key={c}>{c}</option>)}</select>
      </div>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead><tr className="border-b"><th className="py-2">Name</th><th>Class</th><th>Roll</th><th>Father</th><th>Parent Phone</th><th>Parent Password</th><th>Action</th></tr></thead>
          <tbody>
            {list.map((s) => (
              <tr key={s.id} className="border-b border-slate-100">
                <td className="py-2 font-medium">{s.name}</td><td>{s.className}</td><td>{s.rollNo}</td><td>{s.fatherName}</td><td>{s.parentPhone}</td>
                <td>{parentPasswords[String(s.parentPhone || "").replace(/\D/g, "").slice(-10)] ? <span className="font-semibold text-emerald-700">Set</span> : <span className="text-slate-500">Not set</span>}</td>
                <td className="whitespace-nowrap">
                  <button className="mr-2 font-semibold text-emerald-700" onClick={() => setForm(s)}>Edit</button>
                  {parentPasswords[String(s.parentPhone || "").replace(/\D/g, "").slice(-10)] && (
                    <button className="mr-2 font-semibold text-amber-600" onClick={() => resetParentPassword(s)}>Reset Parent Password</button>
                  )}
                  <button className="font-semibold text-red-500" onClick={() => confirm("Delete this student?") && setStudents(students.filter((x) => x.id !== s.id))}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const EMPTY_TEACHER = { name: "", subject: "", classIncharge: "", phone: "", salary: "" };

function TeachersAdmin({ teachers, setTeachers }) {
  const [form, setForm] = useState(null);
  const [msg, setMsg] = useState("");
  const [teacherPasswords, setTeacherPasswords] = useState({});
  const [passwordFor, setPasswordFor] = useState(null);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  useEffect(() => {
    fetch("/api/teacher-accounts")
      .then((r) => (r.ok ? r.json() : []))
      .then((rows) => {
        const map = {};
        (rows || []).forEach((r) => (map[String(r.teacherId)] = r.passwordSet));
        setTeacherPasswords(map);
      })
      .catch(() => setTeacherPasswords({}));
  }, []);

  async function saveTeacherPassword(e) {
    e.preventDefault();
    if (newPassword.length < 8) return alert("Password must be at least 8 characters.");
    if (newPassword !== confirmPassword) return alert("Both passwords do not match. Please type the same password again.");
    const res = await fetch("/api/teacher-accounts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ teacherId: passwordFor.id, password: newPassword }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return alert(data.error || "Could not set the password.");
    setTeacherPasswords({ ...teacherPasswords, [String(passwordFor.id)]: true });
    setPasswordFor(null);
    setNewPassword("");
    setConfirmPassword("");
    alert(data.message);
  }

  async function removeTeacherPassword(teacher) {
    if (!confirm("Remove the own password of " + teacher.name + "? This teacher will use the shared teacher password until you set a new own password.")) return;
    const res = await fetch("/api/teacher-accounts?teacherId=" + encodeURIComponent(teacher.id), { method: "DELETE" });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return alert(data.error || "Could not remove the password.");
    setTeacherPasswords({ ...teacherPasswords, [String(teacher.id)]: false });
    alert(data.message);
  }
  function saveForm(e) {
    e.preventDefault();
    if (form.id) setTeachers(teachers.map((t) => (t.id === form.id ? form : t)));
    else setTeachers([...teachers, { ...form, id: Date.now() }]);
    setForm(null);
  }
  function importCSV(e) {
    const file = e.target.files[0];
    if (!file) return;
    file.text().then((text) => {
      const rows = parseCSV(text);
      const news = rows.filter((r) => r.name).map((r, i) => ({ id: Date.now() + i, name: r.name, subject: r.subject || "", classIncharge: r.classincharge || r.incharge || "", phone: String(r.phone || "").replace(/\D/g, "").slice(-10), salary: Number(r.salary) || 0 }));
      setTeachers([...teachers, ...news]);
      setMsg(`Import done: ${news.length} teachers added.`);
    });
  }
  return (
    <div className="card">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-[17px] font-extrabold">Teachers ({teachers.length})</h3>
        <div className="flex gap-2">
          <button className="btn-green" onClick={() => setForm({ ...EMPTY_TEACHER })}>+ Add Teacher</button>
          <label className="cursor-pointer rounded-full bg-slate-700 px-4 py-2 text-sm font-semibold text-white">CSV Import<input type="file" accept=".csv" className="hidden" onChange={importCSV} /></label>
        </div>
      </div>
      <p className="mt-2 text-sm text-slate-500">CSV columns: name, subject, classIncharge, phone, salary. {msg}</p>
      <p className="mt-1 text-sm text-slate-500">Har teacher ka alag password set karne ke liye <b>Set Password</b> dabayein aur password teacher ko bata dein. Jiska password set nahi hai, woh shared teacher password se login karega.</p>
      {form && (
        <form onSubmit={saveForm} className="mt-4 grid gap-3 rounded-xl border p-4 sm:grid-cols-3">
          <div><label className="label">Name</label><input className="input" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
          <div><label className="label">Subject</label><input className="input" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} /></div>
          <div><label className="label">Class In-charge</label><select className="input" value={form.classIncharge} onChange={(e) => setForm({ ...form, classIncharge: e.target.value })}><option value="">None</option>{CLASSES.map((c) => <option key={c}>{c}</option>)}</select></div>
          <div><label className="label">Phone</label><input className="input" maxLength={10} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value.replace(/\D/g, "") })} /></div>
          <div><label className="label">Monthly Salary (₹)</label><input className="input" type="number" value={form.salary} onChange={(e) => setForm({ ...form, salary: e.target.value })} /></div>
          <div className="flex items-end gap-2">
            <button className="btn-gold" type="submit">Save</button>
            <button type="button" className="rounded-full bg-slate-200 px-4 py-2 font-semibold" onClick={() => setForm(null)}>Cancel</button>
          </div>
        </form>
      )}
      {passwordFor && (
        <form onSubmit={saveTeacherPassword} className="mt-4 grid gap-3 rounded-xl border p-4 sm:grid-cols-3">
          <div className="sm:col-span-3"><b>Set password for {passwordFor.name}</b><p className="text-sm text-slate-500">Kam se kam 8 akshar. Password save hone ke baad kisi ko dikhega nahi, isliye teacher ko yahi password bata dein.</p></div>
          <div><label className="label">New Password</label><input className="input" type="password" required minLength={8} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} /></div>
          <div><label className="label">Confirm Password</label><input className="input" type="password" required minLength={8} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} /></div>
          <div className="flex items-end gap-2">
            <button className="btn-gold" type="submit">Save Password</button>
            <button type="button" className="rounded-full bg-slate-200 px-4 py-2 font-semibold" onClick={() => { setPasswordFor(null); setNewPassword(""); setConfirmPassword(""); }}>Cancel</button>
          </div>
        </form>
      )}
      <div className="mt-3 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead><tr className="border-b"><th className="py-2">Name</th><th>Subject</th><th>In-charge</th><th>Phone</th><th>Salary</th><th>Password</th><th>Action</th></tr></thead>
          <tbody>
            {teachers.map((t) => (
              <tr key={t.id} className="border-b border-slate-100">
                <td className="py-2 font-medium">{t.name}</td><td>{t.subject}</td><td>{t.classIncharge || "-"}</td><td>{t.phone}</td><td>₹{t.salary}</td>
                <td>{teacherPasswords[String(t.id)] ? <span className="font-semibold text-emerald-700">Set</span> : <span className="text-slate-500">Not set</span>}</td>
                <td className="whitespace-nowrap">
                  <button className="mr-2 font-semibold text-emerald-700" onClick={() => setForm(t)}>Edit</button>
                  <button className="mr-2 font-semibold text-blue-700" onClick={() => { setPasswordFor(t); setNewPassword(""); setConfirmPassword(""); }}>{teacherPasswords[String(t.id)] ? "Reset Password" : "Set Password"}</button>
                  {teacherPasswords[String(t.id)] && (
                    <button className="mr-2 font-semibold text-amber-600" onClick={() => removeTeacherPassword(t)}>Remove</button>
                  )}
                  <button className="font-semibold text-red-500" onClick={() => confirm("Delete this teacher?") && setTeachers(teachers.filter((x) => x.id !== t.id))}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ChangeMyPassword({ endpoint, note }) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  async function save(e) {
    e.preventDefault();
    if (newPassword.length < 8) return alert("New password must be at least 8 characters.");
    if (newPassword !== confirmPassword) return alert("Both new passwords do not match. Please type the same password again.");
    const res = await fetch(endpoint, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return alert(data.error || "Could not change the password.");
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    alert(data.message);
  }
  return (
    <div className="card max-w-xl">
      <h3 className="text-[17px] font-extrabold">Change My Password</h3>
      <p className="mt-1 text-sm text-slate-500">{note || "Apna password badalne ke liye pehle wala password aur naya password (kam se kam 8 akshar) likhein."}</p>
      <form onSubmit={save} className="mt-4 grid gap-3">
        <div><label className="label">Current Password</label><input className="input" type="password" required value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} /></div>
        <div><label className="label">New Password</label><input className="input" type="password" required minLength={8} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} /></div>
        <div><label className="label">Confirm New Password</label><input className="input" type="password" required minLength={8} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} /></div>
        <button className="btn-gold" type="submit">Change Password</button>
      </form>
    </div>
  );
}

function Staff({ teachers, salary, setSalary }) {
  const month = new Date().toISOString().slice(0, 7);
  const paid = {};
  salary.filter((r) => r.month === month).forEach((r) => { paid[r.teacherId] = r.paid; });
  function markPaid(t) {
    setSalary([...salary.filter((r) => !(r.month === month && r.teacherId === t.id)), { id: Date.now(), teacherId: t.id, month, amount: Number(t.salary) || 0, paid: true }]);
  }
  return (
    <div className="card">
      <h3 className="text-[17px] font-extrabold">Staff Management - Salary ({month}) &amp; Leave</h3>
      <p className="mt-1 text-sm text-slate-500">Salary payment status for the current month is saved in the database.</p>
      <table className="mt-3 w-full text-left text-sm">
        <thead><tr className="border-b"><th className="py-2">Teacher</th><th>Subject</th><th>Salary</th><th>Status</th><th>Action</th></tr></thead>
        <tbody>
          {teachers.map((t) => (
            <tr key={t.id} className="border-b border-slate-100">
              <td className="py-2 font-medium">{t.name}</td><td>{t.subject}</td><td>₹{t.salary}</td>
              <td>{paid[t.id] ? <span className="font-semibold text-emerald-700">Paid</span> : <span className="text-amber-600">Pending</span>}</td>
              <td>{!paid[t.id] && <button className="font-semibold text-emerald-700" onClick={() => markPaid(t)}>Mark Paid</button>}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {teachers.length === 0 && <p className="mt-2 text-sm text-slate-500">No teachers added yet.</p>}
    </div>
  );
}

function Attendance({ isParent, myChildren, students, attendance, setAttendance, refreshMessages }) {
  const [cls, setCls] = useState("Class 1");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const roster = students.filter((s) => s.className === cls);
  const day = attendance[date] || {};

  function toggle(id) {
    const next = { ...attendance, [date]: { ...(attendance[date] || {}), [id]: !(attendance[date]?.[id]) } };
    setAttendance(next);
  }
  function saveDay() {
    const absent = roster.filter((s) => !day[s.id]);
    absent.forEach((s) => {
      logMessage(s.fatherName, s.parentPhone, "Absent Alert", `Namaste, your child ${s.name} (${s.className}) was absent from school today, ${date}. - ${SCHOOL.name}`);
      sendEmailEvent(s.parentEmail, s.fatherName, "absent", "Absent Today - " + s.name + " | A 2 PUBLIC SCHOOL", "Namaste " + s.fatherName + ",\n\nThis is to inform you that " + s.name + " (" + s.className + ", Roll No. " + s.rollNo + ") was absent from school today, " + date + ".\n\nIf there is a reason for the absence, please inform the school office on 6206919573.\n\nWith regards,\nA 2 PUBLIC SCHOOL\nRaja Bazaar, Bailey Road, Patna-800014", { intro: "This is to inform you that your child was absent from school today.", rows: [["Student Name", s.name], ["Class", s.className], ["Roll Number", s.rollNo], ["Date", date], ["Status", "Absent"]], note: "If there is a reason for the absence, please inform the school office on 6206919573. We wish your child good health." });
    });
    refreshMessages();
    alert(`Attendance saved. Absent alerts recorded for ${absent.length} parents, and email sent to parents with an email address.`);
  }
  function pctFor(studentId) {
    const days = Object.values(attendance);
    if (!days.length) return "-";
    let total = 0, present = 0;
    days.forEach((d) => { if (studentId in d) { total++; if (d[studentId]) present++; } });
    return total ? Math.round((present / total) * 100) + "%" : "-";
  }

  if (isParent) {
    return (
      <div className="card">
        <h3 className="text-[17px] font-extrabold">Attendance Report</h3>
        {myChildren.map((s) => <p key={s.id} className="mt-2 text-sm">{s.name} ({s.className}) - Attendance so far: <strong>{pctFor(s.id)}</strong></p>)}
      </div>
    );
  }
  return (
    <div className="card">
      <h3 className="text-[17px] font-extrabold">Mark Attendance (tap to toggle Present / Absent)</h3>
      <div className="mt-3 flex flex-wrap gap-3">
        <select className="input w-full min-[420px]:w-auto min-[420px]:max-w-[160px]" value={cls} onChange={(e) => setCls(e.target.value)}>{CLASSES.map((c) => <option key={c}>{c}</option>)}</select>
        <input type="date" className="input max-w-[180px]" value={date} onChange={(e) => setDate(e.target.value)} />
        <button className="btn-gold" onClick={saveDay}>Save Attendance</button>
      </div>
      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        {roster.map((s) => (
          <button key={s.id} onClick={() => toggle(s.id)} className={`flex items-center justify-between rounded-xl border px-4 py-2.5 text-left text-sm font-medium ${day[s.id] ? "border-emerald-300 bg-emerald-50" : "border-red-200 bg-red-50"}`}>
            <span>{s.rollNo}. {s.name}</span><span className="font-bold">{day[s.id] ? "Present" : "Absent"}</span>
          </button>
        ))}
      </div>
      <p className="mt-3 text-sm text-slate-500">Monthly percentage per student is visible in the parent login.</p>
    </div>
  );
}

function studentPaid(payments, studentId) {
  return payments.filter((p) => p.studentId === studentId && p.status === "Verified").reduce((a, p) => a + Number(p.amount || 0), 0);
}

function Fees({ isAdmin, isParent, myChildren, students, payments, setPayments, refreshMessages }) {
  const [form, setForm] = useState({ studentId: "", term: "Term 1", amount: "", utr: "" });
  const targets = isParent ? myChildren : students;

  function dueFor(s) {
    const f = feeForClass(s.className);
    const paid = studentPaid(payments, s.id);
    const total = annualTotal(s.className);
    const late = lateFeeFor(f.term1, f.dueTerm1, paid >= f.admissionFee + f.term1);
    return { total, paid, due: Math.max(total - paid, 0), late };
  }
  const defaulters = students.map((s) => ({ s, ...dueFor(s) })).filter((x) => x.due > 0).sort((a, b) => b.due - a.due);

  function submitPayment(e) {
    e.preventDefault();
    const s = students.find((x) => String(x.id) === String(form.studentId));
    if (!s) return alert("Select a student.");
    if (!/^\d{12}$/.test(form.utr)) return alert("UTR number is 12 digits - check your UPI app payment details.");
    setPayments([{ id: Date.now(), studentId: s.id, term: form.term, amount: Number(form.amount), utr: form.utr, status: "Pending", date: new Date().toISOString().slice(0, 10) }, ...payments]);
    logMessage(s.fatherName, s.parentPhone, "Fee Payment Received", `Fee payment of Rs ${form.amount} (${form.term}) for ${s.name} received with UTR ${form.utr}. The school will verify it and send the receipt.`);
    refreshMessages();
    alert("Payment recorded. It will show as Verified after the school checks the UTR, then the receipt PDF can be downloaded.");
    setForm({ studentId: "", term: "Term 1", amount: "", utr: "" });
  }
  function verify(p, status) {
    setPayments(payments.map((x) => (x.id === p.id ? { ...x, status, receiptNo: status === "Verified" ? "RCPT/" + p.id : x.receiptNo } : x)));
    if (status === "Verified") {
      const s = students.find((x) => x.id === p.studentId);
      if (s) {
        logMessage(s.fatherName, s.parentPhone, "Fee Receipt", `Fee payment of Rs ${p.amount} for ${s.name} is verified. Receipt No: RCPT/${p.id}. Thank you.`);
        sendEmailEvent(s.parentEmail, s.fatherName, "fee_receipt", "Fee Receipt - " + s.name + ", " + p.term + " | A 2 PUBLIC SCHOOL", "Namaste " + s.fatherName + ",\n\nWe have received the fee payment for " + s.name + " (" + s.className + ", Roll No. " + s.rollNo + ").\n\nTerm: " + p.term + "\nAmount Paid: Rs " + p.amount + "\nReceipt Number: RCPT/" + p.id + "\nUTR: " + p.utr + "\n\nThank you for your timely payment.\n\nWith regards,\nA 2 PUBLIC SCHOOL\nRaja Bazaar, Bailey Road, Patna-800014", { intro: "We have received the fee payment for your child. Thank you for your timely payment.", rows: [["Student Name", s.name], ["Class", s.className], ["Roll Number", s.rollNo], ["Term", p.term], ["Amount Paid", "Rs " + p.amount], ["Receipt Number", "RCPT/" + p.id], ["UTR", p.utr]], note: "Please keep this receipt safe for your records." });
      }
      refreshMessages();
    }
  }
  function downloadReceipt(p) {
    const s = students.find((x) => x.id === p.studentId);
    downloadFeeReceiptPdf(p, s, SCHOOL);
  }

  return (
    <div className="space-y-5">
      {(isParent || isAdmin) && (
        <div className="card">
          <h3 className="text-[17px] font-extrabold">Pay Fees by UPI</h3>
          <p className="mt-1 text-sm text-slate-500">Pay to the school UPI ID from any UPI app, then enter the amount and 12 digit UTR number here. Direct UPI has 0% charge.</p>
          <form onSubmit={submitPayment} className="mt-3 grid gap-3 sm:grid-cols-4">
            <select className="input" value={form.studentId} onChange={(e) => setForm({ ...form, studentId: e.target.value })} required>
              <option value="">Select Student</option>
              {targets.map((s) => <option key={s.id} value={s.id}>{s.name} - {s.className}</option>)}
            </select>
            <select className="input" value={form.term} onChange={(e) => setForm({ ...form, term: e.target.value })}>{["Admission + Term 1", "Term 1", "Term 2", "Term 3"].map((t) => <option key={t}>{t}</option>)}</select>
            <input className="input" type="number" placeholder="Amount (₹)" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} required />
            <input className="input" placeholder="UTR Number (12 digit)" maxLength={12} value={form.utr} onChange={(e) => setForm({ ...form, utr: e.target.value.replace(/\D/g, "") })} required />
            <button className="btn-gold sm:col-span-4" type="submit">Submit Payment</button>
          </form>
        </div>
      )}
      <div className="card">
        <h3 className="text-[17px] font-extrabold">Payments</h3>
        {payments.length === 0 && <p className="mt-2 text-sm text-slate-500">No payments yet.</p>}
        {payments.filter((p) => !isParent || myChildren.some((s) => s.id === p.studentId)).map((p) => {
          const s = students.find((x) => x.id === p.studentId);
          return (
            <div key={p.id} className="mt-2 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2 text-sm">
              <span>{s?.name} ({s?.className}) - {p.term} - ₹{p.amount} - UTR {p.utr} - <strong>{p.status}</strong>{p.receiptNo ? " - " + p.receiptNo : ""}</span>
              <span className="flex gap-3">
                {isAdmin && p.status === "Pending" && (<><button className="font-semibold text-emerald-700" onClick={() => verify(p, "Verified")}>Verify</button><button className="font-semibold text-red-500" onClick={() => verify(p, "Rejected")}>Reject</button></>)}
                {p.status === "Verified" && <button className="font-semibold text-emerald-700" onClick={() => downloadReceipt(p)}>Download Receipt (PDF)</button>}
              </span>
            </div>
          );
        })}
      </div>
      {isAdmin && (
        <div className="card">
          <h3 className="text-[17px] font-extrabold">Defaulter List (fees pending)</h3>
          <button className="btn-green mt-2" onClick={() => { defaulters.forEach((x) => {
            logMessage(x.s.fatherName, x.s.parentPhone, "Fee Reminder", `Namaste, fee of Rs ${x.due} for ${x.s.name} is pending. Please pay at the earliest. - ${SCHOOL.name}`);
            sendEmailEvent(x.s.parentEmail, x.s.fatherName, "fee_reminder", "Fee Reminder - " + x.s.name + " | A 2 PUBLIC SCHOOL", "Namaste " + x.s.fatherName + ",\n\nThis is a gentle reminder that the fee of " + x.s.name + " (" + x.s.className + ", Roll No. " + x.s.rollNo + ") is pending.\n\nAmount Due: Rs " + x.due + "\n\nPlease pay the fee at the earliest to avoid a late fee. You can pay through UPI from the Fees section of the school portal, or at the school office.\n\nFor any question, please call or WhatsApp us on 6206919573.\n\nWith regards,\nA 2 PUBLIC SCHOOL\nRaja Bazaar, Bailey Road, Patna-800014", { intro: "This is a gentle reminder that the school fee of your child is pending. Please pay the fee at the earliest to avoid a late fee.", rows: [["Student Name", x.s.name], ["Class", x.s.className], ["Roll Number", x.s.rollNo], ["Total Fee", "Rs " + x.total], ["Amount Paid", "Rs " + x.paid], ["Amount Due", "Rs " + x.due]], note: "You can pay through UPI from the Fees section of the school portal, or at the school office. If you have already paid, please ignore this email and share the payment details with the office." });
          }); refreshMessages(); alert("Reminders recorded for " + defaulters.length + " parents, and email sent to parents with an email address."); }}>Send Reminder to All Defaulters</button>
          <div className="mt-3 max-h-72 overflow-auto">
            {defaulters.slice(0, 30).map((x) => <p key={x.s.id} className="border-b border-slate-100 py-1.5 text-sm">{x.s.name} ({x.s.className}) - Due ₹{x.due} (Paid ₹{x.paid} of ₹{x.total})</p>)}
          </div>
        </div>
      )}
      {isParent && myChildren.map((s) => { const d = dueFor(s); return (
        <div key={s.id} className="card"><h3 className="text-[17px] font-extrabold">{s.name} - Fee Status</h3>
          <p className="mt-2 text-sm">Total ₹{d.total} | Paid ₹{d.paid} | Pending ₹{d.due}{d.late ? ` | Late fee on Term 1: ₹${d.late}` : ""}</p></div> ); })}
    </div>
  );
}

function Results({ isParent, myChildren, students, marks, setMarks }) {
  const [cls, setCls] = useState("Class 1");
  const [exam, setExam] = useState(EXAMS[1].name);
  const roster = students.filter((s) => s.className === cls);
  const [draft, setDraft] = useState({});
  const [printId, setPrintId] = useState(null);

  function saveMarks() {
    const rows = [];
    roster.forEach((s) => SUBJECTS.forEach((sub) => {
      const v = draft[s.id + "_" + sub];
      if (v !== undefined && v !== "") rows.push({ studentId: s.id, subject: sub, exam, marks: Number(v) });
    }));
    const rest = marks.filter((m) => !(m.exam === exam && roster.some((s) => s.id === m.studentId)));
    setMarks([...rest, ...rows]);
    roster.forEach((s) => {
      const mine = rows.filter((r) => r.studentId === s.id);
      if (mine.length && s.parentEmail) {
        const total = mine.reduce((a, m) => a + Number(m.marks || 0), 0);
        const pct = ((total / (mine.length * 100)) * 100).toFixed(1);
        sendEmailEvent(s.parentEmail, s.fatherName, "result", "Result Published - " + s.name + ", " + exam + " | A 2 PUBLIC SCHOOL", "Namaste " + s.fatherName + ",\n\nThe result of " + s.name + " (" + s.className + ", Roll No. " + s.rollNo + ") for " + exam + " has been published.\n\nTotal Marks: " + total + " / " + mine.length * 100 + "\nPercentage: " + pct + "%\n\nYou can see the full report card after parent login, or collect it from the school office.\n\nWith regards,\nA 2 PUBLIC SCHOOL\nRaja Bazaar, Bailey Road, Patna-800014", { intro: "The result of your child for " + exam + " has been published. Congratulations to " + s.name + " on the hard work.", rows: [["Student Name", s.name], ["Class", s.className], ["Roll Number", s.rollNo], ["Examination", exam], ...mine.map((m) => [m.subject, m.marks + " / 100"]), ["Total Marks", total + " / " + mine.length * 100], ["Percentage", pct + "%"]], note: "You can see the full report card after parent login, or collect it from the school office." });
      }
    });
    alert(rows.length + " marks saved for " + exam + ". Result email sent to parents with an email address.");
  }
  function importMarksCSV(e) {
    const file = e.target.files[0];
    if (!file) return;
    file.text().then((text) => {
      const rows = parseCSV(text);
      const news = [];
      rows.forEach((r) => {
        const s = students.find((x) => x.className === cls && String(x.rollNo) === String(r.roll || r.rollno));
        if (!s) return;
        SUBJECTS.forEach((sub) => { const v = r[sub.toLowerCase()]; if (v !== undefined && v !== "") news.push({ studentId: s.id, subject: sub, exam, marks: Number(v) }); });
      });
      setMarks([...marks.filter((m) => !(m.exam === exam && roster.some((s) => s.id === m.studentId))), ...news]);
      alert(news.length + " marks imported from file.");
    });
  }
  const withTotals = roster.map((s) => ({ s, total: marks.filter((m) => m.studentId === s.id && m.exam === exam).reduce((a, m) => a + Number(m.marks || 0), 0) })).filter((x) => x.total > 0).sort((a, b) => b.total - a.total);
  const topper = withTotals[0];

  if (isParent) {
    return (
      <div className="space-y-5">
        <div className="card no-print">
          <h3 className="text-[17px] font-extrabold">My Children - Results</h3>
          <p className="mt-2 text-sm text-slate-600">Select the examination to see and download the report card.</p>
          <select className="input mt-3 max-w-[220px]" value={exam} onChange={(e) => setExam(e.target.value)}>{EXAMS.map((x) => <option key={x.id}>{x.name}</option>)}</select>
        </div>
        {myChildren.map((s) => {
          const ms = marks.filter((m) => m.studentId === s.id && m.exam === exam);
          const total = ms.reduce((a, m) => a + Number(m.marks || 0), 0);
          const pct = ms.length ? ((total / (ms.length * 100)) * 100).toFixed(1) : 0;
          return (
            <div key={s.id} className={"card" + (printId === s.id ? " report-print" : "")}>
              <div className="border-b pb-3 text-center">
                <p className="text-xl font-extrabold text-emerald-900">{SCHOOL.name}</p>
                <p className="text-sm text-slate-500">{SCHOOL.address} - Report Card ({exam})</p>
              </div>
              <div className="mt-4 grid grid-cols-1 gap-2 text-sm min-[420px]:grid-cols-2">
                <p><strong>Name:</strong> {s.name}</p>
                <p><strong>Class:</strong> {s.className}{s.section ? " - " + s.section : ""}</p>
                <p><strong>Roll No:</strong> {s.rollNo}</p>
                <p><strong>Father:</strong> {s.fatherName}</p>
              </div>
              {ms.length === 0 ? (
                <p className="mt-4 text-sm text-slate-500">Marks for {exam} are not uploaded yet. Please check later.</p>
              ) : (
                <>
                  <table className="mt-4 w-full text-left text-sm">
                    <thead><tr className="border-b"><th className="py-2">Subject</th><th>Marks</th><th>Out of</th></tr></thead>
                    <tbody>
                      {SUBJECTS.map((sub) => {
                        const m = ms.find((x) => x.subject === sub);
                        return <tr key={sub} className="border-b border-slate-100"><td className="py-2">{sub}</td><td>{m ? m.marks : "-"}</td><td>100</td></tr>;
                      })}
                    </tbody>
                  </table>
                  <p className="mt-4 font-bold">Total: {total} / {ms.length * 100} - Percentage: {pct}% - Result: {pct >= 33 ? "Pass" : "Needs Improvement"}</p>
                  <button className="btn-gold no-print mt-5" onClick={() => { setPrintId(s.id); setTimeout(() => window.print(), 100); }}>Download / Print Report Card (PDF)</button>
                </>
              )}
            </div>
          );
        })}
      </div>
    );
  }
  return (
    <div className="space-y-5">
      <div className="card">
        <h3 className="text-[17px] font-extrabold">Upload Marks (type here, or import an Excel-saved CSV: roll, hindi, english, maths, evs, computer)</h3>
        <div className="mt-3 flex flex-wrap gap-3">
          <select className="input w-full min-[420px]:w-auto min-[420px]:max-w-[160px]" value={cls} onChange={(e) => setCls(e.target.value)}>{CLASSES.map((c) => <option key={c}>{c}</option>)}</select>
          <select className="input max-w-[200px]" value={exam} onChange={(e) => setExam(e.target.value)}>{EXAMS.map((x) => <option key={x.id}>{x.name}</option>)}</select>
          <label className="cursor-pointer rounded-full bg-slate-700 px-4 py-2 text-sm font-semibold text-white">Import CSV<input type="file" accept=".csv" className="hidden" onChange={importMarksCSV} /></label>
          <button className="btn-gold" onClick={saveMarks}>Save Marks</button>
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead><tr className="border-b"><th className="py-2">Roll</th><th>Student</th>{SUBJECTS.map((s) => <th key={s}>{s}</th>)}</tr></thead>
            <tbody>
              {roster.map((s) => (
                <tr key={s.id} className="border-b border-slate-100">
                  <td className="py-1.5">{s.rollNo}</td><td className="font-medium">{s.name}</td>
                  {SUBJECTS.map((sub) => {
                    const existing = marks.find((m) => m.studentId === s.id && m.subject === sub && m.exam === exam);
                    return <td key={sub}><input className="input max-w-[70px] px-2 py-1" type="number" placeholder={existing ? existing.marks : ""} value={draft[s.id + "_" + sub] ?? ""} onChange={(e) => setDraft({ ...draft, [s.id + "_" + sub]: e.target.value })} /></td>;
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {topper && (
        <div className="card"><h3 className="text-[17px] font-extrabold">Topper List - {cls} ({exam})</h3>
          {withTotals.slice(0, 5).map((x, i) => <p key={x.s.id} className="mt-1.5 text-sm">{i + 1}. {x.s.name} - {x.total} marks</p>)}
        </div>
      )}
    </div>
  );
}

function Notices({ isAdmin, notices, setNotices, students, refreshMessages }) {
  const [form, setForm] = useState({ title: "", body: "", audience: "All" });
  function publish(e) {
    e.preventDefault();
    setNotices([{ id: Date.now(), ...form, date: new Date().toISOString().slice(0, 10) }, ...notices]);
    const targets = form.audience === "All" ? students : students.filter((s) => s.className === form.audience);
    const seen = new Set();
    targets.forEach((s) => { if (!seen.has(s.parentPhone)) { seen.add(s.parentPhone); logMessage(s.fatherName, s.parentPhone, "Notice", `${form.title}: ${form.body}`); } });
    refreshMessages();
    alert("Notice published on the website board and recorded for " + seen.size + " parents in the Messages log.");
    setForm({ title: "", body: "", audience: "All" });
  }
  return (
    <div className="space-y-5">
      {isAdmin && (
        <form onSubmit={publish} className="card">
          <h3 className="text-[17px] font-extrabold">Send Notice in One Click</h3>
          <div className="mt-3 grid gap-3">
            <input className="input" placeholder="Notice title, e.g. School Closed Tomorrow" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
            <textarea className="input" rows={2} placeholder="Notice details" value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} required />
            <select className="input max-w-[200px]" value={form.audience} onChange={(e) => setForm({ ...form, audience: e.target.value })}><option>All</option>{CLASSES.map((c) => <option key={c}>{c}</option>)}</select>
            <button className="btn-gold max-w-[220px]" type="submit">Publish + Send to Parents</button>
          </div>
        </form>
      )}
      <div className="card">
        <h3 className="text-[17px] font-extrabold">Notice Board</h3>
        {notices.map((n) => <div key={n.id} className="mt-2 border-b border-slate-100 pb-2"><p className="font-semibold">{n.title} <span className="text-xs font-normal text-slate-400">{n.date} - {n.audience}</span></p><p className="text-sm text-slate-600">{n.body}</p></div>)}
      </div>
    </div>
  );
}

function Homework({ canAdd, homework, setHomework, students, refreshMessages }) {
  const [form, setForm] = useState({ className: "Class 1", subject: "Maths", text: "", fileName: "" });
  function add(e) {
    e.preventDefault();
    setHomework([{ id: Date.now(), ...form, date: new Date().toISOString().slice(0, 10) }, ...homework]);
    const seen = new Set();
    students.filter((s) => s.className === form.className).forEach((s) => { if (!seen.has(s.parentPhone)) { seen.add(s.parentPhone); logMessage(s.fatherName, s.parentPhone, "Homework", `${form.className} ${form.subject} homework: ${form.text}`); } });
    refreshMessages();
    setForm({ className: "Class 1", subject: "Maths", text: "", fileName: "" });
    alert("Homework saved and recorded for parents of " + form.className + ".");
  }
  return (
    <div className="space-y-5">
      {canAdd && (
        <form onSubmit={add} className="card">
          <h3 className="text-[17px] font-extrabold">Add Daily Homework</h3>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            <select className="input" value={form.className} onChange={(e) => setForm({ ...form, className: e.target.value })}>{CLASSES.map((c) => <option key={c}>{c}</option>)}</select>
            <select className="input" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })}>{SUBJECTS.map((s) => <option key={s}>{s}</option>)}</select>
            <input className="input" type="file" onChange={(e) => setForm({ ...form, fileName: e.target.files[0]?.name || "" })} />
            <textarea className="input sm:col-span-3" rows={2} placeholder="Homework details, e.g. Maths page 42, question 1 to 5" value={form.text} onChange={(e) => setForm({ ...form, text: e.target.value })} required />
            <button className="btn-gold max-w-[200px]" type="submit">Save Homework</button>
          </div>
        </form>
      )}
      <div className="card">
        <h3 className="text-[17px] font-extrabold">Homework List</h3>
        {homework.map((h) => <p key={h.id} className="mt-2 border-b border-slate-100 pb-2 text-sm"><strong>{h.className} - {h.subject}</strong> ({h.date}): {h.text}{h.fileName ? ` - File: ${h.fileName}` : ""}</p>)}
        {homework.length === 0 && <p className="mt-2 text-sm text-slate-500">No homework yet.</p>}
      </div>
    </div>
  );
}

function TimetableView() {
  const [cls, setCls] = useState("Class 1");
  return (
    <div className="card">
      <h3 className="text-[17px] font-extrabold">Class Timetable</h3>
      <select className="input mt-3 max-w-[180px]" value={cls} onChange={(e) => setCls(e.target.value)}>{CLASSES.map((c) => <option key={c}>{c}</option>)}</select>
      <table className="mt-4 w-full text-left text-sm">
        <thead><tr className="border-b"><th className="py-2">Day</th><th>Period 1</th><th>Period 2</th><th>Period 3</th><th>Period 4</th><th>Period 5</th></tr></thead>
        <tbody>
          {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"].map((d, di) => {
            const subs = TIMETABLE[cls];
            const rotated = subs.slice(di % subs.length).concat(subs.slice(0, di % subs.length));
            return <tr key={d} className="border-b border-slate-100"><td className="py-2 font-medium">{d}</td>{rotated.map((s, i) => <td key={i}>{s}</td>)}</tr>;
          })}
        </tbody>
      </table>
    </div>
  );
}

function Transport({ students, showAll, busRoutes, setBusRoutes, isAdmin }) {
  const [current, setCurrent] = useState({});
  function advance(route) {
    const idx = current[route.id] ?? -1;
    const next = Math.min(idx + 1, route.stops.length - 1);
    setCurrent({ ...current, [route.id]: next });
  }
  return (
    <div className="space-y-4">
      <p className="card text-sm text-slate-600">
        Bus position is updated by the driver/admin tapping &quot;Bus Reached Next Stop&quot;.
        {!showAll && students.length > 0 && <> Your child&apos;s stop: <strong>{students[0].busStop || "Not on bus route"}</strong></>}
      </p>
      {busRoutes.length === 0 && <p className="card text-sm text-slate-500">No bus routes added yet.{isAdmin ? " Add the first route below." : ""}</p>}
      {busRoutes.map((r) => (
        <div key={r.id} className="card">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-[17px] font-extrabold">{r.route} - Bus {r.busNo}</h3>
            {showAll && <button className="btn-green" onClick={() => advance(r)}>Bus Reached Next Stop</button>}
          </div>
          <p className="mt-1 text-sm text-slate-500">Driver: {r.driver} ({r.driverPhone})</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {r.stops.map((s, i) => (
              <span key={s} className={`rounded-full px-3 py-1.5 text-xs font-semibold ${(current[r.id] ?? -1) >= i ? "bg-emerald-600 text-white" : "bg-slate-100"}`}>{i + 1}. {s}</span>
            ))}
          </div>
          <p className="mt-2 text-sm font-medium">Current stop: {(current[r.id] ?? -1) >= 0 ? r.stops[current[r.id]] : "Not started"}</p>
        </div>
      ))}
      {isAdmin && <AddBusRoute busRoutes={busRoutes} setBusRoutes={setBusRoutes} />}
    </div>
  );
}

function AddBusRoute({ busRoutes, setBusRoutes }) {
  const [form, setForm] = useState({ route: "", driver: "", driverPhone: "", busNo: "", stops: "" });
  function add(e) {
    e.preventDefault();
    setBusRoutes([...busRoutes, { id: Date.now(), route: form.route, driver: form.driver, driverPhone: form.driverPhone, busNo: form.busNo, stops: form.stops.split(",").map((x) => x.trim()).filter(Boolean) }]);
    setForm({ route: "", driver: "", driverPhone: "", busNo: "", stops: "" });
  }
  return (
    <form onSubmit={add} className="card">
      <h3 className="text-[17px] font-extrabold">Add Bus Route</h3>
      <div className="mt-3 grid gap-3 sm:grid-cols-3">
        <input className="input" placeholder="Route name" required value={form.route} onChange={(e) => setForm({ ...form, route: e.target.value })} />
        <input className="input" placeholder="Driver name" value={form.driver} onChange={(e) => setForm({ ...form, driver: e.target.value })} />
        <input className="input" placeholder="Driver phone" maxLength={10} value={form.driverPhone} onChange={(e) => setForm({ ...form, driverPhone: e.target.value.replace(/\D/g, "") })} />
        <input className="input" placeholder="Bus number" value={form.busNo} onChange={(e) => setForm({ ...form, busNo: e.target.value })} />
        <input className="input sm:col-span-2" placeholder="Stops, comma separated" required value={form.stops} onChange={(e) => setForm({ ...form, stops: e.target.value })} />
        <button className="btn-gold max-w-[200px]" type="submit">Add Route</button>
      </div>
    </form>
  );
}

function Exams({ students }) {
  const [examSchedule, setExamSchedule] = useStore("examSchedule", []);
  const [exam, setExam] = useState(EXAMS[1].name);
  const [cls, setCls] = useState("Class 1");
  const [entries, setEntries] = useState(() => SUBJECTS.map((subject) => ({ subject, date: "", time: "" })));
  const [sending, setSending] = useState(false);

  const saved = (Array.isArray(examSchedule) ? examSchedule : []).find((x) => x.exam === exam && x.className === cls);

  function loadSaved() {
    if (!saved) return alert("No saved date sheet for " + exam + ", " + cls + " yet.");
    setEntries(SUBJECTS.map((subject) => {
      const found = (saved.entries || []).find((e) => e.subject === subject);
      return { subject, date: found?.date || "", time: found?.time || "" };
    }));
  }

  function saveDateSheet() {
    const filled = entries.filter((e) => e.date);
    if (!filled.length) return alert("Please enter at least one subject date.");
    const record = { id: saved?.id || Date.now(), exam, className: cls, entries: filled };
    const rest = (Array.isArray(examSchedule) ? examSchedule : []).filter((x) => !(x.exam === exam && x.className === cls));
    setExamSchedule([record, ...rest]);
    alert("Date sheet saved for " + exam + ", " + cls + ".");
  }

  function niceDate(value) {
    const d = new Date(value + "T00:00:00");
    return isNaN(d) ? value : d.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  }

  async function emailDateSheet() {
    const filled = entries.filter((e) => e.date);
    if (!filled.length) return alert("Please enter the subject dates first, then email the date sheet.");
    const classStudents = students.filter((s) => s.className === cls);
    const withEmail = classStudents.filter((s) => s.parentEmail);
    if (!withEmail.length) return alert("No parent email address is saved for " + cls + " students yet.");
    if (!confirm("Email the " + exam + " date sheet to " + withEmail.length + " parents of " + cls + "?")) return;
    setSending(true);
    let sent = 0, queued = 0, failed = 0;
    for (const s of withEmail) {
      const subjectRows = filled.map((e) => [e.subject, niceDate(e.date) + (e.time ? ", " + e.time : "")]);
      const plainLines = subjectRows.map((r) => r[0] + ": " + r[1]).join("\n");
      const status = await sendEmailEvent(
        s.parentEmail,
        s.fatherName,
        "exam_date",
        "Examination Date Sheet - " + exam + ", " + cls + " | A 2 PUBLIC SCHOOL",
        "Namaste " + s.fatherName + ",\n\nThe examination date sheet of " + s.name + " (" + cls + ", Roll No. " + s.rollNo + ") for " + exam + " is given below.\n\n" + plainLines + "\n\nPlease reach school 15 minutes early and bring the admit card and pencil box. For any question, please call or WhatsApp us on 6206919573.\n\nWith regards,\nA 2 PUBLIC SCHOOL\nRaja Bazaar, Bailey Road, Patna-800014",
        {
          intro: "The examination date sheet of your child for " + exam + " (" + cls + ") is given below. Please note the date and time of every subject.",
          rows: [["Student Name", s.name], ["Class", cls], ["Roll Number", s.rollNo], ["Examination", exam], ...subjectRows],
          note: "Please reach school 15 minutes early and bring the admit card and pencil box. For any question, please call or WhatsApp us on 6206919573.",
        }
      );
      if (status === "sent") sent++;
      else if (status === "queued") queued++;
      else failed++;
    }
    setSending(false);
    const withoutEmail = classStudents.length - withEmail.length;
    alert("Date sheet email: " + sent + " sent, " + queued + " queued, " + failed + " failed." + (withoutEmail ? " " + withoutEmail + " students have no parent email address saved." : ""));
  }

  function admitCard() {
    const clsName = prompt("Class (Nursery, KG, Class 1 to 5)?");
    const roll = prompt("Roll Number?");
    if (!clsName || !roll) return;
    const s = students.find((x) => x.className === clsName && String(x.rollNo) === String(roll).trim());
    if (!s) return alert("Student not found.");
    const w = window.open("", "_blank");
    w.document.write(`<html><head><title>Admit Card</title></head><body style="font-family:Arial;padding:30px"><h2>${SCHOOL.name}</h2><p>${SCHOOL.address}</p><hr/><h3>Admit Card</h3><p>Name: ${s.name}</p><p>Class: ${s.className} - ${s.section} | Roll No: ${s.rollNo}</p><p>Father: ${s.fatherName}</p><p>Subjects: Hindi, English, Maths, EVS, Computer</p></body></html>`);
    w.document.close();
    w.print();
  }
  return (
    <div className="space-y-5">
      <div className="card">
        <h3 className="text-[17px] font-extrabold">Exam Management</h3>
        <table className="mt-3 w-full text-left text-sm">
          <thead><tr className="border-b"><th className="py-2">Exam</th><th>Start</th><th>End</th></tr></thead>
          <tbody>{EXAMS.map((x) => <tr key={x.id} className="border-b border-slate-100"><td className="py-2 font-medium">{x.name}</td><td>{x.start || "To be announced"}</td><td>{x.end || "To be announced"}</td></tr>)}</tbody>
        </table>
        <button className="btn-gold mt-3" onClick={admitCard}>Download Admit Card by Roll Number</button>
      </div>

      <div className="card">
        <h3 className="text-[17px] font-extrabold">Examination Date Sheet</h3>
        <p className="mt-1 text-sm text-slate-500">Select the examination and class, enter the date and time of every subject, save it, and email it to parents.</p>
        <div className="mt-3 flex flex-wrap gap-3">
          <select className="input max-w-[220px]" value={exam} onChange={(e) => setExam(e.target.value)}>{EXAMS.map((x) => <option key={x.id}>{x.name}</option>)}</select>
          <select className="input max-w-[180px]" value={cls} onChange={(e) => setCls(e.target.value)}>{CLASSES.map((c) => <option key={c}>{c}</option>)}</select>
          <button className="rounded-full bg-white px-4 py-2 text-sm font-semibold shadow" onClick={loadSaved}>Load Saved Date Sheet</button>
        </div>
        <table className="mt-4 w-full text-left text-sm">
          <thead><tr className="border-b"><th className="py-2">Subject</th><th>Date</th><th>Time</th></tr></thead>
          <tbody>
            {entries.map((e, i) => (
              <tr key={e.subject} className="border-b border-slate-100">
                <td className="py-2 font-medium">{e.subject}</td>
                <td className="py-1 pr-2"><input type="date" className="input max-w-[190px]" value={e.date} onChange={(ev) => setEntries(entries.map((x, j) => j === i ? { ...x, date: ev.target.value } : x))} /></td>
                <td className="py-1"><input type="text" placeholder="9:00 AM" className="input max-w-[140px]" value={e.time} onChange={(ev) => setEntries(entries.map((x, j) => j === i ? { ...x, time: ev.target.value } : x))} /></td>
              </tr>
            ))}
          </tbody>
        </table>
        {saved && <p className="mt-3 text-sm text-emerald-700">A saved date sheet exists for {exam}, {cls} with {(saved.entries || []).length} subjects.</p>}
        <div className="mt-4 flex flex-wrap gap-3">
          <button className="btn-gold" onClick={saveDateSheet}>Save Date Sheet</button>
          <button className="rounded-full bg-emerald-700 px-5 py-2 text-sm font-semibold text-white disabled:opacity-60" disabled={sending} onClick={emailDateSheet}>{sending ? "Sending..." : "Email Date Sheet to Parents"}</button>
        </div>
      </div>
    </div>
  );
}

function Library({ students, issues, setIssues, books, setBooks, refreshMessages }) {
  const [form, setForm] = useState({ bookId: "", studentId: "" });
  function issue(e) {
    e.preventDefault();
    const due = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
    setIssues([{ id: Date.now(), bookId: Number(form.bookId), studentId: Number(form.studentId), due, returned: false }, ...issues]);
    alert("Book issued. Due date: " + due);
  }
  function reminders() {
    const today = new Date().toISOString().slice(0, 10);
    let n = 0;
    issues.filter((i) => !i.returned && i.due < today).forEach((i) => {
      const s = students.find((x) => x.id === i.studentId);
      if (s) { logMessage(s.fatherName, s.parentPhone, "Library Reminder", `The library book due date has passed. Please return the book. - ${SCHOOL.name}`); n++; }
    });
    refreshMessages();
    alert("Due date reminders recorded for " + n + " parents.");
  }
  return (
    <div className="space-y-5">
      <div className="card">
        <h3 className="text-[17px] font-extrabold">Library - Issue a Book</h3>
        {books.length === 0 && <p className="mt-2 text-sm text-slate-500">No books added yet. Add the first book below.</p>}
        <AddBook books={books} setBooks={setBooks} />
        <form onSubmit={issue} className="mt-3 flex flex-wrap gap-3">
          <select className="input max-w-[240px]" value={form.bookId} onChange={(e) => setForm({ ...form, bookId: e.target.value })} required><option value="">Select Book</option>{books.map((b) => <option key={b.id} value={b.id}>{b.title} ({b.copies} copies)</option>)}</select>
          <select className="input max-w-[240px]" value={form.studentId} onChange={(e) => setForm({ ...form, studentId: e.target.value })} required><option value="">Select Student</option>{students.map((s) => <option key={s.id} value={s.id}>{s.name} - {s.className}</option>)}</select>
          <button className="btn-gold" type="submit">Issue Book</button>
          <button type="button" className="btn-green" onClick={reminders}>Send Due Reminders</button>
        </form>
      </div>
      <div className="card">
        <h3 className="text-[17px] font-extrabold">Issue / Return Records</h3>
        {issues.map((i) => {
          const b = books.find((x) => x.id === i.bookId);
          const s = students.find((x) => x.id === i.studentId);
          return (
            <div key={i.id} className="mt-2 flex items-center justify-between border-b border-slate-100 pb-2 text-sm">
              <span>{b?.title} - {s?.name} ({s?.className}) - Due {i.due} - <strong>{i.returned ? "Returned" : "Issued"}</strong></span>
              {!i.returned && <button className="font-semibold text-emerald-700" onClick={() => setIssues(issues.map((x) => (x.id === i.id ? { ...x, returned: true } : x)))}>Mark Returned</button>}
            </div>
          );
        })}
        {issues.length === 0 && <p className="mt-2 text-sm text-slate-500">No books issued yet.</p>}
      </div>
    </div>
  );
}

function AddBook({ books, setBooks }) {
  const [form, setForm] = useState({ title: "", author: "", copies: 1 });
  function add(e) {
    e.preventDefault();
    setBooks([...books, { id: Date.now(), title: form.title, author: form.author, copies: Number(form.copies) || 1 }]);
    setForm({ title: "", author: "", copies: 1 });
  }
  return (
    <form onSubmit={add} className="mt-3 flex flex-wrap gap-3">
      <input className="input max-w-[220px]" placeholder="Book title" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
      <input className="input max-w-[180px]" placeholder="Author" value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} />
      <input className="input max-w-[110px]" type="number" min="1" placeholder="Copies" value={form.copies} onChange={(e) => setForm({ ...form, copies: e.target.value })} />
      <button className="btn-green" type="submit">Add Book</button>
    </form>
  );
}

function Messages({ messages }) {
  return (
    <div className="card">
      <h3 className="text-[17px] font-extrabold">Messages Outbox (WhatsApp / SMS Log)</h3>
      <p className="mt-1 text-sm text-slate-500">
        WhatsApp messages are recorded here; no WhatsApp API is connected yet, so they do not reach phones.
        Automatic email (admission, fees, absent, result) is sent separately to the parent email address.
      </p>
      {messages.map((m) => (
        <div key={m.id} className="mt-3 border-b border-slate-100 pb-2 text-sm">
          <p><strong>{m.type}</strong> - to {m.to} ({m.phone}) - {m.date} {m.time}</p>
          <p className="text-slate-600">{m.text}</p>
          <p className="text-xs text-slate-400">{m.channel}</p>
        </div>
      ))}
      {messages.length === 0 && <p className="mt-2 text-sm text-slate-500">No messages yet.</p>}
    </div>
  );
}

function Leave({ myChildren, refreshMessages }) {
  const [form, setForm] = useState({ studentId: "", from: "", to: "", reason: "" });
  function apply(e) {
    e.preventDefault();
    const s = myChildren.find((x) => String(x.id) === String(form.studentId));
    logMessage("School Office", SCHOOL.phone, "Leave Application", `Leave for ${s?.name} from ${form.from} to ${form.to}: ${form.reason}`);
    refreshMessages();
    alert("Leave application sent to the school office.");
    setForm({ studentId: "", from: "", to: "", reason: "" });
  }
  return (
    <form onSubmit={apply} className="card max-w-xl">
      <h3 className="text-[17px] font-extrabold">Leave Application</h3>
      <div className="mt-3 grid gap-3">
        <select className="input" value={form.studentId} onChange={(e) => setForm({ ...form, studentId: e.target.value })} required><option value="">Select Child</option>{myChildren.map((s) => <option key={s.id} value={s.id}>{s.name} - {s.className}</option>)}</select>
        <div className="flex gap-3"><input type="date" className="input" value={form.from} onChange={(e) => setForm({ ...form, from: e.target.value })} required /><input type="date" className="input" value={form.to} onChange={(e) => setForm({ ...form, to: e.target.value })} required /></div>
        <textarea className="input" rows={2} placeholder="Reason" value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} required />
        <button className="btn-gold max-w-[200px]" type="submit">Send Application</button>
      </div>
    </form>
  );
}
