// Parent password + OTP helpers (server only).
// Passwords are stored only as salted scrypt hashes, OTPs only as
// HMAC hashes. Plain passwords / OTPs are never saved anywhere.
import crypto from "crypto";

export const OTP_TTL_MS = 10 * 60 * 1000; // 10 minutes
export const OTP_MAX_ATTEMPTS = 5;
export const OTP_RESEND_MS = 60 * 1000; // 1 minute between OTP emails
export const LOGIN_MAX_FAILURES = 5;
export const LOGIN_LOCK_MS = 15 * 60 * 1000;

export function normalizePhone(value) {
  const digits = String(value || "").replace(/\D/g, "");
  return digits.length >= 10 ? digits.slice(-10) : digits;
}

export function normalizeEmail(value) {
  return String(value || "").trim().toLowerCase();
}

export function validPassword(password) {
  return typeof password === "string" && password.length >= 8 && password.length <= 128;
}

// ---- password hashing (scrypt, per-password random salt) ----
export function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(password, salt, 64, { N: 16384, r: 8, p: 1 });
  return ["scrypt", 16384, 8, 1, salt.toString("base64"), hash.toString("base64")].join("$");
}

export function verifyPassword(password, stored) {
  try {
    const [kind, n, r, p, saltB64, hashB64] = String(stored || "").split("$");
    if (kind !== "scrypt" || !saltB64 || !hashB64) return false;
    const expected = Buffer.from(hashB64, "base64");
    const actual = crypto.scryptSync(String(password || ""), Buffer.from(saltB64, "base64"), expected.length, {
      N: Number(n) || 16384,
      r: Number(r) || 8,
      p: Number(p) || 1,
    });
    return actual.length === expected.length && crypto.timingSafeEqual(actual, expected);
  } catch (e) {
    return false;
  }
}

// ---- OTP ----
export function makeOtp() {
  return String(crypto.randomInt(0, 1000000)).padStart(6, "0");
}

function otpSecret() {
  return process.env.SESSION_SECRET || process.env.ADMIN_PASSWORD || "a2ps-local-secret";
}

export function hashOtp(phone, otp) {
  return crypto.createHmac("sha256", otpSecret()).update(normalizePhone(phone) + ":" + String(otp || "")).digest("hex");
}

export function verifyOtp(phone, otp, storedHash) {
  const actual = Buffer.from(hashOtp(phone, otp), "hex");
  let expected;
  try {
    expected = Buffer.from(String(storedHash || ""), "hex");
  } catch (e) {
    return false;
  }
  return actual.length === expected.length && crypto.timingSafeEqual(actual, expected);
}

export function otpExpired(expiresAt, now = Date.now()) {
  return !expiresAt || new Date(expiresAt).getTime() <= now;
}
