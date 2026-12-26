import { NextResponse } from "next/server";
import { getDb } from "../../../lib/db";
import { makeToken, sessionCookie } from "../../../lib/auth";
import {
  normalizePhone,
  verifyPassword,
  LOGIN_MAX_FAILURES,
  LOGIN_LOCK_MS,
  hashPassword,
} from "../../../lib/parentAuth.mjs";
import { checkAdminPassword } from "../../../lib/adminAuth.mjs";

export const dynamic = "force-dynamic";

export async function POST(req) {
  const { role, password, phone, teacherName } = await req.json();
  let session = null;

  if (role === "admin") {
    // Dashboard-set password (hashed in admin_account) takes priority.
    // Before it is set, the Vercel ADMIN_PASSWORD is the login. If the
    // owner changes ADMIN_PASSWORD in Vercel and redeploys, the new
    // Vercel password is accepted once and the dashboard password is
    // cleared, so the Vercel route always works as recovery.
    const envPassword = process.env.ADMIN_PASSWORD;
    const db = await getDb();
    const account = db ? await db.collection("admin_account").findOne({ _id: "admin" }) : null;
    if (!account && !envPassword) {
      return NextResponse.json({ error: "Admin password is not set. Add ADMIN_PASSWORD in Vercel Environment Variables." }, { status: 503 });
    }
    if (account?.lockedUntil && new Date(account.lockedUntil).getTime() > Date.now()) {
      return NextResponse.json(
        { error: "Too many wrong attempts. Please wait 15 minutes and try again." },
        { status: 429 }
      );
    }
    const check = checkAdminPassword(password, envPassword, account);
    if (!check.ok) {
      if (account && db) {
        const failures = (account.failedLogins || 0) + 1;
        await db.collection("admin_account").updateOne(
          { _id: "admin" },
          {
            $set: {
              failedLogins: failures >= LOGIN_MAX_FAILURES ? 0 : failures,
              lockedUntil: failures >= LOGIN_MAX_FAILURES ? new Date(Date.now() + LOGIN_LOCK_MS) : null,
            },
          }
        );
      }
      return NextResponse.json({ error: "Wrong password." }, { status: 401 });
    }
    if (account && db) {
      if (check.clearAccount) {
        await db.collection("admin_account").deleteOne({ _id: "admin" });
      } else {
        const set = { failedLogins: 0, lockedUntil: null, lastLoginAt: new Date() };
        if (check.refreshEnvHash && envPassword) set.envPasswordHash = hashPassword(envPassword);
        await db.collection("admin_account").updateOne({ _id: "admin" }, { $set: set });
      }
    }
    session = { role: "admin", name: "School Admin" };
  } else if (role === "teacher") {
    // Each teacher can have an own password set by the admin (stored
    // hashed in teacher_accounts). Once a teacher has an own password,
    // the shared TEACHER_PASSWORD no longer works for that teacher.
    // Teachers without an own password can still use the shared one.
    const db = await getDb();
    if (!db) return NextResponse.json({ error: "Database is not connected yet. Add MONGODB_URI and redeploy." }, { status: 503 });
    const teachers = await db.collection("teachers").find({}).toArray();
    const cleanName = String(teacherName || "").trim().toLowerCase().replace(/\s+/g, " ");
    const t = teachers.find((x) => String(x.name || "").trim().toLowerCase().replace(/\s+/g, " ") === cleanName);
    const wrong = () =>
      NextResponse.json(
        { error: "Name or password is wrong. Please type your name exactly as given to the school office." },
        { status: 401 }
      );
    if (!t || !password) return wrong();
    const account = await db.collection("teacher_accounts").findOne({ _id: String(t.id) });
    if (account) {
      if (account.lockedUntil && new Date(account.lockedUntil).getTime() > Date.now()) {
        return NextResponse.json(
          { error: "Too many wrong attempts. Please wait 15 minutes, or ask the school admin to reset your password." },
          { status: 429 }
        );
      }
      if (!verifyPassword(password, account.passwordHash)) {
        const failures = (account.failedLogins || 0) + 1;
        await db.collection("teacher_accounts").updateOne(
          { _id: String(t.id) },
          {
            $set: {
              failedLogins: failures >= LOGIN_MAX_FAILURES ? 0 : failures,
              lockedUntil: failures >= LOGIN_MAX_FAILURES ? new Date(Date.now() + LOGIN_LOCK_MS) : null,
            },
          }
        );
        return wrong();
      }
      await db.collection("teacher_accounts").updateOne(
        { _id: String(t.id) },
        { $set: { failedLogins: 0, lockedUntil: null, lastLoginAt: new Date() } }
      );
    } else {
      const expected = process.env.TEACHER_PASSWORD;
      if (!expected) {
        return NextResponse.json({ error: "Teacher password is not set. Ask the admin to set your password, or add TEACHER_PASSWORD in Vercel Environment Variables." }, { status: 503 });
      }
      if (password !== expected) return wrong();
    }
    session = { role: "teacher", name: t.name, teacherId: t.id };
  } else {
    // Parent / student: registered mobile number + the password the
    // parent set themselves. Mobile number alone never opens login.
    const clean = normalizePhone(phone);
    if (clean.length !== 10 || !password) {
      return NextResponse.json({ error: "Enter your registered mobile number and password." }, { status: 400 });
    }
    const db = await getDb();
    if (!db) return NextResponse.json({ error: "Database is not connected yet. Add MONGODB_URI and redeploy." }, { status: 503 });
    const account = await db.collection("parent_accounts").findOne({ _id: clean });
    const wrong = () =>
      NextResponse.json(
        { error: "Mobile number or password is wrong. First time here? Tap \"First time? Set your password\" below. Forgot your password? Tap \"Forgot password?\"." },
        { status: 401 }
      );
    if (!account) return wrong();
    if (account.lockedUntil && new Date(account.lockedUntil).getTime() > Date.now()) {
      return NextResponse.json(
        { error: "Too many wrong attempts. Please wait 15 minutes, or use \"Forgot password?\" to set a new password." },
        { status: 429 }
      );
    }
    if (!verifyPassword(password, account.passwordHash)) {
      const failures = (account.failedLogins || 0) + 1;
      await db.collection("parent_accounts").updateOne(
        { _id: clean },
        {
          $set: {
            failedLogins: failures >= LOGIN_MAX_FAILURES ? 0 : failures,
            lockedUntil: failures >= LOGIN_MAX_FAILURES ? new Date(Date.now() + LOGIN_LOCK_MS) : null,
          },
        }
      );
      return wrong();
    }
    const students = (await db.collection("students").find({}).toArray()).filter(
      (s) => normalizePhone(s.parentPhone) === clean
    );
    if (students.length === 0) return wrong();
    await db.collection("parent_accounts").updateOne(
      { _id: clean },
      { $set: { failedLogins: 0, lockedUntil: null, lastLoginAt: new Date() } }
    );
    session = {
      role: "parent",
      name: students[0].fatherName || "Parent",
      phone: clean,
      studentIds: students.map((s) => s.id),
    };
  }

  const res = NextResponse.json({ ok: true, session });
  res.cookies.set("a2ps_auth", makeToken(session), sessionCookie(session));
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set("a2ps_auth", "", { path: "/", maxAge: 0 });
  return res;
}
