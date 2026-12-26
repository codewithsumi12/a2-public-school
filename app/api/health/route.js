import { NextResponse } from "next/server";
import { dbConfigured } from "../../../lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({
    database: dbConfigured(),
    email: Boolean(process.env.BREVO_API_KEY),
  });
}
