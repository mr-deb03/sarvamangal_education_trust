import "server-only";

import config from "@payload-config";
import { convertLexicalToHTML } from "@payloadcms/richtext-lexical/html";
import { getPayload } from "payload";

import { databaseUri } from "@/lib/database-uri";
import { indiaDate } from "@/lib/format";
import type { Cause as PCause, Event as PEvent, Media as PMedia } from "@/payload-types";

import { COPY_GLOBALS, defaultCopy, defaultIdentity } from "../copy/defaults";
import { mergeCopy } from "../copy/merge";
import { seedSettings } from "../seed/content";
import type { Appeal, CampEvent, Cause, ContentSource, ImageRef, LiveUpdates, SiteCopy, SiteSettings } from "../types";

/**
 * Payload → site types, through the Local API (direct database access, no
 * HTTP — Payload runs inside this app). Components never see Payload shapes.
 * Called only from the `"use cache"` readers in ../index.ts.
 */

/** True when a database is configured. Otherwise the site renders seed content. */
export const isPayloadConfigured = Boolean(databaseUri);

const payload = () => getPayload({ config });

type MaybeMedia = number | PMedia | null | undefined;

function toImage(media: MaybeMedia, fallbackAlt: string): ImageRef | undefined {
  if (!media || typeof media !== "object" || !media.url) return undefined;
  return {
    src: media.url,
    alt: media.alt?.trim() || fallbackAlt,
    width: media.width ?? undefined,
    height: media.height ?? undefined,
    focalPoint:
      media.focalX != null && media.focalY != null ? { x: media.focalX, y: media.focalY } : undefined,
    shareSrc: media.sizes?.og?.url ?? undefined,
  };
}

/** Payload stores dates as timestamps; the site works in Indian calendar dates. */
function toDate(iso: string | null | undefined) {
  return iso ? indiaDate(new Date(iso)) : undefined;
}

/** A value from the CMS, unless it's empty — then the built-in one. */
function pick<T>(value: T | null | undefined, fallback: T): T {
  if (value == null) return fallback;
  if (typeof value === "string" && value.trim() === "") return fallback;
  if (Array.isArray(value) && value.length === 0) return fallback;
  return value;
}

function causeRef(cause: number | PCause | null | undefined) {
  return cause && typeof cause === "object" && cause.slug ? { slug: cause.slug, title: cause.title } : undefined;
}

async function siteSettings(): Promise<SiteSettings> {
  const raw = await (await payload()).findGlobal({ slug: "site-settings", depth: 1 });
  const s = seedSettings;
  const c = raw.contact ?? {};
  const l = raw.legal ?? {};
  const q = raw.notebookQuote ?? {};

  return {
    identity: mergeCopy(defaultIdentity, raw.identity),
    hero: {
      eyebrow: pick(raw.heroEyebrow, s.hero.eyebrow),
      headlineLines: pick(raw.heroHeadlineLines?.map((h) => h.line), s.hero.headlineLines),
      highlightWords: pick(raw.heroHighlightWords?.map((h) => h.word), s.hero.highlightWords),
      intro: pick(raw.heroIntro, s.hero.intro),
      // Photos come from the CMS only — no built-in fallback.
      image: toImage(raw.heroImage, s.hero.eyebrow),
    },
    impactStats: pick(
      raw.impactStats?.map(({ value, label }) => ({ value, label })),
      s.impactStats,
    ),
    notebookQuote: {
      text: pick(q.text, s.notebookQuote.text),
      translation: pick(q.translation, s.notebookQuote.translation),
      note: pick(q.note, s.notebookQuote.note),
    },
    donateUrl: pick(raw.donateUrl, s.donateUrl),
    whatsappNumber: pick(raw.whatsappNumber, s.whatsappNumber),
    contact: {
      addressLines: pick(c.addressLines?.map((a) => a.line), s.contact.addressLines),
      locality: pick(c.locality, s.contact.locality),
      city: pick(c.city, s.contact.city),
      state: pick(c.state, s.contact.state),
      postalCode: pick(c.postalCode, s.contact.postalCode),
      phone: pick(c.phone, s.contact.phone),
      email: pick(c.email, s.contact.email),
    },
    legal: {
      registrationNo: pick(l.registrationNo, s.legal.registrationNo),
      pan: pick(l.pan, s.legal.pan),
      eightyGNo: pick(l.eightyGNo, s.legal.eightyGNo),
      eightyGDate: pick(toDate(l.eightyGDate), s.legal.eightyGDate),
    },
    socials: pick(
      raw.socials?.map(({ platform, url }) => ({ platform, url })),
      s.socials,
    ),
    paymentMethods: pick(
      raw.paymentMethods?.map(({ name, logo }) => ({ name, logo: toImage(logo, name) })),
      s.paymentMethods,
    ),
  };
}

