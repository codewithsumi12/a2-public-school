// Teacher password hash checks (same scrypt helpers as parent login).
import { hashPassword, verifyPassword, validPassword } from "../lib/parentAuth.mjs";

let failed = 0;
function check(name, ok) {
  console.log((ok ? "PASS" : "FAIL") + " " + name);
  if (!ok) failed++;
}

const hash1 = hashPassword("teacher-secret-1");
const hash2 = hashPassword("teacher-secret-1");
check("hash is scrypt format", hash1.startsWith("scrypt$"));
check("plain password not in hash", !hash1.includes("teacher-secret-1"));
check("random salt gives different hash", hash1 !== hash2);
check("correct password verifies", verifyPassword("teacher-secret-1", hash1));
check("wrong password rejected", !verifyPassword("teacher-secret-2", hash1));
check("shared password rejected for own-password teacher", !verifyPassword("shared-password", hash1));
check("empty password rejected", !verifyPassword("", hash1));
check("broken hash rejected", !verifyPassword("teacher-secret-1", "not-a-hash"));
check("min 8 characters enforced", !validPassword("short12") && validPassword("longenough"));

if (failed) { console.error(failed + " test(s) failed"); process.exit(1); }
console.log("All teacher password tests passed.");
