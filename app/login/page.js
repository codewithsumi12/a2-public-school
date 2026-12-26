"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { fetchCollection } from "../../lib/store";

export default function LoginPage() {
  const router = useRouter();
  const [role, setRole] = useState("parent");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [teachers, setTeachers] = useState([]);
  const [teacherId, setTeacherId] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetchCollection("teachers").then(setTeachers).catch(() => setTeachers([]));
  }, []);

  async function doLogin(e) {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role, password, phone, teacherId }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data.error || "Login failed. Please try again.");
      return;
    }
    localStorage.setItem("a2ps_session", JSON.stringify(data.session));
    router.push("/dashboard");
  }

  return (
    <div className="card mx-auto max-w-md">
      <h1 className="text-2xl font-extrabold text-emerald-900">Login</h1>
      <div className="mt-4 grid grid-cols-4 gap-2">
        {["parent", "student", "teacher", "admin"].map((r) => (
          <button key={r} onClick={() => setRole(r === "student" ? "parent" : r)} className={`rounded-full px-3 py-2 text-sm font-semibold capitalize ${((role === r) || (r === "student" && role === "parent")) ? "bg-emerald-700 text-white" : "bg-slate-100"}`}>
            {r}
          </button>
        ))}
      </div>
      <form onSubmit={doLogin} className="mt-5 space-y-4">
        {role === "admin" && (
          <div><label className="label">Admin Password</label><input type="password" className="input" value={password} onChange={(e) => setPassword(e.target.value)} required /></div>
        )}
        {role === "teacher" && (
          <>
            <div><label className="label">Select Teacher</label>
              <select className="input" value={teacherId} onChange={(e) => setTeacherId(e.target.value)}>
                <option value="">-- Select --</option>
                {teachers.map((t) => <option key={t.id} value={t.id}>{t.name} - {t.subject}</option>)}
              </select>
              {teachers.length === 0 && <p className="mt-1 text-sm text-slate-500">No teachers added yet. The admin adds teachers from the admin dashboard.</p>}
            </div>
            <div><label className="label">Password</label><input type="password" className="input" value={password} onChange={(e) => setPassword(e.target.value)} required /></div>
          </>
        )}
        {role === "parent" && (
          <div>
            <label className="label">Registered Parent Mobile Number</label>
            <input className="input" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="10 digit mobile number" required />
            <p className="mt-2 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">
              Use the mobile number given to the school office at the time of admission.
            </p>
          </div>
        )}
        {error && <p className="text-sm font-medium text-red-600">{error}</p>}
        <button className="btn-gold w-full" type="submit">Login</button>
      </form>
    </div>
  );
}