async function causes(): Promise<Cause[]> {
  const { docs } = await (await payload()).find({ collection: "causes", depth: 1, pagination: false, sort: "order" });
  return docs.flatMap((c) => {
    const image = toImage(c.image, `${c.title} — Sarvamangal Education Trust`);
    return image && c.slug
      ? [
          {
            slug: c.slug,
            title: c.title,
            motto: c.motto?.trim() || undefined,
            tagline: c.tagline,
            summary: c.summary,
            linkLabel: c.linkLabel?.trim() || undefined,
            image,
            order: c.order ?? 10,
          },
        ]
      : [];
  });
}

/** The write-up as HTML, or nothing when the editor left it empty. */
function richTextToHtml(body: PEvent["body"]): string | undefined {
  if (!body?.root?.children?.length) return undefined;
  // No wrapper <div>: the page styles the paragraphs and headings directly (.prose-camp > p).
  const html = convertLexicalToHTML({
    data: body as Parameters<typeof convertLexicalToHTML>[0]["data"],
    disableContainer: true,
  }).trim();
  // An editor that was opened and cleared leaves an empty paragraph behind.
  return html.replace(/<p>\s*(<br\s*\/?>)?\s*<\/p>/g, "").trim() ? html : undefined;
}

function toEvent(e: PEvent): CampEvent | null {
  const startDate = toDate(e.startDate);
  if (!e.slug || !startDate) return null;
  const b = e.beneficiaries;
  return {
    id: String(e.id),
    slug: e.slug,
    title: e.title,
    startDate,
    endDate: toDate(e.endDate),
    timeLabel: e.timeLabel ?? undefined,
    cause: causeRef(e.cause),
    venue: e.venue ?? undefined,
    locality: e.locality ?? undefined,
    city: e.city ?? undefined,
    state: e.state,
    summary: e.summary ?? undefined,
    highlights: e.highlights?.map((h) => h.item.trim()).filter(Boolean),
    bodyHtml: richTextToHtml(e.body),
    gallery: (e.gallery ?? []).map((m) => toImage(m, e.title)).filter((m): m is ImageRef => Boolean(m)),
    seoTitle: e.seoTitle?.trim() || undefined,
    seoDescription: e.seoDescription?.trim() || undefined,
    coverImage: toImage(e.coverImage, `${e.title} — Sarvamangal Education Trust`),
    beneficiaries: b?.count ? { count: b.count, label: b.label || "people", approximate: Boolean(b.approximate) } : undefined,
    partners: e.partners?.map((p) => p.name).filter(Boolean),
  };
}

// Drafts are being prepared in /admin and aren't on the website yet.
const published = { _status: { equals: "published" } } as const;

/** Every list (homepage, register, causes, sitemap) needs the facts, not the write-up or gallery. */
async function events(): Promise<CampEvent[]> {
  const { docs } = await (await payload()).find({
    collection: "events",
    depth: 1,
    pagination: false,
    sort: "-startDate",
    where: published,
    select: { body: false, gallery: false },
  });
  return docs.map((doc) => toEvent(doc as PEvent)).filter((e): e is CampEvent => e !== null);
}

async function event(slug: string): Promise<CampEvent | null> {
  const { docs } = await (await payload()).find({
    collection: "events",
    depth: 1,
    limit: 1,
    pagination: false,
    where: { and: [published, { slug: { equals: slug } }] },
  });
  return docs[0] ? toEvent(docs[0]) : null;
}

