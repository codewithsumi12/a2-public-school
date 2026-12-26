import { NextResponse } from "next/server";
import { getDb } from "../../../lib/db";
import { makeToken } from "../../../lib/auth";

export const dynamic = "force-dynamic";

export async function POST(req) {
  const { role, password, phone, teacherId } = await req.json();
  let session = null;

  if (role === "admin") {
    const expected = process.env.ADMIN_PASSWORD;
    if (!expected) {
      return NextResponse.json({ error: "Admin password is not set. Add ADMIN_PASSWORD in Vercel Environment Variables." }, { status: 503 });
    }
    if (password !== expected) return NextResponse.json({ error: "Wrong password." }, { status: 401 });
    session = { role: "admin", name: "School Admin" };
  } else if (role === "teacher") {
    const expected = process.env.TEACHER_PASSWORD;
    if (!expected) {
      return NextResponse.json({ error: "Teacher password is not set. Add TEACHER_PASSWORD in Vercel Environment Variables." }, { status: 503 });
    }
    if (password !== expected) return NextResponse.json({ error: "Wrong password." }, { status: 401 });
    const db = await getDb();
    if (!db) return NextResponse.json({ error: "Database is not connected yet. Add MONGODB_URI and redeploy." }, { status: 503 });
    const teachers = await db.collection("teachers").find({}).toArray();
    const t = teachers.find((x) => String(x.id) === String(teacherId));
    if (!t) return NextResponse.json({ error: "Please select your name from the teacher list. If the list is empty, the admin must add teachers first." }, { status: 400 });
    session = { role: "teacher", name: t.name, teacherId: t.id };
  } else {
    // Parent / student: registered parent mobile number
    const clean = String(phone || "").replace(/\D/g, "").slice(-10);
    if (clean.length !== 10) return NextResponse.json({ error: "Enter a correct 10 digit mobile number." }, { status: 400 });
    const db = await getDb();
    if (!db) return NextResponse.json({ error: "Database is not connected yet. Add MONGODB_URI and redeploy." }, { status: 503 });
    const students = await db.collection("students").find({ parentPhone: clean }).toArray();
    if (students.length === 0) {
      return NextResponse.json({ error: "This mobile number is not registered with any student. Please use the number given to the school office." }, { status: 401 });
    }
    session = {
      role: "parent",
      name: students[0].fatherName || "Parent",
      phone: clean,
      studentIds: students.map((s) => s.id),
    };
  }

  const res = NextResponse.json({ ok: true, session });
  res.cookies.set("a2ps_auth", makeToken(session), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set("a2ps_auth", "", { path: "/", maxAge: 0 });
  return res;
}
