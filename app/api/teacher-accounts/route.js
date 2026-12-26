import { NextResponse } from "next/server";
import { getDb } from "../../../lib/db";
import { readToken } from "../../../lib/auth";
import { hashPassword, verifyPassword, validPassword } from "../../../lib/parentAuth.mjs";

export const dynamic = "force-dynamic";

// Per-teacher passwords. Stored only as salted scrypt hashes in
// teacher_accounts, keyed by teacher id. Passwords and hashes are
// never returned to anyone, including the admin.

function normalizeName(value) {
  return String(value || "").trim().toLowerCase().replace(/\s+/g, " ");
}

// Admin only: password-set yes/no per teacher id.
export async function GET(req) {
  const session = readToken(req);
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Only the admin can see this." }, { status: 403 });
  }
  const db = await getDb();
  if (!db) return NextResponse.json({ error: "Database is not connected yet." }, { status: 503 });
  const accounts = await db
    .collection("teacher_accounts")
    .find({}, { projection: { teacherId: 1, passwordSetAt: 1 } })
    .toArray();
  return NextResponse.json(
    accounts.map((a) => ({ teacherId: a.teacherId, passwordSet: true, passwordSetAt: a.passwordSetAt || null }))
  );
}

// Admin sets (or resets) one teacher's own password.
export async function POST(req) {
  const session = readToken(req);
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Only the admin can do this." }, { status: 403 });
  }
  const { teacherId, password } = await req.json().catch(() => ({}));
  if (!validPassword(password)) {
    return NextResponse.json({ error: "Password must be at least 8 characters." }, { status: 400 });
  }
  const db = await getDb();
  if (!db) return NextResponse.json({ error: "Database is not connected yet." }, { status: 503 });
  const teachers = await db.collection("teachers").find({}).toArray();
  const teacher = teachers.find((t) => String(t.id) === String(teacherId));
  if (!teacher) return NextResponse.json({ error: "Teacher not found. Save the teacher first, then set the password." }, { status: 404 });
  await db.collection("teacher_accounts").updateOne(
    { _id: String(teacher.id) },
    {
      $set: {
        teacherId: teacher.id,
        name: teacher.name,
        normalizedName: normalizeName(teacher.name),
        passwordHash: hashPassword(password),
        passwordSetAt: new Date(),
        failedLogins: 0,
        lockedUntil: null,
      },
    },
    { upsert: true }
  );
  return NextResponse.json({
    ok: true,
    message: "Password set for " + teacher.name + ". Please tell this password to the teacher. The shared teacher password will no longer work for this teacher.",
  });
}

// Teacher changes own password after login (current + new).
export async function PUT(req) {
  const session = readToken(req);
  if (!session || session.role !== "teacher" || session.teacherId === undefined) {
    return NextResponse.json({ error: "Please login as a teacher first." }, { status: 403 });
  }
  const { currentPassword, newPassword } = await req.json().catch(() => ({}));
  if (!validPassword(newPassword)) {
    return NextResponse.json({ error: "New password must be at least 8 characters." }, { status: 400 });
  }
  const db = await getDb();
  if (!db) return NextResponse.json({ error: "Database is not connected yet." }, { status: 503 });
  const account = await db.collection("teacher_accounts").findOne({ _id: String(session.teacherId) });
  if (!account) {
    return NextResponse.json(
      { error: "Your own password is not set yet. Please ask the school admin to set your password." },
      { status: 400 }
    );
  }
  if (!verifyPassword(currentPassword, account.passwordHash)) {
    return NextResponse.json({ error: "Current password is wrong." }, { status: 401 });
  }
  await db.collection("teacher_accounts").updateOne(
    { _id: String(session.teacherId) },
    { $set: { passwordHash: hashPassword(newPassword), passwordSetAt: new Date(), failedLogins: 0, lockedUntil: null } }
  );
  return NextResponse.json({ ok: true, message: "Your password has been changed." });
}

// Admin removes a teacher's own password. After removal the teacher
// falls back to the shared TEACHER_PASSWORD until admin sets a new one.
export async function DELETE(req) {
  const session = readToken(req);
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Only the admin can do this." }, { status: 403 });
  }
  const teacherId = new URL(req.url).searchParams.get("teacherId");
  if (!teacherId) return NextResponse.json({ error: "Teacher id is missing." }, { status: 400 });
  const db = await getDb();
  if (!db) return NextResponse.json({ error: "Database is not connected yet." }, { status: 503 });
  await db.collection("teacher_accounts").deleteOne({ _id: String(teacherId) });
  return NextResponse.json({
    ok: true,
    message: "Teacher password removed. This teacher will use the shared teacher password until you set a new own password.",
  });
}
