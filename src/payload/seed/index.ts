/**
 * Loads the site's original content into Payload: the old site's 35 events (photos
 * downloaded from the WordPress uploads), the four causes, the homepage banners (text only), testimonials,
 * supporters with logos, donation amounts, FAQs, site settings (with Identity & SEO)
 * and all website text (the four "Website text" globals, from src/lib/cms/copy/defaults.ts).
 *
 *   npm run seed         create what's missing, leave existing records alone
 *   npm run seed:force   also overwrite existing records with the seed values
 *
 * (`payload run` swallows --flags, so "force" is passed as a plain word.)
 *
 * Records are matched by slug / name / question, so re-running never duplicates.
 */
import path from "node:path";

import config from "@payload-config";
import { getPayload, type Payload } from "payload";

import {
  seedBanners,
  seedCauses,
  seedDonationTiers,
  seedFaqs,
  seedSettings,
  seedSupporters,
  seedTestimonials,
} from "@/lib/cms/seed/content";
import { COPY_GLOBALS, defaultCopy, defaultIdentity, type CopyImage } from "@/lib/cms/copy/defaults";
import { isImage } from "@/lib/cms/copy/merge";
import { eventStories, type StoryBlock } from "@/lib/cms/seed/event-stories";
import { seedEvents } from "@/lib/cms/seed/events";
import type { CampEvent, ImageRef } from "@/lib/cms/types";

const force = process.argv.slice(2).includes("force");
const context = { disableRevalidate: true };
const MIME: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
};

/** Calendar date → noon UTC, which is the same day everywhere in India. */
const noon = (date: string) => `${date}T12:00:00.000Z`;

const stats = { created: 0, updated: 0, skipped: 0, failed: 0, filled: 0 };

/** The old page's write-up as Lexical rich text (the Events "Full write-up" field). */
function storyToLexical(blocks: StoryBlock[]) {
  const node = { format: "", indent: 0, version: 1, direction: "ltr" as const };
  const text = (t: string) => ({ type: "text", text: t, format: 0, detail: 0, mode: "normal", style: "", version: 1 });
  return {
    root: {
      type: "root",
      ...node,
      children: blocks.map((b) => {
        if (b.type === "p") return { type: "paragraph", ...node, textFormat: 0, textStyle: "", children: [text(b.text)] };
        if (b.type === "h2") return { type: "heading", tag: "h2", ...node, children: [text(b.text)] };
        return {
          type: "list",
          listType: b.type === "ol" ? "number" : "bullet",
          tag: b.type,
          start: 1,
          ...node,
          children: b.items.map((item, i) => ({ type: "listitem", value: i + 1, ...node, children: [text(item)] })),
        };
      }),
    },
  };
}

/**
 * Gives a camp the old page's write-up and gallery (src/lib/cms/seed/event-stories.ts) —
 * only where those are still empty, so nothing the team has written or uploaded is replaced.
 */
async function fillStory(payload: Payload, id: number, e: CampEvent) {
  const story = eventStories[e.slug];
  if (!story) return;
  try {
    const doc = await payload.findByID({ collection: "events", id, depth: 0 });
    const data: Record<string, unknown> = {};
    if (!doc.body && story.blocks.length > 0) data.body = storyToLexical(story.blocks);
    if ((doc.gallery ?? []).length === 0 && (e.gallery ?? []).length > 0) {
      const ids: number[] = [];
      for (const [i, photo] of (e.gallery ?? []).entries()) {
        const mediaId = await uploadImage(payload, photo, `event-${e.slug}-${String(i + 1).padStart(2, "0")}`);
        if (mediaId) ids.push(mediaId);
      }
      if (ids.length > 0) data.gallery = ids;
    }
    if (Object.keys(data).length === 0) return;
    await payload.update({
      collection: "events",
      id,
      data: { ...data, _status: doc._status ?? "published" } as never,
      context,
      depth: 0,
    });
    stats.filled++;
    const added = [data.body ? "write-up" : null, data.gallery ? `${(data.gallery as number[]).length} photos` : null];
    console.log(`  + ${e.title} (${e.startDate}): ${added.filter(Boolean).join(", ")}`);
  } catch (err) {
    stats.failed++;
    console.warn(`  ! write-up/photos for “${e.title}”: ${(err as Error).message}`);
  }
}

