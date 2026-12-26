// Admin password checks: dashboard password priority + Vercel recovery.
import { checkAdminPassword, adminAccountFields, envPasswordChanged } from "../lib/adminAuth.mjs";
import { validPassword } from "../lib/parentAuth.mjs";

let failed = 0;
function check(name, ok) {
  console.log((ok ? "PASS" : "FAIL") + " " + name);
  if (!ok) failed++;
}

// Before first dashboard change: Vercel password is the login.
check("vercel password works before dashboard change", checkAdminPassword("vercel-pass-1", "vercel-pass-1", null).ok);
check("wrong password rejected before dashboard change", !checkAdminPassword("nope-nope", "vercel-pass-1", null).ok);
check("no env and no account rejected", !checkAdminPassword("anything1", undefined, null).ok);

// Admin sets dashboard password while Vercel password is vercel-pass-1.
const account = adminAccountFields("dashboard-pass-1", "vercel-pass-1");
check("hash is scrypt format", account.passwordHash.startsWith("scrypt$"));
check("plain password not in hash", !account.passwordHash.includes("dashboard-pass-1"));
check("dashboard password works", checkAdminPassword("dashboard-pass-1", "vercel-pass-1", account).ok);
check("old vercel password no longer works", !checkAdminPassword("vercel-pass-1", "vercel-pass-1", account).ok);
check("wrong password rejected", !checkAdminPassword("dashboard-pass-2", "vercel-pass-1", account).ok);
check("env unchanged not detected as change", !envPasswordChanged(account, "vercel-pass-1"));

// Owner changes ADMIN_PASSWORD in Vercel and redeploys.
check("env change detected", envPasswordChanged(account, "vercel-pass-2"));
const recovery = checkAdminPassword("vercel-pass-2", "vercel-pass-2", account);
check("new vercel password accepted after change", recovery.ok && recovery.via === "vercel");
check("dashboard password cleared after vercel recovery", recovery.clearAccount === true);
const stillDashboard = checkAdminPassword("dashboard-pass-1", "vercel-pass-2", account);
check("dashboard password still works after vercel change", stillDashboard.ok && stillDashboard.refreshEnvHash === true);
check("old vercel password rejected after change", !checkAdminPassword("vercel-pass-1", "vercel-pass-2", account).ok);

// Env removed entirely: dashboard password keeps working.
check("dashboard works if env removed", checkAdminPassword("dashboard-pass-1", undefined, account).ok);
check("min 8 characters enforced", !validPassword("short12") && validPassword("longenough"));

if (failed) { console.error(failed + " test(s) failed"); process.exit(1); }
console.log("All admin password tests passed.");
