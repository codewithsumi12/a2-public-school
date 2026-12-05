"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { load } from "../../lib/store";

export default function LoginPage() {
  const router = useRouter();
  const [role, setRole] = useState("parent");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [teachers, setTeachers] = useState([]);
  const [teacherId, setTeacherId] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    setTeachers(load("teachers"));
  }, []);

  function doLogin(e) {
    e.preventDefault();
    setError("");
    if (role === "admin") {
      if (password === "admin123") {
        localStorage.setItem("a2ps_session", JSON.stringify({ role: "admin", name: "School Admin" }));
        router.push("/dashboard");
      } else setError("Wrong password. Demo admin password is admin123.");
      return;
    }
    if (role === "teacher") {
      if (password !== "teacher123") {
        setError("Wrong password. Demo teacher password is teacher123.");
        return;
      }
      const t = teachers.find((x) => String(x.id) === String(teacherId)) || teachers[0];
      localStorage.setItem("a2ps_session", JSON.stringify({ role: "teacher", name: t.name, teacherId: t.id }));
      router.push("/dashboard");
      return;
    }
    // Parent / Student: phone number of a student + demo OTP 1234
    const clean = phone.replace(/\D/g, "").slice(-10);
    const students = load("students").filter((s) => s.parentPhone === clean);
    if (students.length === 0) {
      setError("This mobile number is not registered with any student. Use a parent number from the demo data, for example 9862001000-series numbers in Admin > Students, or the number you used in admission.");
      return;
    }
    if (otp !== "1234") {
      setError("Wrong OTP. Demo OTP is 1234.");
      return;
    }
    localStorage.setItem("a2ps_session", JSON.stringify({ role: "parent", name: students[0].fatherName || "Parent", phone: clean, studentIds: students.map((s) => s.id) }));
    router.push("/dashboard");
  }

  return (
    <div className="card mx-auto max-w-md">
      <h1 className="text-2xl font-extrabold text-emerald-900">Login</h1>
      <div className="mt-4 grid grid-cols-4 gap-2">
        {["parent", "student", "teacher", "admin"].map((r) => (
          <button key={r} onClick={() => { setRole(r === "student" ? "parent" : r); }} className={`rounded-full px-3 py-2 text-sm font-semibold capitalize ${((role === r) || (r === "student" && role === "parent")) ? "bg-emerald-700 text-white" : "bg-slate-100"}`}>
            {r}
          </button>
        ))}
      </div>
      <form onSubmit={doLogin} className="mt-5 space-y-4">
        {role === "admin" && (
          <div><label className="label">Admin Password (Demo: admin123)</label><input type="password" className="input" value={password} onChange={(e) => setPassword(e.target.value)} required /></div>
        )}
        {role === "teacher" && (
          <>
            <div><label className="label">Select Teacher</label>
              <select className="input" value={teacherId} onChange={(e) => setTeacherId(e.target.value)}>
                <option value="">-- Select --</option>
                {teachers.map((t) => <option key={t.id} value={t.id}>{t.name} - {t.subject}</option>)}
              </select>
            </div>
            <div><label className="label">Password (Demo: teacher123)</label><input type="password" className="input" value={password} onChange={(e) => setPassword(e.target.value)} required /></div>
          </>
        )}
        {role === "parent" && (
          <>
            <div><label className="label">Registered Parent Mobile Number</label><input className="input" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="10 digit mobile number" required /></div>
            <div><label className="label">OTP (Demo OTP: 1234)</label><input className="input" value={otp} onChange={(e) => setOtp(e.target.value)} placeholder="Enter OTP" required /></div>
            <p className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">
              Demo Parent: use any parent phone from the demo students (Admin &gt; Students list), OTP 1234.
              A real OTP on the phone needs an SMS/WhatsApp API, which is not connected yet.
            </p>
          </>
        )}
        {error && <p className="text-sm font-medium text-red-600">{error}</p>}
        <button className="btn-gold w-full" type="submit">Login</button>
      </form>
    </div>
  );
}