/** Uploads a photo into Media (stored as WebP). Images live only in the CMS, so a seed entry without one is skipped. */
async function uploadImage(payload: Payload, image: ImageRef | undefined, name: string): Promise<number | null> {
  if (!image?.src) return null;
  const ext = (path.extname(new URL(image.src, "http://local").pathname) || ".jpg").toLowerCase();
  const filename = `${name}${ext}`;
  // An earlier upload may be stored as WebP ("x.jpg" → "x.webp"), and Payload adds "-1", "-2"…
  // when a file of that name already sat on disk — match all of those, or each run duplicates it.
  const names = [filename, `${name}.webp`, ...Array.from({ length: 9 }, (_, i) => `${name}-${i + 1}.webp`)];
  const existing = await payload.find({
    collection: "media",
    where: { filename: { in: names } },
    sort: "createdAt",
    limit: 1,
    depth: 0,
  });
  if (existing.docs[0]) return existing.docs[0].id;

  let data: Buffer;
  try {
    // Only remote photos (the old WordPress site): the repo holds no images.
    if (!/^https?:/.test(image.src)) throw new Error("not a web address — images live only in the CMS");
    const res = await fetch(image.src);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    data = Buffer.from(await res.arrayBuffer());
  } catch (err) {
    console.warn(`  ! could not load ${image.src}: ${err instanceof Error ? err.message : String(err)}`);
    return null;
  }

  const doc = await payload.create({
    collection: "media",
    data: { alt: image.alt },
    file: { data, mimetype: MIME[ext] ?? "image/jpeg", name: filename, size: data.length },
    context,
  });
  return doc.id;
}

/** Create, or (with force) update, the first doc matching `where`. Returns its id. */
async function upsert(
  payload: Payload,
  collection: "causes" | "events" | "banners" | "testimonials" | "supporters" | "donation-tiers" | "faqs",
  where: Record<string, { equals: string }>,
  data: Record<string, unknown>,
  label: string,
): Promise<number | null> {
  try {
    const found = await payload.find({ collection, where, limit: 1, depth: 0 });
    const existing = found.docs[0];
    if (existing && !force) {
      stats.skipped++;
      return existing.id;
    }
    const doc = existing
      ? await payload.update({ collection, id: existing.id, data: data as never, context, depth: 0 })
      : await payload.create({ collection, data: data as never, context, depth: 0 });
    if (existing) stats.updated++;
    else stats.created++;
    return doc.id;
  } catch (err) {
    stats.failed++;
    console.warn(`  ! ${collection} “${label}”: ${err instanceof Error ? err.message : String(err)}`);
    return null;
  }
}

