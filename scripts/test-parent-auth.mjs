// Local checks for parent password / OTP helpers. No database needed.
// Run: node scripts/test-parent-auth.mjs
import assert from "node:assert";
import {
  normalizePhone,
  normalizeEmail,
  validPassword,
  hashPassword,
  verifyPassword,
  makeOtp,
  hashOtp,
  verifyOtp,
  otpExpired,
  OTP_TTL_MS,
} from "../lib/parentAuth.mjs";

assert.equal(normalizePhone("+91 98765 43210"), "9876543210");
assert.equal(normalizeEmail("  Parent@Example.COM "), "parent@example.com");
assert.equal(validPassword("short"), false);
assert.equal(validPassword("longenough"), true);

const stored = hashPassword("my-secret-password");
assert.ok(stored.startsWith("scrypt$"));
assert.ok(!stored.includes("my-secret-password"));
assert.equal(verifyPassword("my-secret-password", stored), true);
assert.equal(verifyPassword("wrong-password", stored), false);
assert.notEqual(hashPassword("my-secret-password"), stored); // random salt each time

const otp = makeOtp();
assert.match(otp, /^\d{6}$/);
const otpHash = hashOtp("9876543210", otp);
assert.ok(!otpHash.includes(otp) || otpHash.length === 64);
assert.equal(verifyOtp("9876543210", otp, otpHash), true);
assert.equal(verifyOtp("9876543210", "000000" === otp ? "111111" : "000000", otpHash), false);
assert.equal(verifyOtp("9000000000", otp, otpHash), false);

assert.equal(otpExpired(new Date(Date.now() + OTP_TTL_MS)), false);
assert.equal(otpExpired(new Date(Date.now() - 1000)), true);
assert.equal(otpExpired(null), true);

console.log("Parent auth helper tests passed.");
