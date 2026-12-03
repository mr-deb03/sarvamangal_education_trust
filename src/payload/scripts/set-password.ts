/**
 * Sets a new password for one admin account, from the command line — for when someone has
 * forgotten theirs. ("Forgot password?" in /admin can't help: the site has no email service, and
 * Payload then only logs that an email was attempted, without its link.)
 *
 * On the VPS, in the site's folder (/var/www/sarvamangal-live for the live site):
 *
 *   . ~/.nvm/nvm.sh && nvm use 24 >/dev/null
 *   read -r -s -p "New password: " NEW_PASSWORD; echo; export NEW_PASSWORD
 *   ADMIN_EMAIL=someone@example.com NODE_ENV=production npx payload run src/payload/scripts/set-password.ts
 *   unset NEW_PASSWORD
 *
 * The password is typed without being shown and passed in the environment, so it never appears on
 * screen or in the shell history. NODE_ENV=production keeps Payload from trying to change the
 * database's structure (development's schema push). It changes this one site's database only.
 */
import config from "@payload-config";
import { getPayload } from "payload";

const email = (process.env.ADMIN_EMAIL ?? "").trim().toLowerCase();
const password = process.env.NEW_PASSWORD ?? "";

if (!email) {
  console.error("Set ADMIN_EMAIL to the account's email address.");
  process.exit(1);
}
if (password.length < 10) {
  console.error("The new password must be at least 10 characters (set NEW_PASSWORD).");
  process.exit(1);
}

const payload = await getPayload({ config });
const { docs } = await payload.find({ collection: "users", where: { email: { equals: email } }, limit: 1, depth: 0 });
const user = docs[0];
if (!user) {
  console.error(`No admin account has the email ${email}.`);
  process.exit(1);
}

await payload.update({ collection: "users", id: user.id, data: { password }, overrideAccess: true });
// Clears a lock from too many wrong tries (Payload locks an account after 5), if it has one.
// unlock only needs the email; its type also lists a password, which it doesn't use.
try {
  await payload.unlock({ collection: "users", data: { email } as { email: string; password: string }, overrideAccess: true });
} catch {
  // No lock to clear.
}
console.log(`✓ New password set for ${email}. Sign in at /admin.`);
process.exit(0);
