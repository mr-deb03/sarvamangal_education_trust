/**
 * Content types the website renders.
 *
 * These are the site's own shapes, not Payload's. Both content sources
 * (`payload/source.ts` and `seed/source.ts`) map into them, so components
 * never see a Payload document or a media relation.
 */

import type { Identity, SiteCopy } from "./copy/defaults";
import type { LiveIcon, SocialPlatform } from "./options";

export type { Identity, LiveIcon, SiteCopy, SocialPlatform };
export type { CopyImage, HeaderLink, NavLink, Plural } from "./copy/defaults";

export type ImageRef = {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  /** Focal point set in the admin, in percent. Used as object-position. */
  focalPoint?: { x: number; y: number };
  /** A 1200×630 JPEG of the photo for link previews (the CMS's "og" size). */
  shareSrc?: string;
};

export type CauseRef = {
  slug: string;
  title: string;
};

export type Cause = CauseRef & {
  /** A Sanskrit line, above the title on the cause cards: "सर्वे सन्तु निरामयाः". */
  motto?: string;
  tagline: string;
  summary: string;
  /** The cards' link text, "See our health initiatives"; without it they show the camp count. */
  linkLabel?: string;
  /** From the CMS only; a cause without one shows its colour block instead. */
  image?: ImageRef;
  order: number;
};

export type CampEvent = {
  id: string;
  /** Same slug as the old WordPress post, so old URLs can redirect 1:1. */
  slug: string;
  title: string;
  /** Calendar date in India, `YYYY-MM-DD`. */
  startDate: string;
  endDate?: string;
  /** Free text, e.g. "9 am – 1 pm". */
  timeLabel?: string;
  cause?: CauseRef;
  venue?: string;
  /** Neighbourhood, e.g. "Bhandup West". */
  locality?: string;
  city?: string;
  state: string;
  summary?: string;
  /** What people get at the camp ("Free BP and sugar check"). Shown while it's coming up. */
  highlights?: string[];
  /** The full write-up, rendered to HTML from the CMS's rich text. */
  bodyHtml?: string;
  gallery?: ImageRef[];
  /** Optional overrides for Google; the page falls back to title / summary. */
  seoTitle?: string;
  seoDescription?: string;
  coverImage?: ImageRef;
  beneficiaries?: {
    count: number;
    /** What was counted: "patients", "volunteers", "children"… */
    label: string;
    /** Render as "200+" rather than an exact figure. */
    approximate?: boolean;
  };
  partners?: string[];
};

export type EventTimeline = {
  /** Soonest first. */
  upcoming: CampEvent[];
  /** Most recent first. */
  past: CampEvent[];
  total: number;
  /** Number of events per cause slug. */
  countByCause: Record<string, number>;
  /** Year of the first camp on the register, e.g. "2016". */
  firstYear?: string;
};

export type Testimonial = {
  id: string;
  quote: string;
  name: string;
  role: string;
  supporterSince?: number;
  /** Links the testimonial to a cause in the CMS (used by the seed). */
  causeSlug?: string;
  /** The person's photo. Without one, the card shows their initials. */
  photo?: ImageRef;
};

/**
 * One of the rotating banners that open the homepage (admin → Homepage → Banners): a finished
 * banner picture, with its words typed out (they become the picture's alt text).
 */
export type Banner = {
  id: string;
  /** The headline's first part: "While we count our calories, they count". */
  title: string;
  /** The rest of the headline: "on their next meal." */
  titleAccent?: string;
  /** The line under the headline. */
  text?: string;
  /** The banner links to the donation app with this cause chosen. */
  causeSlug?: string;
  /** The banner picture (CMS only); a banner without one isn't shown. */
  image?: ImageRef;
};

export type Supporter = {
  id: string;
  name: string;
  url?: string;
  logo?: ImageRef;
};

export type DonationTier = {
  id: string;
  /** `null` = donor chooses the amount. */
  amount: number | null;
  title: string;
  outcome: string;
  causeSlug?: string;
};

export type Faq = {
  id: string;
  question: string;
  answer: string;
};

