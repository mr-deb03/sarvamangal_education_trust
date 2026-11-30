"use client";

import Image from "next/image";
import Link from "next/link";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type MouseEvent,
  type TouchEvent,
} from "react";

import { WallTile, type WallPhoto } from "@/components/sections/PhotoWall";
import type { ImageRef } from "@/lib/cms/types";
import { formatDate } from "@/lib/format";
import { ROUTES } from "@/lib/site";
import { cn, focalStyle } from "@/lib/utils";

/**
 * The wall's rows (tablet and up): which way each glides and how long one loop
 * takes. Out of step, so the wall never moves as one block.
 */
const ROWS = [
  { direction: "left", seconds: 70 },
  { direction: "right", seconds: 86 },
  { direction: "left", seconds: 78 },
  { direction: "right", seconds: 92 },
] as const;

/** Where the large photo sits in the second row: clear of the headline card on desktop. */
const FEATURE_AT = 3;
const TILE_SIZES = "(min-width: 1024px) 280px, (min-width: 640px) 190px, 130px";

/** Phones (below Tailwind's `sm`) get the one-photo carousel instead of the wall (owner's call, Nov 2026). */
const WIDE = "(min-width: 640px)";
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
/** How long each photo stays on the phone carousel, and how many it cycles through. */
const SLIDE_MS = 5000;
const MAX_SLIDES = 8;
/** A horizontal finger movement at least this long (px) counts as a swipe. */
const SWIPE_PX = 40;

const noSubscription = () => () => {};
const inBrowser = () => true;
const onServer = () => false;

/** A media query as React state; false on the server and during hydration. */
function useMedia(query: string) {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const list = window.matchMedia(query);
      list.addEventListener("change", onChange);
      return () => list.removeEventListener("change", onChange);
    },
    [query],
  );
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, onServer);
}

type Tile = { kind: "camp"; photo: WallPhoto } | { kind: "feature"; image: ImageRef };

/** Deal the camps across the rows like cards, so each row shows different ones. */
function dealRows(photos: WallPhoto[], feature?: ImageRef): Tile[][] {
  const rows: Tile[][] = ROWS.map(() => []);
  photos.forEach((photo, i) => rows[i % rows.length]?.push({ kind: "camp", photo }));
  // Every row gets the same number of camps (repeating a short row's own), so
  // all rows are about as long and glide at the same calm pace.
  const length = Math.max(9, ...rows.map((row) => row.length));
  for (const row of rows) {
    const base = [...row];
    for (let i = 0; base.length > 0 && row.length < length; i++) row.push(base[i % base.length]!);
  }
  const second = rows[1];
  // The large tile is the CMS hero photo; without one, the wall is camp photos only.
  if (feature) second?.splice(Math.min(FEATURE_AT, second.length), 0, { kind: "feature", image: feature });
  return rows;
}

/**
 * The hero's photos, behind the headline card.
 *
 * - Tablet and up: rows of camp photos gliding sideways — alternate rows left and
 *   right, each at its own slow pace. A row pauses under the mouse.
 * - Phones: one photo at a time (the trust's hero photo, then the latest camps),
 *   fading to the next every few seconds; swipe to change it, tap to open the camp.
 *
 * The server sends only the frames (ink), and the photos arrive once the page is
 * interactive — so on a phone the headline, fonts and Donate button come first.
 * Which of the two gets photos is decided in the browser (by screen width), so a
 * phone never downloads the wall's photos, nor a tablet the carousel's. Both are
 * decorative (aria-hidden, alt="", out of the tab order): the register lists the
 * same camps as real links. Nothing moves for visitors who turn off motion.
 */
