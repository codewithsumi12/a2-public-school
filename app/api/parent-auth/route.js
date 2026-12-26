import { NextResponse } from "next/server";
import { getDb } from "../../../lib/db";
import { sendSchoolEmail } from "../../../lib/email";
import {
  normalizePhone,
  normalizeEmail,
  validPassword,
  hashPassword,
  makeOtp,
  hashOtp,
  verifyOtp,
  otpExpired,
  OTP_TTL_MS,
  OTP_MAX_ATTEMPTS,
  OTP_RESEND_MS,
} from "../../../lib/parentAuth.mjs";

export const dynamic = "force-dynamic";

// Same reply whether the details match or not, so nobody can check
// which mobile numbers / emails are registered with the school.
const GENERIC_OTP_REPLY =
  "If the mobile number and email match our school records, a 6 digit verification code has been sent to that email. It is valid for 10 minutes. Please also check the Spam folder.";

async function matchingStudents(db, phone, email) {
  const students = await db.collection("students").find({}).toArray();
  return students.filter(
    (s) => normalizePhone(s.parentPhone) === phone && normalizeEmail(s.parentEmail) === email
  );
}

export async function POST(req) {
  const body = await req.json().catch(() => ({}));
  const action = body.action;
  const phone = normalizePhone(body.phone);
  const email = normalizeEmail(body.email);

  const db = await getDb();
  if (!db) {
    return NextResponse.json(
      { error: "Database is not connected yet. Add MONGODB_URI in Vercel Environment Variables and redeploy." },
      { status: 503 }
    );
  }
  if (phone.length !== 10 || !email.includes("@")) {
    return NextResponse.json(
      { error: "Enter your registered 10 digit mobile number and parent email." },
      { status: 400 }
    );
  }

  if (action === "request-otp") {
    if (!process.env.BREVO_API_KEY) {
      return NextResponse.json(
        { error: "Email service is not connected yet. Please contact the school office on 6206919573." },
        { status: 503 }
      );
    }
    const students = await matchingStudents(db, phone, email);
    if (students.length > 0) {
      const otps = db.collection("parent_otps");
      const existing = await otps.findOne({ _id: phone });
      const lastSent = existing?.sentAt ? new Date(existing.sentAt).getTime() : 0;
      if (Date.now() - lastSent >= OTP_RESEND_MS) {
        const otp = makeOtp();
        await otps.replaceOne(
          { _id: phone },
          {
            _id: phone,
            phone,
            email,
            otpHash: hashOtp(phone, otp),
            attempts: 0,
            sentAt: new Date(),
            expiresAt: new Date(Date.now() + OTP_TTL_MS),
          },
          { upsert: true }
        );
        await sendSchoolEmail({
          to: email,
          toName: students[0].fatherName || "Parent",
          type: "parent_otp",
          privateBody: true,
          subject: "Your Verification Code | A 2 PUBLIC SCHOOL",
          intro:
            "You asked to set or reset your parent login password on the A 2 PUBLIC SCHOOL website. Your verification code is given below.",
          rows: [["Verification Code", otp], ["Valid For", "10 minutes"]],
          note: "Never share this code with anyone. The school office will never ask for this code or your password. If you did not ask for this code, please ignore this email.",
        });
      }
    }
    return NextResponse.json({ ok: true, message: GENERIC_OTP_REPLY });
  }

  if (action === "set-password") {
    const { otp, password, confirmPassword } = body;
    if (!validPassword(password)) {
      return NextResponse.json({ error: "Password must be at least 8 characters long." }, { status: 400 });
    }
    if (password !== confirmPassword) {
      return NextResponse.json({ error: "Both passwords do not match. Please type the same password twice." }, { status: 400 });
    }
    const students = await matchingStudents(db, phone, email);
    const otps = db.collection("parent_otps");
    const record = await otps.findOne({ _id: phone });
    const badCode = () =>
      NextResponse.json(
        { error: "Verification code is wrong or has expired. Please ask for a new code and try again." },
        { status: 401 }
      );
    if (students.length === 0 || !record || record.email !== email || otpExpired(record.expiresAt)) {
      if (record && otpExpired(record.expiresAt)) await otps.deleteOne({ _id: phone });
      return badCode();
    }
    if ((record.attempts || 0) >= OTP_MAX_ATTEMPTS) {
      await otps.deleteOne({ _id: phone });
      return badCode();
    }
    if (!verifyOtp(phone, otp, record.otpHash)) {
      await otps.updateOne({ _id: phone }, { $inc: { attempts: 1 } });
      return badCode();
    }
    await db.collection("parent_accounts").replaceOne(
      { _id: phone },
      {
        _id: phone,
        phone,
        email,
        passwordHash: hashPassword(password),
        failedLogins: 0,
        lockedUntil: null,
        passwordSetAt: new Date(),
        updatedAt: new Date(),
      },
      { upsert: true }
    );
    await otps.deleteOne({ _id: phone });
    return NextResponse.json({
      ok: true,
      message: "Your password has been saved. Now login with your mobile number and this password.",
    });
  }

  return NextResponse.json({ error: "Unknown request." }, { status: 400 });
}
