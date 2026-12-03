# Sarvamangal — design system (MASTER)

Global source of truth. A page-specific file in `pages/<page>.md` overrides this
for that page only.

## Brief

- **Subject:** a Mumbai volunteer trust running free camps — health check-ups, blood
  drives, notebooks for schoolchildren, coding classes, career guidance, yoga.
- **Audience:** Mumbai/Maharashtra individual donors (mostly on phones), CSR managers,
  student and young-professional volunteers.
- **Page job:** make a visitor feel the human reality of a free camp, then give.

## Where ui-ux-pro-max was overridden, and why

`search.py "nonprofit charity NGO education trust donation emotional storytelling India" --design-system`
returned a Storytelling-Driven style (kept), teal/amber colours and **Baloo 2 +
Comic Neue** (rejected: built for children's apps; wrong for a trust that runs
blood drives and orthopedic camps). Palette and type below were chosen from the
trust's own world instead: its crimson logo, the school notebooks it hands out,
and Indian-made typefaces that also set Devanagari.

## The homepage opens with banners (owner's call, 2 Dec 2026)

The owner sent three banner designs and asked for them in place of the hero, rotating, with
Donate now going to the donation page. `components/home/HeroBanners.tsx`, content in
admin → Homepage → Banners (banner picture, its words typed out, cause, order).

