@AGENTS.md

# CLAUDE.md

New website for **Sarvamangal Education Trust** (sarvamangaleducationtrust.org), a
Mumbai public charitable trust (est. 2015) that runs free health camps, blood drives,
notebook distribution, coding classes and career/exam-anxiety seminars.
It replaces the old WordPress site.

**One app:** the public website and the **Payload CMS** admin (`/admin`) and API
(`/api/*`) run in this same Next.js project, as two root layouts:
`src/app/(frontend)` and `src/app/(payload)`.

**The site's two jobs:** move visitors to **donate** (or volunteer), and **rank** —
the owner runs SEO marketing on it. Every decision is judged against those two.

Design source of truth: `design-system/sarvamangal/MASTER.md`. Read it before
touching any UI.

## Status — build in phases, get approval between them

- **Phase 1: landing page** — done.
- **Phase 2 (in progress, started Nov 2026 on the owner's go-ahead):**
  - Built: `/events` (the full register, by year), `/events/[slug]` (one page per camp,
    prebuilt from the CMS; new camps render on first visit), `/causes`, `/causes/[slug]`,
    old-WordPress-URL redirects (`redirects()` in `next.config.ts`, from `seed/events.ts`
    — the old site's 35 posts — plus the old events list and cause URLs), sitemap.
  - Built Nov 2026 from the old site's text, every word in the CMS: `/about`,
    `/volunteer`, `/csr`, `/contact` (each with its form → admin **Inbox**),
    `/privacy-policy`, `/terms` (no refund policy page — owner's call; refund terms sit
    under Donations in /terms). They're in the header/footer menus (Website text →
    Header & footer), the Volunteer/CSR buttons link to them, and they're in `sitemap.ts`.
  - Not built: `/blog`. The old site has 6 real articles (WordPress `posts`) to start from.
    When it ships: add `ROUTES.blog`, its menu links in /admin, and the sitemap route.
  - Camp pages carry the old WordPress pages' write-ups and galleries:
    `seed/event-stories.ts` (generated from the old pages; text unedited apart from
    spacing and sentence-case section headings; photos from each page's gallery widget
    only, not its decorative images, some of which were stock/news photos). `npm run
    seed` fills a camp's write-up and gallery **only while they're empty**, uploading the
    photos into Media. Camp page: photo banner, details card, full-screen photo viewer
    (`components/events/EventGallery.tsx`).
  - **Before launch:** seed photos point at `sarvamangaleducationtrust.org/wp-content/…`.
    Once the domain serves this app those URLs die — production must run on Payload
    (photos in Media + Blob storage), not on seed content.

### Images: CMS only (owner's rule, Nov 2026)

- **The repo holds no image files** — no `public/` folder, no `icon.png`. Every photo,
  logo and icon is a Payload Media upload. Don't add image files to the repo.
- **Media stores WebP** (`collections/Media.ts`: `formatOptions` WebP q80, originals
  ≤ 1920 px — the widest `deviceSizes`), a WebP `thumbnail` (480 px), and an `og` size:
  1200 × 630 **JPEG**, used only for link previews (not every app shows WebP previews).
  `ImageRef.shareSrc` / `CopyImage.shareSrc` carry it; `pageMetadata` and the Event /
  NGO JSON-LD prefer it. Visitors get AVIF/WebP from `next/image` either way.
  All 578 existing uploads were converted in place (same ids) — 135 MB → 95 MB.
- Where each image lives: hero photo, logo, footer mark (= favicon), default share
  image and **payment logos** ("Ways to pay") in Site settings; cause photos, camp
  covers/galleries, **homepage banner photos**, testimonial photos, supporter logos in their collections; page photos
  (About, Volunteer, the homepage volunteer card) in Website text.
- Every image is optional in the code: a missing one hides (header falls back to the
  short name, a cause tile to its ink block). Built-in defaults have **no photos**
  (`src: ""`), so with no database (seed mode) the site shows only the camp photos still
  hosted on the old WordPress site.
- Fixed addresses for things whose config can't read the CMS: `/site-icon`
  (`app/(frontend)/site-icon/route.ts`) redirects to the logo mark — the admin's favicon
  and its first-account screen use it. The admin sign-in background is the CMS hero
  photo (`LoginIntro.tsx` sets `--sm-login-photo`).
- A new database starts with **no images**: copy them from an existing one (database
  dump + the `media/` folder, or the Blob store). `npm run seed` can only fetch camp
  photos from the old WordPress site.
- Seed fixes (Nov 2026): it no longer re-uploads a cover for a camp that exists (each run
  used to add a duplicate — names ending in a year can't be matched once Payload
  renumbers them, e.g. `…-2026` → `…-2028`), it matches earlier uploads saved as WebP or
  with a `-1` suffix, and `seed:force` never overwrites a CMS photo with an empty one.

## Commands

```bash
npm run dev               # site on :3000, admin on :3000/admin (first visit creates the first user)
                          # DATABASE_URI empty → site runs on built-in seed content, no admin
npm run build             # production build — run before calling work done
npm run lint
npx tsc --noEmit

npm run seed              # load the original content (35 events, website text…) into Payload; skips existing
                          # records, fills only empty fields (new text, camp write-ups/photos)
npm run seed:force        # …and overwrite existing records with the seed values (script: src/payload/seed/index.ts)
                          # (scripts can't expire a running server's cache: restart `npm run dev`,
                          #  or save the record in /admin, to see script-loaded changes)
npm run generate:types    # after changing a collection → src/payload-types.ts
npm run generate:importmap   # after adding/changing admin components
npm run migrate:create    # Postgres: migration after schema changes; `npm run migrate` on deploy
npm run copy-content      # one-time: local DB → a new empty DB (Neon, or the VPS via SSH tunnel) + photos to
                          # Vercel Blob; asks for 3 values; safe to re-run (alias: copy-to-vercel)
npm run media:upload      # just the photos (BLOB_READ_WRITE_TOKEN set in the shell; safe to re-run)
```

Deploying (Vercel for this site and `donation_sarvamangal`, test first; the API stays on the VPS):
**`DEPLOY.md`**. **VPS staging** (Nov 2026): `deploy/vps/STAGING.md` — the website at
`staging.sarvamangaleducationtrust.org` (pm2 `sarvamangal-staging` on 127.0.0.1:3200 behind Apache — in
staging's **own** pm2 under Node 24, `PM2_HOME=~/.pm2-staging`, boot service `pm2-staging`; the VPS's API
runs on an older nvm Node with its own pm2, which staging must never touch —
its own Postgres DB `sarvamangal_staging`, photos in `media/` on disk — no Blob token), the donation
app at `staging.donation.sarvamangaleducationtrust.org` (static `dist/`, test API). Redeploy:
`bash deploy/vps/deploy-staging.sh` on the VPS. **LIVE since 3 Dec 2026 (owner's call) on the same
VPS** — `deploy/vps/LIVE.md`: folder `/var/www/sarvamangal-live`, pm2 `sarvamangal-live` on 127.0.0.1:3300
(in the same Node 24 pm2, `PM2_HOME=~/.pm2-staging`), its own DB `sarvamangal_live` copied from the local
DB, Apache vhost `deploy/vps/apache/sarvamangaleducationtrust.org.conf` (www → apex, HSTS; HTTPS on 443
only — Apache doesn't listen on 80, certbot standalone like staging), then the Hostinger DNS switch
(domain, DNS and email at Hostinger; WordPress on Hostinger shared hosting stays as the way back).
Donate buttons go to the current portal `https://donation.sarvamangaleducationtrust.org/` until the new
donation app is live. Updates: staging first, then `bash deploy/vps/deploy-live.sh` (refuses to run
unless `.env.local` has the live `NEXT_PUBLIC_SITE_URL`). Postgres there needs the `postgres`
password to create databases (pg_hba `md5`). A database copied by `copy-content` has no
`payload_migrations` rows, and the migrations after the baseline aren't idempotent: record every
name in `src/migrations/index.ts` as applied (batch 1) before the first deploy, as done for
`sarvamangal_live` — or the deploy's migrate stops at "already exists". Live content is edited in its
own /admin; the local DB is no longer the source. `INDEXABLE` (`src/lib/site.ts`) is true only when
`SITE_URL` is the live domain or localhost, so staging says noindex; its Apache vhost also sends
`X-Robots-Tag: noindex`. On Vercel: `vercel.json` pins functions to Singapore (`sin1`, next to Neon — Neon
has no Mumbai) and builds with `scripts/vercel-build.mjs` (`payload migrate` when the deployment
has a database, then `next build`). `src/lib/database-uri.ts` is the one place that picks the
database — the site, Payload and that build script all import it: `DATABASE_URI`, else Neon's
pooled `DATABASE_URL` — or `<prefix>DATABASE_URL` if it was connected with a custom prefix (the
test project's is `DATABASE_URL_DATABASE_URL`, Nov 2026) — **on Vercel production only**
(previews stay on seed content). Without a database a deployment silently shows seed content
(the Donate button then goes to the live donation domain) — that's the first thing to check. `src/lib/site.ts`:
`SITE_URL` = `NEXT_PUBLIC_SITE_URL`, else Vercel's production address (a `*.vercel.app` test copy links
to itself), else the live domain; `INDEXABLE` is false on previews and on a production deployment
still on `*.vercel.app` (robots.txt disallow + `noindex` meta in the root layout).

## Skills — use them

- **ui-ux-pro-max** (installed globally, `~/.claude/skills`): run its search for any
  new page or component (`--design-system`, `--domain ux|typography|color|landing`).
  Its generic recommendations were overridden for this brand; MASTER.md records
  what was chosen and why. Teammates: `npx skills add nextlevelbuilder/ui-ux-pro-max-skill`.
- **frontend-design** (`.claude/skills/`): plan → critique → build for every new
  page; keep the one signature element per page.
- **web-design-guidelines** (`.claude/skills/`): run as the review pass before
  handing a page over.

Same set as HireHQ (`skills-lock.json`).

## Next 16 specifics (differ from training data — read AGENTS.md)

- **Cache Components is on** (`cacheComponents: true`). All CMS reads are
  `"use cache"` functions in `src/lib/cms/index.ts` with `cacheTag(<CMS_TAGS>)`
  + `cacheLife(...)`. Do not `fetch` CMS data anywhere else.
- `new Date()` / `Date.now()` in render fails the prerender. Read the time only
  inside a `"use cache"` scope (see `getEventTimeline`, `CurrentYear` in Footer).
- `revalidateTag(tag, profile)` — the one-argument form is deprecated. Saves in /admin use
  `{ expire: 0 }`: the next page load is fresh (verified). Don't add a second expire in
  `after()` — it made the first reload stale. Draft-only camp saves don't revalidate.
  (Accepted gap: the hook runs a few ms before Payload's transaction commits.)
- Pages that read `params` (`causes/[slug]`, `events/[slug]`) render a sync frame and
  await `params` inside `<Suspense>` (Partial Prefetching needs it for instant
  navigation); `generateStaticParams` still prerenders every known slug in full.
- `experimental.inlineCss` is on (prod only): the ~15 KB stylesheet ships inside the HTML.
- Don't call `usePathname` in components the root layout renders unless they sit in
  `<Suspense>` (it suspends for routes not in `generateStaticParams`).
- `next/image`: `preload` replaces `priority`; every `quality` value must be in
  `images.qualities` in `next.config.ts`; remote hosts in `remotePatterns`.
- Tailwind v4 runs through `@tailwindcss/turbopack` (no PostCSS config). Tokens live
  in `@theme` in `src/app/globals.css`.
- Route protection / redirects would go in `src/proxy.ts`, not `middleware.ts`.

## Architecture

```
src/app/(frontend)/      the website (root layout, pages, icons)
  [...slug]/page.tsx    catch-all → the site's not-found page (Phase 2: legacy redirects)
src/app/(payload)/       generated by Payload — admin + REST/GraphQL routes. Local changes to keep:
                         layout.tsx and admin/[[...segments]]/{page,not-found}.tsx call
                         `await connection()` (+ `instant = false`) so the admin renders per
                         request under Cache Components; custom.scss styles the Log out buttons
src/payload.config.ts    db adapter from DATABASE_URI (postgres:// or file: for SQLite)
src/payload/             collections, globals/, hooks/revalidate, fields, validators, access.ts (roles),
                         copy/ (the "Website text" globals, generated from the copy defaults),
                         seed/index.ts (`npm run seed`),
                         components/ (task dashboard, sign-in intro, admin logo,
                         labelled "Log out" buttons — header + sidebar)
src/payload-types.ts     generated
src/components/
  layout/   header, footer, mobile menu (<dialog>), Donate bar, WhatsApp chat
  ui/       buttons, breadcrumbs, Carousel, Reveal, Rupees, LangText, Fill, WhenNear…
  events/   RegisterEntry, RegisterList, UpcomingCamps (Ticket), Countdown — used on several pages
  causes/   CauseGrid (homepage + /causes)
  sections/ FinalCta, PhotoWall (WallTile) — shared closing section and wall tiles
  home/     homepage-only sections
  seo/      JsonLd, Analytics
src/lib/cms/
  index.ts        public API: getHomePageData, getCopy, getEvents, getEvent, getEventTimeline…
  types.ts        site-owned types (never leak Payload shapes into components)
  options.ts      fixed choices shared by the admin and the site (ticker icons, social networks)
  tags.ts         cache tags (imported by the Payload hooks too)
  copy/           defaults.ts (ALL website text + identity), merge.ts (CMS over defaults)
  payload/        Local API reads + mappers   ← used when DATABASE_URI is set
  seed/           real content from the old site  ← used otherwise
```

### Website text (no naked strings)

Every word on the site comes from the CMS. `src/lib/cms/copy/defaults.ts` holds all of
it, and is the single source of truth for its shape:
- The admin fields are **generated** from it (`src/payload/copy/fields.ts`): six
  globals under **Website text** — Header & footer (`site-layout`), Homepage sections
  (`homepage-sections`), Page text (`page-text`: events, camp, causes, about, volunteer,
  CSR, contact, not-found), Policies (`policy-text`: privacy and terms, as sections),
  Forms (`form-text`: labels, hints, error messages, thank-you notes — the server
  action reads its error messages from here too), Buttons & labels (`labels`). Editors
  and admins can edit them (owner's call, Nov 2026). Fields come pre-filled; clearing
  one restores the built-in text (`mergeCopy`). `copyGlobal({ tabLabels })` names a tab
  when the key alone would mislead ("csr" is the CSR page there, not the homepage card).
- **Policy text** (`components/legal/PolicyText.tsx`): plain text, not rich text — a blank
  line starts a paragraph, "- " a bullet, `**…**` bold; `{email}`, `{phone}`, `{address}`,
  `{siteName}` come from Site settings, `{termsLink}` / `{privacyLink}` become links.
  Section anchors come from the heading ("Donations & payments" → `#donations-and-payments`,
  where the old refund-policy URL redirects — keep that heading).
- **Site settings → Identity & SEO** (admins only): name, short name, homepage title,
  description, alternate names, founding year, Twitter handle, logo, footer mark,
  default share image, `areaServed`, `knowsAbout`. Replaces the old `SITE_NAME` /
  `SITE_DESCRIPTION` constants; `src/lib/site.ts` keeps only `SITE_URL` and `ROUTES`.
- `{tokens}` are filled by `fill()`; counts use `{ one, other }` + `plural()`
  (`src/lib/format.ts`). `<Fill>` fills a token with an element (`<Rupees>`).
- Components get `copy` (server) or just the strings they render (client leaves).
- **Adding text:** add it to `defaults.ts` → use it (`copy.home.faq.title`) →
  `npm run generate:types` → `npm run seed` (fills new, still-empty fields into the
  saved globals; never overwrites an editor's text) → Postgres: `npm run migrate:create`.
  **Changing** a default doesn't reach a saved global — edit it in /admin (or clear it).
- **Enforced by lint**: `react/jsx-no-literals` + a `no-restricted-syntax` rule fail on
  JSX text, string children in conditionals, and literal `aria-label` / `alt` /
  `title` / `placeholder` in `src/components` and `src/app/(frontend)`.
- Stays in code on purpose: route paths and `#anchors`, date/number formatting and
  joiners (" · ", " – "), schema.org enums, decorative `alt=""`, the GA snippet.
  (Payment logos moved to Site settings → Links → Ways to pay, Nov 2026.)

- **Events come from the CMS.** Editors add a camp at /admin → save → the
  collection's afterChange hook (`src/payload/hooks/revalidate.ts`) calls
  `revalidateTag(<tag>, { expire: 0 })` in-process → the next visitor sees it.
  Future-dated events get the homepage's **Coming up** section
  (`components/home/UpcomingCamps.tsx`, right after the hero, hidden when nothing is
  scheduled): a free-entry ticket with a live countdown (`Countdown.tsx`, computed in
  the browser), Add to calendar / Directions / WhatsApp share (`lib/event-links.ts`),
  Volunteer and Help fund buttons, and the event's **"At the camp"** list
  (`highlights`). The upcoming/past split re-evaluates daily on its own.
- **Homepage banners (owner's call, 2 Dec 2026 — replaced the photo-wall hero).** Collection
  `banners` (admin → Homepage → Banners; editors can edit): **banner picture** (the owner's finished
  design — photo, words and Donate Now button in one image), the banner's words typed out (headline,
  its second part, the line under it — they become the picture's alt text), cause, order.
  `components/home/HeroBanners.tsx` shows each picture edge to edge, from the header down to the next
  section (owner: no white space around it), from 640px at least 37vw tall (capped at the screen
  under the header; the extra height is cut from the picture's left, photo side — the words always
  show whole; a full-screen-height version was rolled back, 3 Dec 2026). **Phones get their own
  design** (owner: "too small in mobile view"): the picture's photo side in a 4:3 frame (same file,
  `object-left`) over a cream panel with the slanted crimson rule, the banner's typed-out words as
  real text and a full-width Donate now (MASTER.md). Dots/arrows
  on the picture (`Carousel controlsOver` + `controlsOverPosition`), the whole card a
  link to `donateHref(donateUrl, { cause })`, turned by the shared
  `components/ui/Carousel.tsx` (6 s); a banner without a picture isn't shown. (A rebuild as live
  text — cream panel, slanted rule, text in `cqw` — was tried first the same day; the owner chose
  the original pictures: "add the original ones".) The page's
  `<h1>` is Site settings → Homepage hero → Headline, visually hidden; the other hero fields are
  unused for now but kept, as are `Hero.tsx` / `HeroWall.tsx` / `HeroGive.tsx` and Homepage
  sections → Hero text (none of it shown now; the "Indian citizens only" line came off the banner at the owner's request, 2 Dec 2026) — to bring the old
  hero back, see the comment in `app/(frontend)/page.tsx`. Migration
  `20261202_090540_homepage_banners`. The pictures are the owner's second set, 2400×770 (stored
  1920×616 WebP in Media: `banner-meals-for-children`, `banner-stationery-kits-for-children`,
  `banner-floor-mats-for-young-learners`). New banners: same shape (3.12:1), 3840 × 1232 ideally
  (Media still stores them at most 1920 wide unless that cap is raised). `npm run seed` creates the banners' text only, so a new
  database needs the pictures uploaded in /admin (local copies: those three in `media/`).
  **Replacing a file under the same name** (e.g. a script with `overwriteExistingFiles`) leaves
  `next/image` and browsers serving the old picture from cache — give the new file a new name.
  In `npm run dev`, a script's data changes show after one Ctrl+Shift+R (no-cache) reload.
- Payload is pinned to **3.91.0** (every `@payloadcms/*` package must match):
  3.92+ needs Node ≥ 24.22.1; this machine has 24.11. Upgrade Node first, then
  all Payload packages together. Next must stay within Payload's range (≥16.3.3 <17).
- Content collections are publicly readable; everything else needs a signed-in
  team member. **Uploads**: `/media` on disk (git-ignored) locally; **Vercel Blob** when
  `BLOB_READ_WRITE_TOKEN` is set (`@payloadcms/storage-vercel-blob` in `payload.config.ts`, Nov
  2026). Photo URLs stay `/api/media/file/<name>` either way (Payload serves them), files sit at the
  store's root under their own names, and `clientUploads` sends photos from the browser straight to
  Blob (Vercel functions take ≤ 4.5 MB; the server still converts/resizes). `alwaysInsertFields`
  gives Media its `prefix` / `_objectkey` columns with or without a token — keep it, or a copied
  database won't match. The upload handler is pinned in the import map (`admin.dependencies`).
- Site settings is a Payload global; any empty field falls back to `seed/content.ts`.
- **Fundraising appeal** (global `fundraising-appeal`, admin → Homepage): counts money
  (₹) or things given out ("pouches distributed"), with an optional goal — with a goal
  it shows a progress bar, without one the running total ("1,500+ … so far, and
  counting"). `getAppeal()` hides it unless switched on and complete, and after its
  end date; it renders between the register and the Give section
  (`components/home/Appeal.tsx`). There is deliberately **no seed appeal** — figures
  only ever come from the trust. Switched off and cleared (Nov 2026); turn the appeal on again
  when there's a goal to show. (The pouch total was in the live ticker, which is now removed —
  so it shows nowhere on the site.)
- **Live ticker — REMOVED from the homepage (owner's call, 1 Dec 2026).** Its admin global is
  hidden (`admin.hidden`), its saved totals and `components/home/LiveBar.tsx` are kept, and the
  dashboard's "Update the live ticker" action is gone. To bring it back: render `<LiveBar>` again
  in `app/(frontend)/page.tsx` (see the comment there) and un-hide the global. What it was:
  global `live-updates` (admin → Homepage → Live updates ticker), the
  scrolling "● Live" band under the header. Totals come from the trust ("1,500+ pouches
  given to students"; "updated" = the last save); `components/home/LiveBar.tsx` adds the
  latest camp and the camp count from Events (no next-camp item — owner's call). Pauses on hover (no pause
  button — owner's call); still under reduced motion. No seed totals — figures only come from the trust.
- **Admin panel** (/admin):
  - **Roles** (`src/payload/access.ts`): *admin* = everything; *editor* = camps, photos,
    ticker, appeal, banners, testimonials, supporters, FAQs. Site settings, causes, donation amounts
    and team members are admin-only and hidden from editors' sidebar. Only admins can set
    a role; the first account is always an admin; accounts with no role count as admins.
  - **Drafts & history**: events have drafts ("Save draft" / "Publish changes"); the
    website reads `_status = published` only. Events, causes, homepage collections and all
    globals keep edit history (Versions tab → "Restore this version").
  - **Dashboard** (`components/Dashboard.tsx`, `beforeDashboard`): quick actions, next /
    latest camp, drafts, admin links. **Look**: Fraunces + Inter loaded in
    `(payload)/layout.tsx`; `custom.scss` on Payload's theme variables (light + dark).
    **Logo** (`components/AdminLogo.tsx`): the round mark + the trust's name as live text
    (the logo PNG's black lettering vanishes in dark mode), name from Site settings →
    Identity — large on sign-in (`graphics.Logo`), "Sarvamangal · Admin" top-left
    (`graphics.Icon`; Payload's 18px home-link box is widened), and at the top of the
    side menu with "View the website" (`beforeNavLinks`). **Buttons**: crimson primary,
    outlined secondary, soft-crimson "Create New" pills — all rounded (split buttons keep
    their joined corners); dark mode uses a lighter crimson for text (`--sm-crimson-text`).
    Sign-in says "Sign in" (`i18n.translations`), has a "Back to the website" link
    (`afterLogin`); the first-account and password screens share its photo and card.
    **Show/hide password** (owner, 3 Dec 2026): an eye button inside every admin password box —
    sign-in, first account, reset, change password — from `components/PasswordReveal.tsx`, an
    `admin.components.providers` entry (Payload's field has no such option). It watches the page
    for `.field-type.password input`, portals a button after each, flips `type` to text and keeps
    it there while shown (React re-applies type="password" on every keystroke). Styles in custom.scss.
  - **Production DB** (Nov 2026): starts as a copy of the local DB (`npm run copy-content`,
    `scripts/copy-content.mjs`: pg_dump → pg_restore, count check, Donate URL, photos — tested
    against scratch databases, 29 Nov 2026; it refuses a target that already holds other content). `src/migrations/20261129_135606_baseline` is the whole
    schema as of 29 Nov 2026; on a copied DB it skips itself (the tables exist) and is only recorded,
    so the dump leaves out `payload_migrations` data. Vercel's build (`vercel.json`) runs
    `payload migrate` when `DATABASE_URI` is set — production only; previews run on seed content.
    **Schema change from now on:** edit the collection → `npm run migrate:create <name>` → commit
    `src/migrations/` → deploy. Dev's automatic push never reaches production.
- **Forms → Inbox** (collection `enquiries`, admin → Inbox): the volunteer, CSR and
  contact forms (`components/forms/EnquiryForms.tsx`, `useActionState`) post to the
  server action `submitEnquiry` in `src/lib/enquiries.ts`, which validates, drops bots
  (hidden `website` field) and saves with `overrideAccess` — the public API can't read
  or write enquiries. With no `DATABASE_URI` (Vercel today) the form says it couldn't
  send and offers WhatsApp instead. The dashboard shows a "New from the website" banner
  while any are `status = new`. Fields mirror the old WordPress forms.
- **Floating WhatsApp chat** (`components/layout/WhatsAppChat.tsx`, every public page):
  bottom-right button (above the phone Donate bar) that opens a chat with Site settings →
  WhatsApp number, where the chatbot answers, with a greeting typed in. A welcome bubble
  shows once per visit after 6s. All WhatsApp links on the site use that one number.
- **Adding a field or content type**: collection in `src/payload/` → `npm run
  generate:types` → site type in `types.ts` → mapper in `payload/source.ts` +
  seed in `seed/` → getter in `cms/index.ts` (`"use cache"` + tag) → map the
  collection to its tag in `src/payload/hooks/revalidate.ts` → Postgres:
  `npm run migrate:create`.
- Donation payments happen on the separate React app at
  `donation.sarvamangaleducationtrust.org` (repo `donation_sarvamangal`, Nov 2026; it replaced
  the donor pages of `sarvam_donation_management_frontend`; API + DB: `sarvam_donation_management`).
  We only link to it; `donateHref()` adds `?amount=&cause=<slug>`, and that app pre-fills its
  form with both (the donor can change them). The Give section sends the tier's cause, and
  each homepage banner its own cause (no amount). Cause slugs must match that app's `src/lib/reference.ts` (CAUSES) —
  add a cause there if you add one here. Local dev: Site settings → Donate URL →
  `http://localhost:5173/` (set in the local DB, 23 Nov 2026; `httpsUrl` allows http://localhost
  only when NODE_ENV isn't production). **Set it back to the https address before copying this
  database to production.** A script change shows after one no-cache reload (Ctrl+Shift+R). That app takes payment through **Easebuzz**. The footer's "Ways to pay" band shows
  UPI, RuPay, Visa, Mastercard and net banking (confirmed by the owner, Nov 2026;
  Site settings → Links → Ways to pay, logos as WebP uploads) — change it there if the
  Easebuzz account changes.
  **LIVE since 3 Dec 2026:** `donation.sarvamangaleducationtrust.org` serves the new app, built on the
  VPS in `/var/www/donation_sarvamangal-live` (`.env.production`: production API, `VITE_EASEBUZZ_ENV=prod`,
  live main site; update = `git pull --ff-only && npm ci && npm run build` there, Node 24). The production
  API (`/root/sarvam_donation_management`, its own pm2 `~/.pm2` + Node 22.9.0: `sarvam_server`,
  `maintenance_job`) was fast-forwarded to the test API's `feature/donation-by-mobile` code (451ac15),
  keeping its server-only edits to `app.js` (CORS list) and `get_donation_online_list.js`. Data stayed in
  `sarvam_db` (backup `/root/backups/sarvam_db_2026-12-03_1047.dump`). The **old admin panel isn't served**
  any more (owner skipped moving it; files kept in `/var/www/sarvam_donation_management_frontend/build` —
  give it an address, e.g. `admin.`, and add that to the API's CORS list, to bring back receipts/vouchers/
  offline entries). The previous Apache file is in `/root/backups/donation.…conf.before-new-app-*`.

## SEO rules (non-negotiable)

- Every page: `pageMetadata({ title, description, path })` from `src/lib/seo.ts`
  (sets canonical + full Open Graph). Descriptions ≤ 160 chars. One `<h1>`.
- JSON-LD: `NGO` + `WebSite` in the layout; `FAQPage` where FAQs render; `Event`
  for upcoming events and on event pages. Never assert what the page doesn't show.
- `sitemap.ts` lists **only routes that exist** — add each Phase 2 route as it ships.
- Keep old WordPress slugs: event slugs equal the old post slugs, so
  `/<old-slug>/` must 308 to `/events/<old-slug>` (Phase 2). Old cause URLs
  (`/health/`, `/education/`…) → `/causes/<slug>`; `/recent-events-sarvamangal-education-trust/` → `/events`.
- Server-render all content. Animations never hide content from crawlers:
  `[data-reveal]` sections are visible by default and only hidden while
  `<Reveal>` (`components/ui/Reveal.tsx`) is actively watching them (`data-reveal-state="hidden"`).
  Never write CSS that hides `[data-reveal]` globally — a section React
  re-mounts (hot reload, navigation) would then stay blank.
- Images: descriptive file names and alt text; `sizes` on every `next/image`.
- Unknown camp/cause slugs render the not-found page with `noindex` (status 200 —
  Cache Components streams the shell first); fine for search, don't fight it. Other
  unknown URLs get Next's prerendered `/_not-found` (a real 404) — its wording
  (Website text → Page text → Page not found) updates on the next deploy, not on save.
- Every page sets a share image: its own (camp cover, cause photo) or Site settings →
  default share image (`pageMetadata` always sends one). `robots.ts` allows
  `/api/media/file/` so Google can fetch CMS photos. Camp pages are `og:type article`.
- Old `/<slug>/` URLs (trailing slash) take two 308 hops (Next strips the slash first).
  Fine for ranking; collapsing them needs `skipTrailingSlashRedirect` + Proxy — not worth it.
- Speed (phones first): below-the-fold sections use `.defer-render`
  (`content-visibility: auto`); the testimonials are a carousel (`components/ui/Carousel.tsx`, owner's
  call 1 Dec 2026 — the drifting wall is gone), each quote in the HTML once, scroll-snap so swiping
  needs no script; its prev/next labels are CMS text (Buttons & labels → accessibility), added by
  migration `20261201_084157_testimonial_carousel_labels`; `images.deviceSizes`
  / `imageSizes` are trimmed; header and Donate bar have no blur on phones.
  Homepage banners (since 2 Dec 2026): the first banner's picture is preloaded (the LCP); the
  carousel fetches the others once it's on screen and that picture has arrived (or the page has
  loaded) — measured on a prod build: first picture ~17 KB AVIF on a phone, ~33 KB on a 1536px
  screen; the rest requested ~0.3–0.6 s later, long before the first turn at 6 s. What follows is the
  old hero, kept for if it comes back. Hero wall: the server sends the frame (ink tiles); the photos are added once the page
  is interactive and wave in (`HeroWall` → `WallTile withImage`), so a dozen image
  downloads stay off the phone's critical path (homepage mobile 87 → 90). Tiles are
  `fetchPriority="low"` and `prefetch={false}`; the header logo is not preloaded.
  **Phones get a one-photo carousel instead of the wall** (owner's call, 30 Nov 2026 —
  `HeroCarousel` in `HeroWall.tsx`, rules in MASTER.md): same deferral (photos after
  hydration), only the current + next photo downloaded, and the browser picks carousel or wall
  by width, so neither downloads the other's photos. Re-measure mobile Lighthouse after deploy. The footer is NOT `.defer-render` (content-visibility made axe misread
  its contrast). The Donate bar fades (opacity), never slides — no layout shift.
- **Fonts on the critical path: Inter + Fraunces only.** ₹ renders via `<Rupees>` in the
  system font (Inter/Fraunces list ₹ in their latin-ext files without drawing it, which
  cost ~140 KB). Small inline Hindi uses the system Devanagari font. Mukta draws only the
  Give section's quote and watermark (`.hindi-type`), switched on by `<WhenNear>` when
  that section approaches — otherwise Chrome fetches it with the page.
- Lighthouse (Nov 2026, local prod build, mobile simulated): see the review notes — keep
  mobile ≥ 90, CLS 0, a11y/BP/SEO 100. Measure the prod build, not `next dev`.

## Conventions

- **Tokens only** (`bg-ink`, `text-crimson`, `font-display`, `eyebrow`…) — no raw
  hex in components. `on-ink` utility for dark sections (also swaps the focus ring).
- **No handwriting or script fonts** — the owner rejected them. Two faces only
  (owner's choice, Nov 2026): **Fraunces** (headings and titles) and **Inter**
  (everything else). Mukta is loaded too, only for the Give section's large Hindi type
  (see Speed above); neither main face has Devanagari. Labels above titles use the
  `eyebrow` utility (small capitals). Hero key words get the crimson
  `.accent-underline` (an underline, not a highlight — owner's call).
- Buttons are links: `ButtonLink` / `buttonClasses()`. Touch targets ≥ 44px.
- Amounts: `<Rupees amount />`, never a hand-typed ₹. Hindi in CMS text: `<LangText>`
  adds `lang="hi"` to Devanagari runs.
- Every motion respects `prefers-reduced-motion` (`motion-safe:` or the CSS guards).
- **Donations only from Indian citizens living in India** — no NRI or foreign payments
  (owner's rule, Nov 2026). Say so wherever someone is about to donate (hero give box,
  Give section, camp page, footer, FAQ, /terms).
- Copy: plain, specific, sentence case, Indian English ("programme", "neighbourhood").
  **Never invent numbers, costs or claims.** If a fact isn't in the CMS/seed,
  ask the user.
- Fixed elements inside the header must escape it (the header's `backdrop-filter` traps
  `position: fixed` children): `MobileNav` is a modal `<dialog>`, which sits in the top layer.

## Content to confirm with the trust (before launch)

- Donation amounts: **set by the owner, 2 Dec 2026** (₹100 A4 notebook, ₹250 meal → Society,
  ₹500 check-up for an elder, any amount), with the homepage's new register and donation-section
  text, the three numbers (150+ events, 700+ volunteers trained, 5,000+ lives impacted) and the quote
  "बूँद-बूँद से घड़ा भरता है।" — migration `20261202_133347_homepage_register_and_give` also updates
  copied databases. The /events page keeps its own heading ("Written down, camp by camp").
- PIN code 400078 for the Bhandup West office.
- Supporter list (Accenture, Microsoft are carried over from the old site).
- Live ticker: "300+ units of blood collected" came from the owner's message
  ("something like this") — confirm the real figure. 1,500+ pouches is confirmed.
- Testimonial wording was lightly edited for grammar — get each supporter's OK.
- **Vishal Mehta (Nirman Associates) and Dakshesh Rairakhwada (DN Interio)**: added 30 Nov 2026
  in place of Rammani Gupta (removed, owner's call). Their quotes were **drafted for the owner,
  not written by them**; the owner confirmed on 3 Dec 2026 that both approved the wording. Supporter since: Vishal
  2019, Dakshesh 2021 (from the owner). Both photos are from the owner (Vishal's added 1 Dec
  2026), cropped square around the face for the round avatar.
- Testimonial photos: added Nov 2026 from the owner's files. Confirm each supporter is happy to
  have their photo shown. New ones: admin → Testimonials → Photo; without one, the card shows initials.
- 80G no. ABGTS0900EF20241 (13 Sep 2024), reg. no. E-0038125 (GBR) and PAN
  ABGTS0900E were taken from the donation-receipt template.
- Privacy policy: the old text gives +91 97022 46277 for privacy requests and the main
  number for grievances — confirm both. It now also lists what the volunteer and CSR
  forms collect; /privacy-policy and /terms say "Last updated: November 2026" because of
  that and the NRI rule — get the trust's OK on the wording.
- Homepage banners (2 Dec 2026): the stationery picture reads "Stationary Kits" (the typed-out words
  / alt text say "stationery"); a corrected picture would fix it. The meal banner links to Society
  (owner, 2 Dec 2026), the stationery and floor-mat banners to Education.
- "Spirituality" → **Mental Health** (owner, 2 Dec 2026: the trust doesn't use that word). Done on
  this site (cause title, cards, website text — migration `20261202_122437_causes_mental_health`
  also updates copied databases). Still says it: the cause's slug/URL `/causes/spirituality` (kept —
  the donation app and API know the cause by it), the donation app's label (`reference.ts` CAUSES),
  /terms "…social welfare and spiritual causes" (the trust's registered objects — the trust to
  decide), the Hayosha Insurance testimonial (the supporter's own words), and old camp write-ups.
- /about has no founders or trustees (none on the old site) — add them if the trust wants.
- /csr does not claim CSR-1 or 12A registration — add them to the page if the trust has them.
