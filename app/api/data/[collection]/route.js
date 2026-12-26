import { NextResponse } from "next/server";
import { getDb, COLLECTIONS } from "../../../../lib/db";
import { readToken } from "../../../../lib/auth";
import { sendSchoolEmail } from "../../../../lib/email";

export const dynamic = "force-dynamic";

const PUBLIC_READ = ["notices", "settings", "feeStructure", "teachers"];

function setupError() {
  return NextResponse.json(
    { error: "Database is not connected yet. Add MONGODB_URI in Vercel Environment Variables (or .env.local) and redeploy." },
    { status: 503 }
  );
}

export async function GET(req, { params }) {
  const name = COLLECTIONS[params.collection];
  if (!name) return NextResponse.json({ error: "Unknown collection" }, { status: 404 });
  if (!PUBLIC_READ.includes(params.collection) && !readToken(req)) {
    return NextResponse.json({ error: "Please login first." }, { status: 401 });
  }
  const db = await getDb();
  if (!db) return setupError();
  if (params.collection === "attendance") {
    const doc = await db.collection(name).findOne({ _id: "attendance" });
    return NextResponse.json(doc ? doc.data : {});
  }
  const rows = await db.collection(name).find({}).toArray();
  return NextResponse.json(rows.map(({ _id, ...rest }) => rest));
}

export async function PUT(req, { params }) {
  const name = COLLECTIONS[params.collection];
  if (!name) return NextResponse.json({ error: "Unknown collection" }, { status: 404 });
  const session = readToken(req);
  if (!session) return NextResponse.json({ error: "Please login first." }, { status: 401 });
  const db = await getDb();
  if (!db) return setupError();
  const body = await req.json();
  if (params.collection === "attendance") {
    await db.collection(name).replaceOne({ _id: "attendance" }, { _id: "attendance", data: body }, { upsert: true });
    return NextResponse.json({ ok: true });
  }
  if (!Array.isArray(body)) return NextResponse.json({ error: "Expected a list." }, { status: 400 });
  const col = db.collection(name);
  await col.deleteMany({});
  if (body.length) await col.insertMany(body.map((row) => ({ ...row })));
  return NextResponse.json({ ok: true, count: body.length });
}

// Append one record (used by the public admission form)
export async function POST(req, { params }) {
  const name = COLLECTIONS[params.collection];
  if (!name) return NextResponse.json({ error: "Unknown collection" }, { status: 404 });
  if (params.collection !== "admissions" && !readToken(req)) {
    return NextResponse.json({ error: "Please login first." }, { status: 401 });
  }
  const db = await getDb();
  if (!db) return setupError();
  const body = await req.json();
  await db.collection(name).insertOne({ ...body });
  if (params.collection === "admissions") {
    await sendSchoolEmail({
      to: body.parentEmail,
      toName: body.parentName,
      type: "admission_received",
      subject: "Admission Application Received - " + body.studentName + " | A 2 PUBLIC SCHOOL",
      intro: "Thank you for applying for admission at A 2 PUBLIC SCHOOL. Your application has been received successfully.",
      rows: [
        ["Student Name", body.studentName],
        ["Class", body.className],
        ["Application Number", body.appNo],
        ["Parent / Guardian", body.parentName],
        ["Mobile Number", body.mobile],
      ],
      note: "Our school office will verify the application and inform you about the next step. Please keep the Application Number safe.",
    });
  }
  return NextResponse.json({ ok: true });
}
