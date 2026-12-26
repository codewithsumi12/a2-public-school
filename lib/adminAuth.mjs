// Admin password helpers (server only).
// The admin can change the password from the dashboard; only a salted
// scrypt hash is saved in MongoDB (admin_account, single document).
// Once set, the dashboard password is the login password and the
// Vercel ADMIN_PASSWORD no longer works on its own.
//
// Recovery / Vercel route: when the dashboard password is set we also
// save a hash of the ADMIN_PASSWORD that was in Vercel at that time.
// If the owner later changes ADMIN_PASSWORD in Vercel and redeploys,
// the new value will not match that saved hash, so we know the owner
// deliberately changed it in Vercel. The new Vercel password is then
// accepted once and the dashboard password is cleared, so the Vercel
// password becomes the login password again. Only someone with access
// to the Vercel project can trigger this, so it stays secure.
import crypto from "crypto";
import { hashPassword, verifyPassword } from "./parentAuth.mjs";

export function timingSafeEqualText(a, b) {
  const ba = Buffer.from(String(a || ""));
  const bb = Buffer.from(String(b || ""));
  if (ba.length !== bb.length || ba.length === 0) return false;
  return crypto.timingSafeEqual(ba, bb);
}

// True when ADMIN_PASSWORD in Vercel was changed after the dashboard
// password was set.
export function envPasswordChanged(account, envPassword) {
  if (!account || !account.envPasswordHash || !envPassword) return false;
  return !verifyPassword(envPassword, account.envPasswordHash);
}

// Decide an admin login / current-password check.
// Returns { ok, via, clearAccount, refreshEnvHash }.
// - clearAccount: dashboard password should be deleted (Vercel
//   password changed and was used, so it takes over again).
// - refreshEnvHash: dashboard password used after a Vercel change;
//   save the new Vercel hash so the change is not detected again.
export function checkAdminPassword(password, envPassword, account) {
  if (!password) return { ok: false };
  if (account && account.passwordHash) {
    const changed = envPasswordChanged(account, envPassword);
    if (changed && timingSafeEqualText(password, envPassword)) {
      return { ok: true, via: "vercel", clearAccount: true };
    }
    if (verifyPassword(password, account.passwordHash)) {
      return { ok: true, via: "dashboard", refreshEnvHash: changed };
    }
    return { ok: false };
  }
  // No dashboard password set yet: Vercel ADMIN_PASSWORD is the login.
  if (envPassword && timingSafeEqualText(password, envPassword)) {
    return { ok: true, via: "vercel" };
  }
  return { ok: false };
}

// Fields to save when the admin sets a dashboard password.
export function adminAccountFields(newPassword, envPassword) {
  return {
    passwordHash: hashPassword(newPassword),
    envPasswordHash: envPassword ? hashPassword(envPassword) : null,
    passwordSetAt: new Date(),
    failedLogins: 0,
    lockedUntil: null,
  };
}
