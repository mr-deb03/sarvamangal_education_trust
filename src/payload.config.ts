import path from "path";
import { fileURLToPath } from "url";

import { postgresAdapter } from "@payloadcms/db-postgres";
import { sqliteAdapter } from "@payloadcms/db-sqlite";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import { vercelBlobStorage } from "@payloadcms/storage-vercel-blob";
import { buildConfig } from "payload";
import sharp from "sharp";

import { Causes } from "./payload/collections/Causes";
import { Enquiries } from "./payload/collections/Enquiries";
import { Events } from "./payload/collections/Events";
import { Banners, DonationTiers, Faqs, Supporters, Testimonials } from "./payload/collections/Homepage";
import { Media } from "./payload/collections/Media";
import { Users } from "./payload/collections/Users";
import { copyGlobals } from "./payload/copy/globals";
import { FundraisingAppeal } from "./payload/globals/FundraisingAppeal";
import { LiveUpdates } from "./payload/globals/LiveUpdates";
import { SiteSettings } from "./payload/globals/SiteSettings";
import { databaseUri } from "./lib/database-uri";

const dirname = path.dirname(fileURLToPath(import.meta.url));

// Which database: DATABASE_URI, or Neon's DATABASE_URL on Vercel production (see the file).
const secret = process.env.PAYLOAD_SECRET ?? "";

// Without a secret, admin logins can't be signed safely. Fail loudly instead of
// running with an empty one. (No database = no admin = no secret needed.)
if (databaseUri && !secret) {
  throw new Error("PAYLOAD_SECRET is not set. Generate one: node -e \"console.log(crypto.randomBytes(32).toString('hex'))\"");
}

/**
 * Uploads: Vercel Blob when BLOB_READ_WRITE_TOKEN is set (Vercel — its disk doesn't keep files),
 * otherwise the media/ folder (local dev). Either way photos keep their /api/media/file/<name>
 * address: Payload serves them from wherever they're stored, so the site, next/image's
 * localPatterns and robots.txt don't change. Files sit at the store's root under their own
 * names (no prefix), so `npm run media:upload` can copy media/ across as-is.
 */
const blobToken = process.env.BLOB_READ_WRITE_TOKEN || undefined;

// On Vercel photos can only live in Blob, and Payload's Blob adapter needs the store's read-write
// token (Vercel's newer OIDC-only connection isn't enough). Without it uploads would land on a disk
// Vercel throws away and every photo would 404 — so stop the deploy and say how to fix it.
if (process.env.VERCEL && databaseUri && !blobToken) {
  throw new Error(
    'BLOB_READ_WRITE_TOKEN is not set. In Vercel: Storage → Create Storage → Blob (Public), and when connecting it ' +
      'to this project tick "Add a read-write token env var to this connection" — then redeploy. See DEPLOY.md, step 3.',
  );
}
const storage = vercelBlobStorage({
  enabled: Boolean(blobToken),
  token: blobToken,
  collections: { media: true },
  // The browser sends photos straight to Blob: a Vercel function only accepts 4.5 MB, less
  // than many phone photos. The server still fetches each one to convert it to WebP and resize.
  clientUploads: true,
  // Same Media columns (prefix, _objectKey) with or without a token, so a database copied
  // from local dev matches production.
  alwaysInsertFields: true,
});

const db = databaseUri.startsWith("file:")
  ? sqliteAdapter({ client: { url: databaseUri } })
  : postgresAdapter({
      pool: { connectionString: databaseUri },
      migrationDir: path.resolve(dirname, "migrations"),
    });

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: { baseDir: path.resolve(dirname) },
    meta: {
      titleSuffix: " · Sarvamangal admin",
      // The CMS logo mark (Site settings → Identity), via a fixed address that redirects to it.
      icons: [{ rel: "icon", url: "/site-icon" }],
    },
    components: {
      // Labelled "Log out" buttons: always visible in the header, and in the
      // sidebar instead of Payload's unlabelled icon.
      actions: ["/payload/components/LogoutButton#HeaderLogoutButton"],
      // Admin home: everyday tasks and what's on the site now, above Payload's section cards.
      beforeDashboard: ["/payload/components/Dashboard#TaskDashboard"],
      beforeLogin: ["/payload/components/LoginIntro#LoginIntro"],
      afterLogin: ["/payload/components/LoginIntro#LoginFooter"],
      // An eye button in every password box (sign-in, first account, reset, change password).
      providers: ["/payload/components/PasswordReveal#PasswordReveal"],
      // The trust's logo and a link to the live site at the top of the side menu.
      beforeNavLinks: ["/payload/components/AdminLogo#NavBrand"],
      logout: { Button: "/payload/components/LogoutButton#LogoutButton" },
      graphics: {
        Logo: "/payload/components/AdminLogo#AdminLogo",
        Icon: "/payload/components/AdminLogo#AdminIcon",
      },
    },
    dateFormat: "d MMM yyyy",
    // Vercel Blob's browser-upload handler is only registered when a Blob token is set, but
    // the import map is regenerated in local dev (no token): keep it listed so production has it.
    dependencies: {
      vercelBlobClientUploadHandler: {
        path: "@payloadcms/storage-vercel-blob/client#VercelBlobClientUploadHandler",
        type: "component",
      },
    },
  },
  // Plain words for the trust's volunteers.
  i18n: {
    translations: {
      en: { authentication: { login: "Sign in", logOut: "Log out" } },
    },
  },
  collections: [Events, Causes, Media, Banners, DonationTiers, Testimonials, Supporters, Faqs, Enquiries, Users],
  globals: [SiteSettings, FundraisingAppeal, LiveUpdates, ...copyGlobals],
  editor: lexicalEditor(),
  secret,
  // The site reads content through the Local API; nothing uses GraphQL.
  graphQL: { disable: true },
  typescript: { outputFile: path.resolve(dirname, "payload-types.ts") },
  db,
  sharp,
  plugins: [storage],
});
