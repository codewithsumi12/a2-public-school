import { NextResponse } from "next/server";
import { getDb } from "../../../lib/db";
import { readToken } from "../../../lib/auth";
import { normalizePhone } from "../../../lib/parentAuth.mjs";

export const dynamic = "force-dynamic";

// Admin only. Returns password-set yes/no per parent mobile number.
// Passwords and hashes are never returned to anyone.
export async function GET(req) {
  const session = readToken(req);
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Only the admin can see this." }, { status: 403 });
  }
  const db = await getDb();
  if (!db) return NextResponse.json({ error: "Database is not connected yet." }, { status: 503 });
  const accounts = await db
    .collection("parent_accounts")
    .find({}, { projection: { phone: 1, passwordSetAt: 1 } })
    .toArray();
  return NextResponse.json(
    accounts.map((a) => ({ phone: a.phone, passwordSet: true, passwordSetAt: a.passwordSetAt || null }))
  );
}

// Admin removes a parent account so the parent can set a password again.
export async function DELETE(req) {
  const session = readToken(req);
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Only the admin can do this." }, { status: 403 });
  }
  const phone = normalizePhone(new URL(req.url).searchParams.get("phone"));
  if (phone.length !== 10) {
    return NextResponse.json({ error: "Enter a correct 10 digit mobile number." }, { status: 400 });
  }
  const db = await getDb();
  if (!db) return NextResponse.json({ error: "Database is not connected yet." }, { status: 503 });
  await db.collection("parent_accounts").deleteOne({ _id: phone });
  await db.collection("parent_otps").deleteOne({ _id: phone });
  return NextResponse.json({
    ok: true,
    message: "Parent password removed. The parent can now set a new password from the Login page.",
  });
}