export type ImpactStat = {
  value: string;
  label: string;
};


export type SiteSettings = {
  /** Name, description, logo, share image and search-engine facts (Site settings → Identity & SEO). */
  identity: Identity;
  hero: {
    eyebrow: string;
    /** Each entry renders on its own line. */
    headlineLines: string[];
    /** Words inside the headline that get the crimson accent underline. */
    highlightWords: string[];
    intro: string;
    /** The hero wall's large tile (Site settings → Homepage hero → Main photo). */
    image?: ImageRef;
  };
  impactStats: ImpactStat[];
  /** The quote beside the donation amounts (the name is from when it was the notebooks' line). */
  notebookQuote: {
    /** The Hindi line. */
    text: string;
    /** The English line under it. */
    translation: string;
    /** The small heading above it. */
    note: string;
  };
  donateUrl: string;
  /** Digits only, with country code, e.g. "918108103856". */
  whatsappNumber: string;
  contact: {
    addressLines: string[];
    locality: string;
    city: string;
    state: string;
    postalCode?: string;
    phone: string;
    email: string;
  };
  legal: {
    registrationNo: string;
    pan: string;
    eightyGNo: string;
    /** `YYYY-MM-DD` */
    eightyGDate: string;
  };
  socials: { platform: SocialPlatform; url: string }[];
  /** "Ways to pay" in the footer (Site settings → Links): name, and its logo from the CMS. */
  paymentMethods: { name: string; logo?: ImageRef }[];
};

/** The current appeal (Payload global "fundraising-appeal"). */
export type Appeal = {
  title: string;
  description?: string;
  /** What the numbers count: rupees raised, or things given out. */
  measure: "money" | "items";
  /** For "items": what the number counts, e.g. "pouches distributed". */
  itemLabel?: string;
  /** Rupees raised or things given out so far. */
  soFar: number;
  /** Show `soFar` as a minimum ("1,500+"). */
  atLeast: boolean;
  /** Optional: without a goal the appeal is open-ended (no progress bar). */
  goal?: number;
  donors?: number;
  /** `YYYY-MM-DD`; the appeal hides after this date. */
  endDate?: string;
  cause?: CauseRef;
  image?: ImageRef;
};

/** An appeal ready to render: progress worked out for today. */
export type AppealView = Appeal & {
  /** 0–100, capped. Only when there is a goal. */
  percent?: number;
  daysLeft?: number;
};

/** A running total in the live ticker, e.g. 1,500+ pouches given to students. */
export type LiveCounter = {
  value: number;
  /** Render as "1,500+". */
  plus: boolean;
  label: string;
  icon: LiveIcon;
};

export type LiveUpdates = {
  counters: LiveCounter[];
  /** `YYYY-MM-DD` (India) of the last save in /admin. */
  updatedAt?: string;
};

/** What every content backend (Payload, seed) must provide. */
export type ContentSource = {
  siteSettings(): Promise<SiteSettings>;
  causes(): Promise<Cause[]>;
  /** Newest first. Without the write-up and gallery (see `event`). */
  events(): Promise<CampEvent[]>;
  /** One published camp with its full write-up and gallery, or null. */
  event(slug: string): Promise<CampEvent | null>;
  banners(): Promise<Banner[]>;
  testimonials(): Promise<Testimonial[]>;
  supporters(): Promise<Supporter[]>;
  donationTiers(): Promise<DonationTier[]>;
  faqs(): Promise<Faq[]>;
  /** Null when switched off or incomplete. */
  appeal(): Promise<Appeal | null>;
  liveUpdates(): Promise<LiveUpdates>;
  /** All website text, CMS values over the built-in copy. */
  copy(): Promise<SiteCopy>;
};

export type HomePageData = {
  settings: SiteSettings;
  causes: Cause[];
  timeline: EventTimeline;
  banners: Banner[];
  testimonials: Testimonial[];
  supporters: Supporter[];
  donationTiers: DonationTier[];
  faqs: Faq[];
  /** Null when there is no live appeal. */
  appeal: AppealView | null;
  liveUpdates: LiveUpdates;
  copy: SiteCopy;
};
