import { NextResponse } from "next/server";
import { sendSchoolEmail } from "../../../lib/email";
import { readToken } from "../../../lib/auth";

export const dynamic = "force-dynamic";

// Automatic email triggers from the dashboard:
// admission confirmed, fee reminder, fee receipt, absent alert, result.
export async function POST(req) {
  if (!readToken(req)) return NextResponse.json({ error: "Please login first." }, { status: 401 });
  const { to, toName, subject, text, type, intro, rows, note } = await req.json();
  const entry = await sendSchoolEmail({ to, toName, subject, text, type, intro, rows, note });
  return NextResponse.json({ ok: true, status: entry.status });
}