async function banners() {
  const { docs } = await (await payload()).find({ collection: "banners", depth: 1, pagination: false, sort: "order" });
  return docs.map((b) => ({
    id: String(b.id),
    title: b.title,
    titleAccent: b.titleAccent?.trim() || undefined,
    text: b.text?.trim() || undefined,
    causeSlug: causeRef(b.cause)?.slug,
    image: toImage(b.photo, [b.title, b.titleAccent].filter(Boolean).join(" ")),
  }));
}

async function testimonials() {
  const { docs } = await (await payload()).find({ collection: "testimonials", depth: 1, pagination: false, sort: "order" });
  return docs.map((t) => ({
    id: String(t.id),
    quote: t.quote,
    name: t.name,
    role: t.role ?? "",
    supporterSince: t.supporterSince ?? undefined,
    photo: toImage(t.photo, t.name),
  }));
}

async function supporters() {
  const { docs } = await (await payload()).find({ collection: "supporters", depth: 1, pagination: false, sort: "order" });
  return docs.map((s) => ({
    id: String(s.id),
    name: s.name,
    url: s.url ?? undefined,
    logo: toImage(s.logo, `${s.name} logo`),
  }));
}

async function donationTiers() {
  const { docs } = await (await payload()).find({ collection: "donation-tiers", depth: 1, pagination: false, sort: "order" });
  return docs.map((t) => ({
    id: String(t.id),
    amount: t.amount ?? null,
    title: t.title,
    outcome: t.outcome,
    causeSlug: causeRef(t.cause)?.slug,
  }));
}

async function faqs() {
  const { docs } = await (await payload()).find({ collection: "faqs", depth: 0, pagination: false, sort: "order" });
  return docs.map((f) => ({ id: String(f.id), question: f.question, answer: f.answer }));
}

async function appeal(): Promise<Appeal | null> {
  // depth 2: the cause's own photo is the fallback image.
  // Not publicly readable (a switched-off appeal may hold drafts); the site reads it here, on the server.
  const raw = await (await payload()).findGlobal({ slug: "fundraising-appeal", depth: 2, overrideAccess: true });
  if (!raw.enabled || !raw.title) return null;

  const measure = raw.measure === "items" ? "items" : "money";
  const itemLabel = raw.itemLabel?.trim() || undefined;
  const goal = raw.goalAmount || undefined;
  const soFar = raw.raisedAmount ?? 0;
  // Nothing honest to show: an item count with no name, or no goal and nothing so far.
  if ((measure === "items" && !itemLabel) || (!goal && soFar <= 0)) return null;

  const cause = raw.cause && typeof raw.cause === "object" ? raw.cause : null;
  return {
    title: raw.title,
    description: raw.description?.trim() || undefined,
    measure,
    itemLabel,
    soFar,
    atLeast: Boolean(raw.atLeast),
    goal,
    donors: raw.donorCount ?? undefined,
    endDate: toDate(raw.endDate),
    cause: causeRef(cause),
    image: toImage(raw.image, raw.title) ?? (cause ? toImage(cause.image, cause.title) : undefined),
  };
}

async function liveUpdates(): Promise<LiveUpdates> {
  const raw = await (await payload()).findGlobal({ slug: "live-updates", depth: 0 });
  const counters = (raw.counters ?? [])
    .filter((c) => c.label?.trim() && typeof c.value === "number")
    .map((c) => ({ value: c.value, plus: Boolean(c.plus), label: c.label.trim(), icon: c.icon }));
  return { counters, updatedAt: counters.length > 0 ? toDate(raw.updatedAt) : undefined };
}

/** The four "Website text" globals, each laid over its part of the built-in copy. */
async function copy(): Promise<SiteCopy> {
  const p = await payload();
  const keys = Object.keys(COPY_GLOBALS) as (keyof SiteCopy)[];
  const docs = await Promise.all(keys.map((key) => p.findGlobal({ slug: COPY_GLOBALS[key], depth: 1 })));
  return Object.fromEntries(keys.map((key, i) => [key, mergeCopy(defaultCopy[key], docs[i])])) as SiteCopy;
}

export const payloadSource: ContentSource = {
  siteSettings,
  causes,
  events,
  event,
  banners,
  testimonials,
  supporters,
  donationTiers,
  faqs,
  appeal,
  liveUpdates,
  copy,
};
