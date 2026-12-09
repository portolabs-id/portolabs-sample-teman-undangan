// Run by `npm run e2e:setup`. The suite activates packages through /admin, which
// only opens for the emails in ADMIN_EMAILS, so the server under test needs the
// e2e admin listed in .dev.vars. An existing ADMIN_EMAILS line is left alone.
import { appendFileSync, existsSync, readFileSync } from "node:fs";

const FILE = ".dev.vars";
const current = existsSync(FILE) ? readFileSync(FILE, "utf8") : "";

if (!/^\s*ADMIN_EMAILS\s*=/m.test(current)) {
  const gap = current === "" || current.endsWith("\n") ? "" : "\n";
  appendFileSync(FILE, `${gap}ADMIN_EMAILS=e2e-admin@example.test\n`);
  console.log("e2e: added ADMIN_EMAILS to .dev.vars");
}