async function seed(payload: Payload) {
  console.log("Causes…");
  const causeIds: Record<string, number> = {};
  for (const c of seedCauses) {
    const image = await uploadImage(payload, c.image, `cause-${c.slug}`);
    const id = await upsert(
      payload,
      "causes",
      { slug: { equals: c.slug } },
      // Photos live only in the CMS: never send an empty one (seed:force would wipe the CMS photo).
      {
        title: c.title,
        slug: c.slug,
        motto: c.motto,
        tagline: c.tagline,
        summary: c.summary,
        linkLabel: c.linkLabel,
        order: c.order,
        ...(image ? { image } : {}),
      },
      c.title,
    );
    if (id) causeIds[c.slug] = id;
  }

  console.log(`Events (${seedEvents.length}, downloading photos and galleries from the old site)…`);
  for (const e of seedEvents) {
    // A camp that's already in the CMS keeps its cover: uploading it again would only add
    // a duplicate (names ending in a year can't be matched once Payload renumbers them).
    const known = (await payload.find({ collection: "events", where: { slug: { equals: e.slug } }, limit: 1, depth: 0 })).docs[0];
    const knownCover = known && typeof known.coverImage === "number" ? known.coverImage : null;
    const cover =
      knownCover && !force ? knownCover : e.coverImage ? await uploadImage(payload, e.coverImage, `event-${e.slug}`) : null;
    if (!cover) {
      stats.failed++;
      console.warn(`  ! skipped “${e.title}” (${e.startDate}): no cover photo`);
      continue;
    }
    const id = await upsert(
      payload,
      "events",
      { slug: { equals: e.slug } },
      {
        title: e.title,
        slug: e.slug,
        startDate: noon(e.startDate),
        endDate: e.endDate ? noon(e.endDate) : null,
        timeLabel: e.timeLabel ?? null,
        cause: e.cause ? causeIds[e.cause.slug] : null,
        summary: e.summary ?? null,
        venue: e.venue ?? null,
        locality: e.locality ?? null,
        city: e.city ?? null,
        state: e.state,
        beneficiaries: e.beneficiaries
          ? { count: e.beneficiaries.count, label: e.beneficiaries.label, approximate: Boolean(e.beneficiaries.approximate) }
          : {},
        partners: (e.partners ?? []).map((name) => ({ name })),
        coverImage: cover,
        _status: "published",
      },
      e.title,
    );
    if (id) await fillStory(payload, id, e);
  }

  // Text only: banner photos live in the CMS (upload them in /admin → Homepage → Banners).
  console.log("Homepage banners…");
  for (const [i, b] of seedBanners.entries()) {
    await upsert(
      payload,
      "banners",
      { title: { equals: b.title } },
      {
        title: b.title,
        titleAccent: b.titleAccent ?? null,
        text: b.text ?? null,
        cause: b.causeSlug ? causeIds[b.causeSlug] : null,
        order: (i + 1) * 10,
      },
      b.title,
    );
  }

  console.log("Testimonials, supporters, donation amounts, FAQs…");
  for (const [i, t] of seedTestimonials.entries()) {
    const photo = t.photo ? await uploadImage(payload, t.photo, `testimonial-${t.id.replace(/^seed-/, "")}`) : null;
    await upsert(
      payload,
      "testimonials",
      { name: { equals: t.name } },
      {
        quote: t.quote,
        name: t.name,
        role: t.role,
        supporterSince: t.supporterSince ?? null,
        cause: t.causeSlug ? causeIds[t.causeSlug] : null,
        ...(photo ? { photo } : {}),
        order: (i + 1) * 10,
      },
      t.name,
    );
  }
  for (const [i, s] of seedSupporters.entries()) {
    const logo = s.logo ? await uploadImage(payload, s.logo, `supporter-${s.id.replace(/^seed-/, "")}`) : null;
    await upsert(
      payload,
      "supporters",
      { name: { equals: s.name } },
      { name: s.name, url: s.url ?? null, ...(logo ? { logo } : {}), order: (i + 1) * 10 },
      s.name,
    );
  }
  for (const [i, t] of seedDonationTiers.entries()) {
    await upsert(
      payload,
      "donation-tiers",
      { title: { equals: t.title } },
      {
        amount: t.amount,
        title: t.title,
        outcome: t.outcome,
        cause: t.causeSlug ? causeIds[t.causeSlug] : null,
        order: (i + 1) * 10,
      },
      t.title,
    );
  }
  for (const [i, f] of seedFaqs.entries()) {
    await upsert(
      payload,
      "faqs",
      { question: { equals: f.question } },
      { question: f.question, answer: f.answer, order: (i + 1) * 10 },
      f.question,
    );
  }

  console.log("Site settings…");
  const current = await payload.findGlobal({ slug: "site-settings", depth: 0 });
  if (current.heroIntro && !force) {
    stats.skipped++;
  } else {
    const s = seedSettings;
    const heroImage = await uploadImage(payload, s.hero.image, "hero-children-notebooks");
    await payload.updateGlobal({
      slug: "site-settings",
      context,
      data: {
        heroEyebrow: s.hero.eyebrow,
        heroHeadlineLines: s.hero.headlineLines.map((line) => ({ line })),
        heroHighlightWords: s.hero.highlightWords.map((word) => ({ word })),
        heroIntro: s.hero.intro,
        ...(heroImage ? { heroImage } : {}),
        impactStats: s.impactStats,
        notebookQuote: s.notebookQuote,
        donateUrl: s.donateUrl,
        whatsappNumber: s.whatsappNumber,
        contact: { ...s.contact, addressLines: s.contact.addressLines.map((line) => ({ line })) },
        legal: { ...s.legal, eightyGDate: noon(s.legal.eightyGDate) },
        socials: s.socials,
      },
    });
    stats.updated++;
  }
}

