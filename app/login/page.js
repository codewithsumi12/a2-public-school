"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { fetchCollection } from "../../lib/store";

export default function LoginPage() {
  const router = useRouter();
  const [role, setRole] = useState("parent");
  const [parentMode, setParentMode] = useState("login"); // login | set | forgot
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [teachers, setTeachers] = useState([]);
  const [teacherId, setTeacherId] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetchCollection("teachers").then(setTeachers).catch(() => setTeachers([]));
  }, []);

  function switchParentMode(mode) {
    setParentMode(mode);
    setError("");
    setMessage("");
    setOtp("");
    setOtpSent(false);
    setPassword("");
    setConfirmPassword("");
  }

  async function doLogin(e) {
    e.preventDefault();
    setError("");
    setMessage("");
    setBusy(true);
    const res = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role, password, phone, teacherId }),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) {
      setError(data.error || "Login failed. Please try again.");
      return;
    }
    localStorage.setItem("a2ps_session", JSON.stringify(data.session));
    router.push("/dashboard");
  }

  async function requestOtp(e) {
    e.preventDefault();
    setError("");
    setMessage("");
    setBusy(true);
    const res = await fetch("/api/parent-auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "request-otp", phone, email }),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) {
      setError(data.error || "Could not send the verification code. Please try again.");
      return;
    }
    setOtpSent(true);
    setMessage(data.message);
  }

  async function setNewPassword(e) {
    e.preventDefault();
    setError("");
    setMessage("");
    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Both passwords do not match. Please type the same password twice.");
      return;
    }
    setBusy(true);
    const res = await fetch("/api/parent-auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "set-password", phone, email, otp, password, confirmPassword }),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) {
      setError(data.error || "Could not save the password. Please try again.");
      return;
    }
    switchParentMode("login");
    setMessage(data.message);
  }

  const parentTitle =
    parentMode === "login" ? "Parent Login" : parentMode === "set" ? "Set Your Password" : "Forgot Password";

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

      {role === "parent" && parentMode !== "login" ? (
        <form onSubmit={otpSent ? setNewPassword : requestOtp} className="mt-5 space-y-4">
          <h2 className="text-lg font-bold text-emerald-900">{parentTitle}</h2>
          <p className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">
            {parentMode === "set"
              ? "First time here? Set your own password in 3 steps: 1) Enter the mobile number and email given to the school office. 2) We email you a 6 digit verification code. 3) Enter the code and choose your password. After that, login needs your mobile number and password."
              : "Enter the mobile number and email given to the school office. We will email you a 6 digit verification code, then you can choose a new password."}
          </p>
          <div>
            <label className="label">Registered Parent Mobile Number</label>
            <input className="input" inputMode="numeric" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="10 digit mobile number" required />
          </div>
          <div>
            <label className="label">Parent Email</label>
            <input className="input" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email given to the school office" required />
          </div>
          {otpSent && (
            <>
              <div>
                <label className="label">Verification Code (from email)</label>
                <input className="input" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))} placeholder="6 digit code" required />
              </div>
              <div>
                <label className="label">New Password (at least 8 characters)</label>
                <input type="password" autoComplete="new-password" className="input" value={password} onChange={(e) => setPassword(e.target.value)} required />
              </div>
              <div>
                <label className="label">Type the Same Password Again</label>
                <input type="password" autoComplete="new-password" className="input" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required />
              </div>
            </>
          )}
          {message && <p className="rounded-lg bg-emerald-50 p-3 text-sm font-medium text-emerald-800">{message}</p>}
          {error && <p className="text-sm font-medium text-red-600">{error}</p>}
          <button className="btn-gold w-full" type="submit" disabled={busy}>
            {busy ? "Please wait..." : otpSent ? "Save Password" : "Send Verification Code to My Email"}
          </button>
          {otpSent && (
            <button type="button" className="w-full text-sm font-semibold text-emerald-700" onClick={requestOtp}>
              Code did not come? Send again
            </button>
          )}
          <button type="button" className="w-full text-sm font-semibold text-slate-600" onClick={() => switchParentMode("login")}>
            Back to Parent Login
          </button>
        </form>
      ) : (
        <form onSubmit={doLogin} className="mt-5 space-y-4">
          {role === "admin" && (
            <div><label className="label">Admin Password</label><input type="password" autoComplete="current-password" className="input" value={password} onChange={(e) => setPassword(e.target.value)} required /></div>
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
              <div><label className="label">Password</label><input type="password" autoComplete="current-password" className="input" value={password} onChange={(e) => setPassword(e.target.value)} required /></div>
            </>
          )}
          {role === "parent" && (
            <>
              <div>
                <label className="label">Registered Parent Mobile Number</label>
                <input className="input" inputMode="numeric" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="10 digit mobile number" required />
              </div>
              <div>
                <label className="label">Password</label>
                <input type="password" autoComplete="current-password" className="input" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Your password" required />
                <p className="mt-2 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">
                  For your child&apos;s safety, login opens only with your mobile number and your own password. Never share your password with anyone.
                </p>
              </div>
            </>
          )}
          {message && <p className="rounded-lg bg-emerald-50 p-3 text-sm font-medium text-emerald-800">{message}</p>}
          {error && <p className="text-sm font-medium text-red-600">{error}</p>}
          <button className="btn-gold w-full" type="submit" disabled={busy}>{busy ? "Please wait..." : "Login"}</button>
          {role === "parent" && (
            <div className="space-y-2 text-center">
              <button type="button" className="block w-full text-sm font-semibold text-emerald-700" onClick={() => switchParentMode("set")}>
                First time? Set your password
              </button>
              <button type="button" className="block w-full text-sm font-semibold text-slate-600" onClick={() => switchParentMode("forgot")}>
                Forgot password?
              </button>
            </div>
          )}
        </form>
      )}
    </div>
  );
}
