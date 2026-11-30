/**
 * Static site config: things that are code, not content. Names, descriptions
 * and every piece of wording live in the CMS (see src/lib/cms/copy/defaults.ts).
 */

/** The live site. Search engines index only a deployment served from here. */
const LIVE_HOST = "sarvamangaleducationtrust.org";

/**
 * Vercel's production address for this project: its own domain once it has one, otherwise
 * <project>.vercel.app (a test deployment). Set by Vercel; empty elsewhere.
 */
const vercelProductionHost =
  process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_PROJECT_PRODUCTION_URL || "";

/**
 * This deployment's public address — canonical URLs, sitemap, share images, JSON-LD.
 * NEXT_PUBLIC_SITE_URL if set; else Vercel's production address (so a *.vercel.app test copy
 * links to itself); else the live site. Baked in at build: redeploy after adding a domain.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || (vercelProductionHost ? `https://${vercelProductionHost}` : `https://${LIVE_HOST}`)
).replace(/\/$/, "");

const siteHost = new URL(SITE_URL).hostname;

/**
 * Whether search engines may index this deployment: only when it's served as the live site
 * (sarvamangaleducationtrust.org or www.) — or from this computer, so a local Lighthouse run
 * measures the real thing. Any other address — staging.…, a *.vercel.app copy — says noindex,
 * and so does every Vercel preview. A copy mustn't compete with the real site in search.
 */
export const INDEXABLE =
  [LIVE_HOST, `www.${LIVE_HOST}`, "localhost", "127.0.0.1"].includes(siteHost) &&
  (!process.env.VERCEL_ENV || process.env.VERCEL_ENV === "production");

/** Route paths are tied to the files in src/app — never editable. */
export const ROUTES = {
  home: "/",
  causes: "/causes",
  cause: (slug: string) => `/causes/${slug}`,
  events: "/events",
  event: (slug: string) => `/events/${slug}`,
  about: "/about",
  volunteer: "/volunteer",
  csr: "/csr",
  contact: "/contact",
  privacy: "/privacy-policy",
  terms: "/terms",
} as const;

/** Absolute URL for a path or a CMS file ("/api/media/file/…"). */
export function absoluteUrl(src: string) {
  return /^https?:/.test(src) ? src : `${SITE_URL}${src.startsWith("/") ? "" : "/"}${src}`;
}
