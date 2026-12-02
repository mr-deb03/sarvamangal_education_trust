import { revalidateTag } from "next/cache";
import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, GlobalAfterChangeHook } from "payload";

import { COPY_GLOBALS } from "@/lib/cms/copy/defaults";
import { CMS_TAGS, type CmsTag } from "@/lib/cms/tags";

/**
 * Saving in /admin refreshes the matching cached content on the website.
 * The admin and the site are one Next.js app, so this expires the cache tags
 * directly — no webhook.
 *
 * `expire: 0`: editors expect their change on the next page load. Scripts
 * (the seed) pass `context.disableRevalidate`; outside a Next.js request
 * there is no cache to refresh anyway.
 */

const BY_COLLECTION: Record<string, CmsTag[]> = {
  events: [CMS_TAGS.event],
  // Cause titles also appear on events, donation amounts and testimonials.
  causes: [CMS_TAGS.all],
  // Photos appear everywhere.
  media: [CMS_TAGS.all],
  banners: [CMS_TAGS.banner],
  testimonials: [CMS_TAGS.testimonial],
  supporters: [CMS_TAGS.supporter],
  "donation-tiers": [CMS_TAGS.donationTier],
  faqs: [CMS_TAGS.faq],
};

const BY_GLOBAL: Record<string, CmsTag[]> = {
  "site-settings": [CMS_TAGS.siteSettings],
  "fundraising-appeal": [CMS_TAGS.appeal],
  "live-updates": [CMS_TAGS.liveUpdates],
  ...Object.fromEntries(Object.values(COPY_GLOBALS).map((slug) => [slug, [CMS_TAGS.copy]])),
};

function expire(tags: CmsTag[]) {
  for (const tag of tags) {
    try {
      revalidateTag(tag, { expire: 0 });
    } catch {
      // Not inside a Next.js request (e.g. `payload run`): nothing to refresh.
    }
  }
}

/**
 * Expire now, so the next page load is fresh.
 *
 * Known, accepted gap: Payload runs afterChange inside the database transaction,
 * a few milliseconds before it commits, so a visitor loading the page in exactly
 * that window could re-cache the old content until the next save. A second
 * expire in `after()` closes it but made the editor's first reload come back
 * stale (tested Nov 2026), which is worse for the people using /admin.
 */
function refresh(tags: CmsTag[] | undefined) {
  expire(tags ?? [CMS_TAGS.all]);
}

type WithStatus = { _status?: string | null } | null | undefined;

/** A draft save of something that isn't on the site doesn't change the site. */
const isDraftOnly = (doc: WithStatus, previousDoc: WithStatus) =>
  doc?._status === "draft" && previousDoc?._status !== "published";

export function revalidateCollection(): {
  afterChange: CollectionAfterChangeHook[];
  afterDelete: CollectionAfterDeleteHook[];
} {
  return {
    afterChange: [
      ({ doc, previousDoc, req, collection }) => {
        if (!req.context.disableRevalidate && !isDraftOnly(doc, previousDoc)) refresh(BY_COLLECTION[collection.slug]);
        return doc;
      },
    ],
    afterDelete: [
      ({ doc, req, collection }) => {
        if (!req.context.disableRevalidate) refresh(BY_COLLECTION[collection.slug]);
        return doc;
      },
    ],
  };
}

export function revalidateGlobal(): GlobalAfterChangeHook {
  return ({ doc, req, global }) => {
    if (!req.context.disableRevalidate) refresh(BY_GLOBAL[global.slug]);
    return doc;
  };
}