/**
 * Built-in copy → the shape Payload stores: lists of words become `[{ value }]`
 * rows, photos become uploads (by id), everything else as it is.
 */
async function toPayloadData(payload: Payload, value: unknown, name: string): Promise<unknown> {
  if (isImage(value)) {
    const image = value as CopyImage;
    // Built-in copy has no photos (they live only in the CMS): send nothing, so a
    // seed:force keeps whatever photo the CMS already has.
    if (!image.src) return undefined;
    // Media needs a description even where the site shows the image decoratively (alt="").
    return uploadImage(payload, { ...image, alt: image.alt || `${defaultIdentity.siteName} ${name}` }, `copy-${name}`);
  }
  if (Array.isArray(value)) {
    return Promise.all(
      value.map((item, i) => (typeof item === "string" ? { value: item } : toPayloadData(payload, item, `${name}-${i}`))),
    );
  }
  if (typeof value === "object" && value !== null) {
    const entries = await Promise.all(
      Object.entries(value).map(async ([k, v]) => [k, await toPayloadData(payload, v, `${name}-${k}`)] as const),
    );
    return Object.fromEntries(entries);
  }
  return value;
}

async function seedCopy(payload: Payload) {
  console.log("Website text…");
  const current = await payload.findGlobal({ slug: "site-settings", depth: 0 });
  if (current.identity?.logo && !force) {
    stats.skipped++;
  } else {
    const identity = (await toPayloadData(payload, defaultIdentity, "identity")) as Record<string, unknown>;
    await payload.updateGlobal({ slug: "site-settings", context, data: { identity } });
    stats.updated++;
  }

  for (const key of Object.keys(COPY_GLOBALS) as (keyof typeof COPY_GLOBALS)[]) {
    const slug = COPY_GLOBALS[key];
    const existing = (await payload.findGlobal({ slug, depth: 0 })) as unknown as Record<string, unknown> & { updatedAt?: string | null };
    const defaults = (await toPayloadData(payload, defaultCopy[key], key)) as Record<string, unknown>;
    if (existing.updatedAt && !force) {
      // Already saved: only fill fields that are still empty (text added to defaults.ts
      // since), so nothing an editor wrote is replaced.
      const current = Object.fromEntries(
        Object.entries(existing).filter(([k]) => !["id", "globalType", "createdAt", "updatedAt"].includes(k)),
      );
      const data = fillGaps(current, defaults) as Record<string, unknown>;
      if (JSON.stringify(data) === JSON.stringify(current)) {
        stats.skipped++;
      } else {
        await payload.updateGlobal({ slug, context, data });
        stats.updated++;
      }
      continue;
    }
    await payload.updateGlobal({ slug, context, data: defaults });
    stats.updated++;
  }
}

const isEmptyValue = (v: unknown) => v == null || v === "" || (Array.isArray(v) && v.length === 0);
const isPlainObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

/** `current` with every empty field (and empty list) taken from `defaults`, all the way down. */
function fillGaps(current: unknown, defaults: unknown): unknown {
  if (isEmptyValue(current)) return defaults;
  if (isPlainObject(current) && isPlainObject(defaults)) {
    const out: Record<string, unknown> = { ...current };
    for (const [k, v] of Object.entries(defaults)) out[k] = fillGaps(current[k], v);
    return out;
  }
  return current;
}

const payload = await getPayload({ config });
try {
  await seed(payload);
  await seedCopy(payload);
  console.log(
    `\nDone: ${stats.created} created, ${stats.updated} updated, ${stats.skipped} already there, ` +
      `${stats.filled} camps given their write-up/photos, ${stats.failed} failed.` +
      (force ? "" : "\nExisting records were left alone; run `npm run seed:force` to overwrite them."),
  );
} finally {
  await payload.destroy();
}
process.exit(stats.failed > 0 ? 1 : 0);
