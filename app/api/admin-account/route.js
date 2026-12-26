import { NextResponse } from "next/server";
import { getDb } from "../../../lib/db";
import { readToken } from "../../../lib/auth";
import { validPassword } from "../../../lib/parentAuth.mjs";
import { checkAdminPassword, adminAccountFields } from "../../../lib/adminAuth.mjs";

export const dynamic = "force-dynamic";

// Admin changes own password from the dashboard. Only a salted scrypt
// hash is saved in MongoDB (admin_account, single document _id
// "admin"). Plain password and hash are never returned to anyone.

function requireAdmin(req) {
  const session = readToken(req);
  return session && session.role === "admin" ? session : null;
}

// Whether a dashboard password is set (yes/no only, never the hash).
export async function GET(req) {
  if (!requireAdmin(req)) {
    return NextResponse.json({ error: "Only the admin can see this." }, { status: 403 });
  }
  const db = await getDb();
  if (!db) return NextResponse.json({ error: "Database is not connected yet." }, { status: 503 });
  const account = await db.collection("admin_account").findOne(
    { _id: "admin" },
    { projection: { passwordSetAt: 1 } }
  );
  return NextResponse.json({
    passwordSet: Boolean(account),
    passwordSetAt: account?.passwordSetAt || null,
  });
}

// Change password: valid current password (dashboard password, or the
// Vercel ADMIN_PASSWORD before the first dashboard change / after it
// was changed in Vercel) + admin session required.
export async function PUT(req) {
  if (!requireAdmin(req)) {
    return NextResponse.json({ error: "Please login as admin first." }, { status: 403 });
  }
  const { currentPassword, newPassword } = await req.json().catch(() => ({}));
  if (!validPassword(newPassword)) {
    return NextResponse.json({ error: "New password must be at least 8 characters." }, { status: 400 });
  }
  const db = await getDb();
  if (!db) return NextResponse.json({ error: "Database is not connected yet." }, { status: 503 });
  const account = await db.collection("admin_account").findOne({ _id: "admin" });
  if (account?.lockedUntil && new Date(account.lockedUntil).getTime() > Date.now()) {
    return NextResponse.json(
      { error: "Too many wrong attempts. Please wait 15 minutes and try again." },
      { status: 429 }
    );
  }
  const check = checkAdminPassword(currentPassword, process.env.ADMIN_PASSWORD, account);
  if (!check.ok) {
    if (account) {
      const failures = (account.failedLogins || 0) + 1;
      await db.collection("admin_account").updateOne(
        { _id: "admin" },
        {
          $set: {
            failedLogins: failures >= 5 ? 0 : failures,
            lockedUntil: failures >= 5 ? new Date(Date.now() + 15 * 60 * 1000) : null,
          },
        }
      );
    }
    return NextResponse.json({ error: "Current password is wrong." }, { status: 401 });
  }
  await db.collection("admin_account").updateOne(
    { _id: "admin" },
    { $set: adminAccountFields(newPassword, process.env.ADMIN_PASSWORD) },
    { upsert: true }
  );
  return NextResponse.json({
    ok: true,
    message:
      "Admin password has been changed. From now on, login with this new password. The old Vercel password will not work unless it is changed in Vercel and redeployed.",
  });
}
