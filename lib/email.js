// Server-only automatic email via Brevo (free plan).
// Key comes from BREVO_API_KEY environment variable, never from code.
// If the key is missing, the email is logged as queued in MongoDB.
import { getDb } from "./db";
import { buildEmail } from "./emailTemplates";

const SENDER = { name: "A 2 PUBLIC SCHOOL", email: "a2publicschoolpatna@gmail.com" };

export async function sendSchoolEmail({ to, toName, subject, text, type, intro, rows, note, privateBody }) {
  const built = buildEmail({ type, toName, intro, rows, note, text });
  const entry = {
    id: Date.now() + Math.random(),
    to: to || "",
    toName: toName || "",
    subject,
    // Verification codes must never be readable from the email log.
    text: privateBody ? "(verification code email - content hidden)" : built.text,
    type: type || "general",
    status: "queued",
    date: new Date().toISOString(),
  };
  if (to && process.env.BREVO_API_KEY) {
    try {
      const res = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "api-key": process.env.BREVO_API_KEY,
        },
        body: JSON.stringify({
          sender: SENDER,
          replyTo: SENDER,
          to: [{ email: to, name: toName || "" }],
          subject,
          htmlContent: built.html,
          textContent: built.text,
        }),
      });
      entry.status = res.ok ? "sent" : "failed";
      if (!res.ok) entry.error = "Brevo responded " + res.status;
    } catch (e) {
      entry.status = "failed";
      entry.error = String(e.message || e);
    }
  } else if (!to) {
    entry.status = "no-email-address";
  }
  try {
    const db = await getDb();
    if (db) await db.collection("email_log").insertOne({ ...entry });
  } catch (e) {}
  return entry;
}
