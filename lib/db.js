// Server-only MongoDB helper. Connection string comes from the
// MONGODB_URI environment variable (set in Vercel / .env.local).
import { MongoClient } from "mongodb";

let clientPromise = null;

export function dbConfigured() {
  return Boolean(process.env.MONGODB_URI);
}

export async function getDb() {
  if (!process.env.MONGODB_URI) return null;
  if (!clientPromise) {
    const client = new MongoClient(process.env.MONGODB_URI);
    clientPromise = client.connect();
  }
  const client = await clientPromise;
  return client.db(process.env.MONGODB_DB || "a2_public_school");
}

// Collections used by the school system
export const COLLECTIONS = {
  students: "students",
  teachers: "teachers",
  admissions: "admissions",
  payments: "fee_payments",
  attendance: "attendance",
  marks: "marks",
  notices: "notices",
  messages: "messages",
  homework: "homework",
  issues: "library_issues",
  books: "library_books",
  exams: "exams",
  examSchedule: "exam_schedule",
  timetable: "timetable",
  busRoutes: "bus_routes",
  salary: "salary_records",
  settings: "settings",
  feeStructure: "fee_structure",
  emailLog: "email_log",
};
