import Image from "next/image";
import type { CSSProperties } from "react";

import { buttonClasses } from "@/components/ui/ButtonLink";
import { Carousel } from "@/components/ui/Carousel";
import type { Banner, SiteCopy, SiteSettings } from "@/lib/cms/types";
import { cn, donateHref } from "@/lib/utils";

/** How long each banner stays: a headline, a line and a button take a little longer to read than a quote. */
const BANNER_MS = 6000;
/** The shape of the owner's banners (2400 × 770), for a picture whose size the CMS doesn't know. */
const DEFAULT_SIZE = { width: 2400, height: 770 };

/**
 * The homepage's opening section (owner's call, 2 Dec 2026 — it replaced the photo wall and the
 * giving card): the trust's banners (admin → Homepage → Banners), turning one after another.
 *
 * Each banner is the owner's finished design — photo, words and Donate Now button in one picture —
 * shown whole, in its own shape, edge to edge across the screen; the whole picture is the link to the
 * donation page, with the banner's cause chosen. (A version rebuilt as live text was tried first;
 * the owner chose the original pictures.) The banner's words, typed out in the CMS, are the
 * picture's alt text, so screen readers and search engines get them too.
 *
 * The page's <h1> is Site settings → Homepage hero → Headline, read by search engines and screen
 * readers but not shown.
 */
export function HeroBanners({
  banners,
  settings,
  copy,
}: {
  banners: Banner[];
  settings: SiteSettings;
  copy: SiteCopy;
}) {
  const { accessibility, common } = copy.labels;
  // The banner is its picture: one without a picture has nothing to show.
  const shown = banners.filter((banner) => banner.image);

  return (
    // Edge to edge, straight under the header and down to the next section (owner, 2 Dec 2026:
    // "fill the image completely from one end to the other", "fill the image till down"): no space
    // around it, the controls on the picture, lined up with the page's width.
    <section aria-labelledby="hero-title" data-donate-zone>
      <h1 id="hero-title" className="sr-only">
        {settings.hero.headlineLines.join(" ")}
      </h1>

      {shown.length > 0 ? (
        <Carousel
          count={shown.length}
          previousLabel={accessibility.previousBanner}
          nextLabel={accessibility.nextBanner}
          intervalMs={BANNER_MS}
          controlsOver
          // Phones: at the foot of the photo (4:3 of the screen's width, so 75vw tall); from 640px,
          // at the foot of the banner.
          controlsOverPosition="top-[calc(75vw-2.25rem)] sm:top-auto sm:bottom-4"
          controlsClassName="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"
        >
          {shown.map((banner, i) => (
            // A size container: the banner's height is worked out from the slide's width (cqw).
            // A flex row, so on phones every card stretches to the tallest one's height.
            <li key={banner.id} className="@container flex w-full shrink-0 snap-start snap-always">
              <BannerSlide
                banner={banner}
                first={i === 0}
                href={donateHref(settings.donateUrl, { cause: banner.causeSlug })}
                donateNow={common.donateNow}
              />
            </li>
          ))}
        </Carousel>
      ) : null}
    </section>
  );
}

/** "on their next meal." + "Help us…" → one sentence after another, without a doubled full stop. */
function sentence(text: string) {
  return /[.!?…”"]$/.test(text) ? text : `${text}.`;
}

function BannerSlide({
  banner,
  first,
  href,
  donateNow,
}: {
  banner: Banner;
  /** The first banner is the page's largest image on load: fetch it straight away. */
  first: boolean;
  href: string;
  donateNow: string;
}) {
  const image = banner.image;
  if (!image) return null;
  const headline = [banner.title, banner.titleAccent].filter(Boolean).join(" ");
  const words = banner.text ? `${sentence(headline)} ${banner.text}` : headline;
  const { width, height } = image.width && image.height ? { width: image.width, height: image.height } : DEFAULT_SIZE;
  // The picture's own height at the slide's full width.
  const natural = { "--banner-natural": `calc(100cqw * ${height} / ${width})` } as CSSProperties;

  // No "Indian citizens only" line under the banner (owner, 2 Dec 2026, asked for it off) — the
  // donation section, the footer, the FAQ, /terms and the donation page itself still say it.
  return (
    // Full width, square corners; the focus ring sits inside the picture (outside it would be off
    // screen at the edges). The whole card is the one link.
    //
    // From 640px: the picture itself. Taller than its own shape (owner, 2 Dec 2026: "make the image
    // large"): 37% of the screen's width, never taller than the screen under the header; the extra
    // height is taken from the picture's left edge (the photo side; object-right), so its words and
    // button always show whole. (A height, not aspect-ratio + min-height: that pair widens the box
    // past the screen instead.) A full-screen version (3 Dec 2026) was rolled back the same day.
    //
    // Phones (owner: "in mobile view the banner is too small, try a different design"): the picture
    // shrunk to a phone's width was ~125px tall with tiny words. Instead: its photo side, large (the
    // same picture in a 4:3 frame, anchored left — the photo fills the left ~45% of the owner's
    // banners), over a cream panel with the slanted crimson rule of the designs, the banner's words
    // as real text from the CMS and a full-width Donate now — readable, and on the first screen.
    <a
      href={href}
      className="relative flex w-full flex-col bg-cream focus-visible:outline-3 focus-visible:-outline-offset-4 focus-visible:outline-crimson sm:block sm:h-[max(var(--banner-natural),var(--banner-min))] sm:[--banner-min:min(37vw,calc(100svh-5rem))]"
      style={natural}
    >
      <span className="relative block aspect-[4/3] sm:absolute sm:inset-0 sm:aspect-auto">
        <Image
          src={image.src}
          alt={words}
          fill
          preload={first}
          quality={80}
          // Drawn wider than the screen, one side cut off: phones show the left 4/3 ÷ 3.12 ≈ 43% of
          // the picture at full width (≈ 234vw wide — asked as 170vw, a 1920px file on most phones);
          // from 640px, 37vw × 3.12 ≈ 115vw.
          sizes="(min-width: 640px) 115vw, 170vw"
          className="object-cover object-left sm:object-right"
        />
      </span>

      {/* Phones only. The same words as the picture's alt text, so screen readers skip this copy. */}
      <span aria-hidden className="banner-mobile-edge flex flex-1 flex-col sm:hidden">
        <span className="banner-mobile-panel flex flex-1 flex-col px-5 pt-8 pb-6">
          <span className="block font-display text-[1.65rem] leading-[1.12] font-semibold tracking-[-0.01em] text-balance text-ink">
            {banner.title}
            {banner.titleAccent ? (
              <>
                {" "}
                <span className="block text-crimson">{banner.titleAccent}</span>
              </>
            ) : null}
          </span>
          {banner.text ? (
            <span className="mt-2.5 block text-[1.05rem] leading-snug text-pretty text-ink">{banner.text}</span>
          ) : null}
          {/* At the panel's foot, so it sits in the same place on every banner as they turn. */}
          <span className="mt-auto block pt-5">
            <span className={cn(buttonClasses("primary", "md"), "w-full")}>{donateNow}</span>
          </span>
        </span>
      </span>

      {/* The picture's own button (or the one above) says it; this tells screen readers where the link goes. */}
      <span className="sr-only">{donateNow}</span>
    </a>
  );
}