export function HeroWall({ photos, feature }: { photos: WallPhoto[]; feature?: ImageRef }) {
  const ready = useSyncExternalStore(noSubscription, inBrowser, onServer);
  const wide = useMedia(WIDE);
  const showWall = ready && wide;
  const rows = dealRows(photos, feature);

  return (
    <>
      <HeroCarousel photos={photos} feature={feature} withImages={ready && !wide} />

      <div
        aria-hidden
        className="hidden h-[27rem] flex-col gap-[3px] overflow-hidden sm:flex lg:absolute lg:inset-0 lg:h-auto"
      >
        {rows.map((row, r) => {
          const config = ROWS[r]!;
          return (
            <div
              key={r}
              className="hero-row min-h-0 flex-1 overflow-hidden"
              data-direction={config.direction}
              data-ready={showWall || undefined}
              style={{ "--row-duration": `${config.seconds}s` } as CSSProperties}
            >
              <div className="hero-track flex h-full w-max">
                {/* A second copy of each row is added with the photos, so the loop is seamless. */}
                {(showWall ? [0, 1] : [0]).map((copy) => (
                  <div key={copy} className="flex h-full shrink-0 gap-[3px] pr-[3px]">
                    {row.map((tile, t) =>
                      tile.kind === "feature" ? (
                        <FeatureTile key={`f-${copy}`} image={tile.image} first={copy === 0} withImage={showWall} />
                      ) : (
                        <WallTile
                          key={`${copy}-${t}`}
                          photo={tile.photo}
                          sizes={TILE_SIZES}
                          wave={copy === 0 ? r * 9 + t : undefined}
                          withImage={showWall}
                          className="aspect-[4/3] h-full shrink-0"
                        />
                      ),
                    )}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}

/** The trust's chosen hero photo (Site settings), twice as wide as a camp tile. */
function FeatureTile({ image, first, withImage }: { image: ImageRef; first: boolean; withImage: boolean }) {
  return (
    <div className={cn("relative aspect-[8/3] h-full shrink-0 overflow-hidden bg-ink-soft", first && "wall-tile")}>
      {withImage ? (
        <Image
          src={image.src}
          alt=""
          fill
          loading={first ? "eager" : "lazy"}
          quality={75}
          sizes="(min-width: 1024px) 560px, (min-width: 640px) 380px, 260px"
          className="object-cover"
          style={focalStyle(image)}
        />
      ) : null}
    </div>
  );
}

type Slide = { key: string; image: ImageRef; photo?: WallPhoto };

/**
 * Phones: one photo at a time, cross-fading every SLIDE_MS. Only the photos shown so far
 * and the next one are downloaded; it waits while the hero is scrolled out of view, and
 * doesn't advance by itself under reduced motion (a swipe still changes the photo).
 */
function HeroCarousel({
  photos,
  feature,
  withImages,
}: {
  photos: WallPhoto[];
  feature?: ImageRef;
  withImages: boolean;
}) {
  const slides: Slide[] = [
    ...(feature ? [{ key: "feature", image: feature }] : []),
    ...photos.map((photo) => ({ key: photo.slug, image: photo.image, photo })),
  ].slice(0, MAX_SLIDES);
  const count = slides.length;

  const [index, setIndex] = useState(0);
  const [reached, setReached] = useState(0);
  const [loaded, setLoaded] = useState<Record<number, true>>({});
  const [inView, setInView] = useState(true);
  const reducedMotion = useMedia(REDUCED_MOTION);
  const frame = useRef<HTMLDivElement>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);

  const go = useCallback(
    (to: number) => {
      const next = ((to % count) + count) % count;
      setIndex(next);
      setReached((r) => Math.max(r, next));
    },
    [count],
  );

  // Don't advance (or download the next photo) while the hero is off screen.
  useEffect(() => {
    const el = frame.current;
    if (!el || !withImages) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry?.isIntersecting ?? true));
    observer.observe(el);
    return () => observer.disconnect();
  }, [withImages]);

  // The clock starts only once this photo and the next have loaded: each one gets its full
  // SLIDE_MS on screen, and a slow connection never fades into an empty frame.
  const nextLoaded = Boolean(loaded[index] && loaded[(index + 1) % count]);
  useEffect(() => {
    if (!withImages || reducedMotion || !inView || count < 2 || !nextLoaded) return;
    const timer = window.setTimeout(() => go(index + 1), SLIDE_MS);
    return () => window.clearTimeout(timer);
  }, [withImages, reducedMotion, inView, count, index, nextLoaded, go]);

  function onTouchStart(e: TouchEvent) {
    const t = e.touches[0];
    touchStart.current = t ? { x: t.clientX, y: t.clientY } : null;
    swiped.current = false;
  }

  function onTouchEnd(e: TouchEvent) {
    const start = touchStart.current;
    const t = e.changedTouches[0];
    touchStart.current = null;
    if (!start || !t || count < 2) return;
    const dx = t.clientX - start.x;
    if (Math.abs(dx) >= SWIPE_PX && Math.abs(dx) > Math.abs(t.clientY - start.y)) {
      swiped.current = true;
      go(index + (dx < 0 ? 1 : -1));
    }
  }

  // A swipe that ends on a photo mustn't also open its camp.
  function onClick(e: MouseEvent) {
    if (swiped.current) e.preventDefault();
    swiped.current = false;
  }

  const current = slides[index];

  return (
    <div
      ref={frame}
      aria-hidden
      className="relative h-[18rem] touch-pan-y overflow-hidden bg-ink-soft sm:hidden"
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      {slides.map((slide, i) => {
        const shown = i === index;
        const photo =
          withImages && i <= reached + 1 ? (
            <Image
              src={slide.image.src}
              alt=""
              fill
              sizes="100vw"
              quality={70}
              loading={i === 0 ? "eager" : "lazy"}
              fetchPriority="low"
              onLoad={() => setLoaded((l) => (l[i] ? l : { ...l, [i]: true }))}
              className={cn(
                "object-cover transition-opacity duration-700 motion-reduce:transition-none",
                loaded[i] ? "opacity-100" : "opacity-0",
              )}
              style={focalStyle(slide.image)}
            />
          ) : null;
        const layer = cn(
          "absolute inset-0 transition-opacity duration-700 ease-out motion-reduce:transition-none",
          shown ? "opacity-100" : "pointer-events-none opacity-0",
        );
        return slide.photo ? (
          <Link
            key={slide.key}
            href={ROUTES.event(slide.photo.slug)}
            prefetch={false}
            tabIndex={-1}
            onClick={onClick}
            className={layer}
          >
            {photo}
          </Link>
        ) : (
          <div key={slide.key} className={layer}>
            {photo}
          </div>
        );
      })}

      {/* Which camp it is, and where we are — just above the headline card, which overlaps the
          bottom of the photo by 3.5rem. */}
      {withImages && count > 1 ? (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 bg-linear-to-t from-ink/85 via-ink/40 to-transparent px-4 pt-12 pb-[4.5rem]">
          <p className="min-w-0 text-shadow-md text-shadow-ink/70">
            {current?.photo ? (
              <>
                <span className="block text-[0.68rem] font-semibold tracking-[0.12em] text-marigold uppercase">
                  {formatDate(current.photo.startDate, { month: "short", year: "numeric" })}
                </span>
                <span className="mt-0.5 line-clamp-1 font-display text-[0.95rem] leading-snug text-white">
                  {current.photo.title}
                </span>
              </>
            ) : null}
          </p>
          <span className="flex shrink-0 items-center gap-1.5">
            {slides.map((slide, i) => (
              <span
                key={slide.key}
                className={cn(
                  "h-1.5 rounded-full transition-all duration-300",
                  i === index ? "w-5 bg-marigold" : "w-1.5 bg-white/60",
                )}
              />
            ))}
          </span>
        </div>
      ) : null}
    </div>
  );
}