- **The owner's pictures** ("add the original ones", 2 Dec 2026). Each banner is the finished design
  (2400×770 since the second set) — photo left, cream panel right behind a slanted crimson rule,
  headline, line and a crimson Donate Now pill all in the picture — **edge to edge across the
  screen, straight under the header and down to the next section, square corners** (owner: "don't
  keep white spaces around", "fill the image till down"), with a **cream** placeholder
  (`--color-cream`, the designs' panel colour) while it loads. The whole picture is one link to the
  donation app with the banner's cause.
- **From 640px, taller than the picture** ("make the image large"): 37% of the screen width (568px
  at 1536), never taller than the screen under the header. The extra height is cut from the
  picture's **left** edge (`object-right`), the photo side — the words and button always show whole,
  so new banners should keep the main person in the middle or right of the photo, not its far left.
  (Filling the whole screen height was tried on 3 Dec 2026 and rolled back the same day, owner's
  call: at the full window height ~25% of the 3.12:1 pictures' left side was cut.)
- **Phones: a different design** (owner, 2 Dec 2026: "in mobile view the banner is too small").
  The whole picture at a phone's width was ~125–165px tall with words too small to read. Instead
  each banner is a card: the picture's **photo side** in a 4:3 frame (the same file, anchored left
  — it shows the left ~43%, which is all photo in the owner's designs), then a **cream panel** whose
  top edge slants across the photo's foot with the designs' crimson rule (`.banner-mobile-edge` /
  `-panel` in globals.css), the banner's words as **real text** from the CMS (headline in Fraunces
  600, ink then crimson on its own line; the line under it in Inter) and a full-width crimson
  **Donate now** at the panel's foot — the same place on every banner; cards stretch to the tallest.
  ~520px tall at 390: the whole card is on the first screen. The text copy is `aria-hidden` (the
  picture's alt already says it).
- **Controls on the picture**: dots and arrows in a white pill at its bottom left (inside the page
  width), over the photo, clear of the words; phones get the dots only (they swipe), at the photo's
  foot. No "Indian citizens only" line under it (owner, 2 Dec 2026).
- Tried first and dropped the same day: the designs rebuilt as live text (slanted CSS panel, text
  sized in `cqw`). It kept the words sharp and readable on phones, but the owner found it "odd" and
  asked for the originals. The cost of the pictures: on a phone the banner is ~115px tall and its
  words small; Google reads them only from the alt text (the typed-out words in the CMS).
- Rotation: the shared `components/ui/Carousel.tsx` (the testimonials use it too) — one banner
  every 6 s, always forward, swipe/arrows/dots, holds on hover, keyboard focus, a swipe, off screen;
  nothing turns by itself under reduced motion. The first banner's picture is preloaded (it's the
  LCP); the others are fetched as soon as it has arrived (or the page has loaded).
- The page's `<h1>` is Site settings → Homepage hero → Headline, visually hidden (screen readers
  and search engines).
- The photo wall and hero card below are **no longer on the homepage** (files kept for if they come
  back). The wall's tiles still close the page (FinalCta), and the causes reuse its grid.

## Signature: the photo wall (Nov 2026 redesign)

Chosen by the owner after a study of ten fundraising sites (charity: water, Watsi,
GiveDirectly, Kiva, Room to Read, CRY, Goonj, Milaap, Akshaya Patra, Rang De). Taken
from them: honest photography over illustration (charity: water, Room to Read's
mosaic of faces), giving inside the hero (GiveDirectly). Not taken: carousels,
handwriting accents (CRY), generic icon grids — **except on phones**, where the owner asked for
the hero to show one photo at a time like a carousel (30 Nov 2026; see "Phones" below).

- **The wall** (`components/home/HeroWall.tsx` in the hero; `PhotoWall.tsx` tiles in the closing strip) — the cover photo of every past
  camp in the CMS, as tiles in a full-bleed grid with thin ink seams: 4×3 on phones,
  6×4 on tablets, 9×4 on desktop, plus one 2×2 tile (the hero image from Site
  settings). It grows as editors add camps; it only repeats photos if there are
  fewer camps than tiles. Hovering a tile shows the camp and month; clicking opens it.
  **It glides:** the hero wall is rows of camp photos (4 rows; 3 on phones) moving
  sideways, alternate rows left and right, 70–92s a loop (~30px/s on desktop), the
  trust's hero photo double-width in row 2. The server sends one copy of each row (a
  complete still wall); the browser adds the second copy for a seamless loop, then the
  row moves. A row pauses under the mouse; nothing moves under reduced motion.
  **Phones (below `sm`, owner's call 30 Nov 2026): a one-photo carousel instead of the wall**
  (`HeroCarousel` in `HeroWall.tsx`): the trust's hero photo, then the latest camps — 8 at most
  — full width, cross-fading (0.7 s) every 5 s; swipe to change, tap opens the camp. Month +
  camp title and position dots sit just above the hero card (which overlaps the photo's foot by
  3.5rem); the hero photo has no caption. The clock starts only once the current and next
  photos have loaded; only those are downloaded; it waits while off screen; no auto-advance
  under reduced motion (swipe still works). Same height as the wall's phone frame (18rem), so
  Donate stays on the first screen. Which of carousel/wall gets photos is decided in the
  browser by width — a phone never downloads the wall's tiles.
  Tiles are decorative to screen readers and out of the tab order — the register
  lists the same camps as real links.
- **The hero card** sits on the wall (left on desktop, overlapping the wall's foot on
  phones): eyebrow, h1 with the crimson underline, intro, amount chips (donation
  tiers; a general gift, so no per-cause outcome line — owner's call), Donate, trust row. A caption bar
  under the wall says what the photos are: "Photos from our own camps — N on the
  register since YEAR."
- **Causes** reuse the wall's grid: four edge-to-edge photos with the same seams. The tagline
  above each title is **white, not marigold** (marigold vanished over warm, bright photos), and the
  text block carries a soft ink text shadow (`text-shadow-md text-shadow-ink/70`). The photo keeps a
  light shade (ink 60% at mid-height on tablet+, clear at the top): an ~80% shade was tried and
  tinted the whole tile blue — the owner rejected it (Nov 2026).
- **The closing strip** (FinalCta) brings the wall back as one row of the latest
  camps, ending in an empty dashed tile: the next camp ("Date being fixed", or the
  announced camp).

### The live band — removed (owner's call, 1 Dec 2026)

The hero now sits straight under the header. Kept below for if it comes back
(`components/home/LiveBar.tsx`; the admin global is hidden, not deleted).

A 48px ink band under the header, above the wall: a crimson "● Live · updated 13 Nov"
tag, then a slow ticker (≈75px/s) of running totals in marigold Fraunces figures with
a small icon ("1,500+ pouches given to students", "300+ units of blood collected"),
then the latest camp and the camp count, which keep themselves current (no next-camp item).
TV-news vernacular, familiar to every visitor. Pauses on hover; no pause button
(owner's call); under reduced motion it stands still and scrolls sideways. Screen
readers get one plain list, not the moving copies.

### Testimonial carousel (owner's call, 1 Dec 2026 — replaced the drifting wall)

Supporter quotes as a horizontal slider (`components/ui/Carousel.tsx`, shared with the homepage
banners since 2 Dec 2026): one card on phones (the next
one peeking in), two on tablets, three on desktop, all the same height. Below the cards: position
dots (crimson pill for the current one) and round prev/next arrows (44px, ink on white, ink fill on
hover) — on phones the arrows sit left, clear of the WhatsApp button. Swipe works without script
(CSS scroll-snap). **It keeps rotating** (owner: "keep the testimonials moving rotating"): one card
every 5 s, always forward — after the last it carries on seamlessly into the first (copies of the
first three cards, added in the browser only, aria-hidden + inert). It waits only while the mouse is
over it, during keyboard focus (not after clicking an arrow), for 5 s after a swipe, while off
screen, and never turns by itself under reduced motion. Each card: the person's photo
(Testimonials → Photo in /admin) or their initials in crimson, ink or marigold, then the quote and
"Supporter since". Each quote is in the page once, as a plain list.

### Floating WhatsApp

A 56px WhatsApp-green circle (`.whatsapp-green`, plain CSS — the only place that green
is used) with WhatsApp's own mark, bottom right; on phones it rests in the corner and
lifts above the sticky Donate bar only while that bar shows. It pings softly
three times on load (motion-safe). After 6s a small white bubble — "Namaste! Questions
about donating, volunteering or the next camp?" — offers "Start a chat"; closing it
keeps it closed for the visit. It also steps aside by itself when the visitor
scrolls on or after 8s, so it never sits over the page on a phone.

### Coming up: the free-entry ticket

Upcoming camps (`UpcomingCamps.tsx`) sit right after the hero, on paper-2, only while
something is scheduled. Each is a ticket because the camps are free to attend — the
donor is who pays for the ticket:

- **Stub** (crimson, behind a dashed perforation with two paper-coloured notches):
  weekday, the day in large Fraunces figures (smaller for a range, "19–20"), month
  and year, a marigold countdown chip ("In 9 days", "Tomorrow", "Today" with a pulse),
  "Entry free", Add to calendar. Phones: the stub is the ticket's header; desktop: it's
  the right-hand column.
- **Body**: cause, title, time, place + Directions, summary, the "At the camp" list,
  then one action per audience — Help fund this camp (donor), Volunteer at this camp
  (WhatsApp to the trust), and "Know someone who should come? Send them the details
  on WhatsApp" (neighbours, family groups).
- Later camps get a smaller ticket (date stub on the left; calendar, directions, share).
- The hero caption bar says "Next camp: Sun, 22 Nov · Bhandup West ↓" with a pulse.
- Shared and saved links point to `/#coming-up` until event pages ship (Phase 2).

Everything else stays quiet. The camp register is now a plain dated list (no ruled
lines). The notebook survives in two places only: the Hindi notebook line in the
Give section, and the ruled 404 page.

No handwriting or script fonts — the owner rejected them (Nov 2026).

## Colour (tokens in `src/app/globals.css`)

| Token | Hex | Use |
|---|---|---|
| ink | `#17193B` | headings, dark bands, footer (fountain-pen blue-black) |
| ink-soft | `#2B2E4A` | body text (13.2:1 on white) |
| ink-muted | `#5E6283` | secondary text (5.9:1) |
| ink-200 | `#B9BCDB` | text on ink (9.1:1) |
| crimson | `#C8103A` | Donate buttons, margin line — the logo's red (white text 5.9:1) |
| crimson-deep | `#8E0B36` | hover, gradient end (logo bottom) |
| marigold | `#F6B21B` | accents on ink, focus ring on dark (ink text 9.1:1) |
| marigold-soft | `#FDE7B0` | text selection, the “next camp” row |
| paper / paper-2 | `#FFFFFF` / `#F3F6FB` | surfaces (cool notebook white, not cream) |
| cream | `#FDF6E0` | the homepage banners' placeholder while the picture loads (the designs' panel colour, Dec 2026) |
| ruling | `#BBD3EE` | notebook lines, never text |

Section rhythm on the homepage: white (the banners) → paper-2 (coming up, only
when a camp is scheduled) → **ink** (cause photos)
→ white (register) → paper-2 (appeal) → **ink** (give) → white → paper-2 → white
→ **crimson** (photo strip + final ask) → ink footer.

## Type

| Role | Face | Notes |
|---|---|---|
| Display | **Fraunces** (owner's choice, Nov 2026; replaced Playfair Display) | Headings and titles, 600, optical sizing on |
| Body | **Inter** (owner's choice, Nov 2026; replaced Mukta) | Everything else |
| Labels | Inter 600, uppercase, 0.14em tracking | `eyebrow` utility, above section titles |
| Hindi | Mukta 400/600, Devanagari only, not preloaded | Last in both stacks: draws Hindi text and ₹, nothing else |

Scale: hero 2.4rem → 3.7rem; section H2 2.15rem → 3rem; body 17–20px, line-height 1.6.

## Layout

- Container `max-w-7xl`, gutters 16/24/32px. Sections `py-20 lg:py-28`.
- 12-column grid on desktop; text never wider than ~65ch.
- **Phones first** (most visitors; audited at 360px, Nov 2026 — 19 screens → 15):
  - The banners (Dec 2026): a card per banner — the photo large, the words as real text on cream,
    Donate now full width — on the first screen (see "The homepage opens with banners").
    (Before: one photo at a time with the hero card overlapping its foot.)
  - Causes: 2×2 photo tiles, title + the card's link text only (the Sanskrit line and summary from 640px).
  - Register: stats as compact rows; four latest camps.
  - Give: heading → 2×2 amount grid (the chosen amount's outcome below) → Donate →
    the notebook line.
  - Testimonials: the carousel, one card at a time with the next peeking in.
  - Footer: Explore and Causes side by side; every link ≥ 44px tall.
  - Sections `py-14` on phones, `py-20` from sm, `py-28` from lg.
  - Body text 16px on phones (Inter runs large), 17px from sm; section intros 2rem / 16px.
  - Hero card: no eyebrow label on phones (the header logo already names the trust).
  - Hero card order on phones: headline → amounts + Donate → trust row → intro, so Donate
    is on the first screen (checked at 360, 375 and 412px wide).
  - Sticky Donate bar: hidden while any `data-donate-zone` (the banners, Give, closing ask)
    is on screen, so two Donate buttons never stack — and while a form field has focus
    (the keyboard already takes half the screen).
- Radius: cards 16–28px, buttons full pill.
- **Inner pages** (Nov 2026): `PageHeader` (ink band; `tone="light"` paper band for
  policies; optional `image` — a 3:2 photo with caption beside the title on desktop,
  under the intro on phones; /about uses the free health check-up camp, Bhandup West, Jun 2025) →
  content → a closing section. One signature each: /about the large
  Devanagari सर्वमंगल; /csr the ink "Ways to partner" grid; /contact the ink visiting
  card; /volunteer the form beside "What volunteers do"; policies a numbered contents
  list (sticky column on desktop, fold-out on phones, `LegalDocument`).
- **Camp page** (`/events/[slug]`): banner of the camp's own cover photo (ink gradients
  top and foot) with cause, title, date · place · people served and "See all N photos";
  then the write-up (first paragraph as a Fraunces lead) beside a sticky aside — the
  Camp details card (when, where + directions, cause, people served, run with, share)
  over the ink Donate box. Signature: the gallery — uncropped photos in a masonry
  contact sheet (2 columns on phones, 3 from sm; first 8, then "Show all"), opening a
  full-screen ink viewer (arrows, swipe, Esc; the page behind doesn't scroll).
- **Forms** (`EnquiryForms.tsx`): white card, labels above fields; required fields get
  a crimson *, optional ones say "(optional)"; errors under the field in crimson, with
  focus moved to the first one; radio choices as 44px pills. Always offer WhatsApp beside
  the submit button.

## Motion

- Wall tiles wave in from the top left on load (700ms each, 28ms apart); the hero
  card lifts 28px into place (transform only — the h1 is never hidden); the accent
  underline fades up into place after.
- Sections fade up once on scroll (`data-reveal`, 650ms).
- Hover: 1px lift, photo zoom 1.03–1.04, arrow nudge.
- All of it off under `prefers-reduced-motion`; content is visible without JS.

## Copy voice

Plain, specific, warm, never pitying. Name real places (Bhandup, Mulund, Pabal)
and real numbers from the CMS. No invented statistics or costs. Sentence case.

## Anti-patterns

- Stock photos — use the trust's own camp photos.
- Pity imagery or guilt copy.
- Emoji as icons (Lucide + the inline social marks only).
- More than one signature element per page.
- Showing numbers or costs that the trust's records can't back.
- Hidden financial/registration details — 80G, PAN and registration are always in the footer.
