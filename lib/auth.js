// Simple signed session cookie for admin / teacher / parent login.
import crypto from "crypto";

function secret() {
  return process.env.SESSION_SECRET || process.env.ADMIN_PASSWORD || "a2ps-local-secret";
}

export function makeToken(payload) {
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = crypto.createHmac("sha256", secret()).update(body).digest("base64url");
  return body + "." + sig;
}

export function readToken(req) {
  const cookie = req.headers.get("cookie") || "";
  const match = cookie.match(/a2ps_auth=([^;]+)/);
  if (!match) return null;
  const [body, sig] = match[1].split(".");
  if (!body || !sig) return null;
  const expected = crypto.createHmac("sha256", secret()).update(body).digest("base64url");
  if (sig !== expected) return null;
  try {
    return JSON.parse(Buffer.from(body, "base64url").toString());
  } catch (e) {
    return null;
  }
}
