"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  Children,
  cloneElement,
  isValidElement,
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type FocusEvent,
  type ReactElement,
  type ReactNode,
} from "react";

import { cn } from "@/lib/utils";

/** After a swipe on a phone, wait this long before turning by itself again. */
const TOUCH_HOLD_MS = 5000;
/** After a scroll stops for this long, a stop on the copies is swapped for the real slides. */
const SETTLE_MS = 140;
/** At most three slides show at once (testimonials on desktop), so three copies make the loop seamless. */
const COPIES = 3;
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

function subscribeReduced(onChange: () => void) {
  const list = window.matchMedia(REDUCED_MOTION);
  list.addEventListener("change", onChange);
  return () => list.removeEventListener("change", onChange);
}
const reducedNow = () => window.matchMedia(REDUCED_MOTION).matches;
const noSubscription = () => () => {};
const inBrowser = () => true;
const onServer = () => false;

/**
 * A row of slides that keeps turning, one every `intervalMs`, always forward: after the last
 * slide it carries on seamlessly into the first. Used by the homepage banners (one slide at a
 * time) and the testimonials (one on phones, two on tablets, three on desktop).
 *
 * The loop needs copies of the first slides after the last one — added in the browser only,
 * hidden from screen readers and out of the tab order — so the page itself has each slide once,
 * as a plain list (and swiping works without this script, through CSS scroll-snap).
 *
 * It waits only while the mouse is over it, while someone is moving through it with the keyboard,
 * briefly after a swipe, while it's off screen — and never turns by itself under reduced motion.
 * Once it's on screen and the photo on show has loaded, it fetches the photos of the slides still
 * out of view, so a turn never lands on a blank.
 */
export function Carousel({
  count,
  previousLabel,
  nextLabel,
  intervalMs = 5000,
  className,
  listClassName,
  controlsClassName = "mt-5",
  controlsOver = false,
  controlsOverPosition = "bottom-2.5 sm:bottom-4",
  children,
}: {
  count: number;
  previousLabel: string;
  nextLabel: string;
  /** How long each slide stays before the carousel turns by itself. */
  intervalMs?: number;
  className?: string;
  /** The track's gaps and edge padding (it is always a snapping row with no scrollbar). */
  listClassName?: string;
  /** Below: the controls' row. Over: where the controls' pill sits (inside the page width, say). */
  controlsClassName?: string;
  /**
   * Put the controls on the slides — dots and arrows in a white pill at the bottom left — instead
   * of in a row below them, so nothing sits between the slides and the next section (homepage
   * banners). Phones get the dots only; they swipe.
   */
  controlsOver?: boolean;
  /** With controlsOver: how far from the slides' top or bottom the pill sits. */
  controlsOverPosition?: string;
  /** The <li> slides. */
  children: ReactNode;
}) {
  const list = useRef<HTMLUListElement>(null);
  const touchTimer = useRef<number | undefined>(undefined);
  const settleTimer = useRef<number | undefined>(undefined);
  const [index, setIndex] = useState(0);
  // Whether the slides don't all fit at once — only then is there anything to turn.
  const [turns, setTurns] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [keyboard, setKeyboard] = useState(false);
  const [touched, setTouched] = useState(false);
  const [inView, setInView] = useState(false);
  const ready = useSyncExternalStore(noSubscription, inBrowser, onServer);
  const reduced = useSyncExternalStore(subscribeReduced, reducedNow, onServer);

  const slides = Children.toArray(children).filter(isValidElement) as ReactElement<{ className?: string }>[];
  // The copies that make the loop seamless (browser only, never in the server's HTML).
  const copies = ready && count > 1 ? slides.slice(0, Math.min(COPIES, count)) : [];

  /** Slide width + gap. */
  const measure = useCallback(() => {
    const el = list.current;
    const items = el?.children;
    if (!el || !items || items.length < 2) return null;
    const first = items[0] as HTMLElement;
    const step = (items[1] as HTMLElement).offsetLeft - first.offsetLeft;
    if (step <= 0) return null;
    return { el, first, step, perView: Math.max(1, Math.round(el.clientWidth / step)) };
  }, []);

  const scrollToSlide = useCallback(
    (position: number, smooth: boolean) => {
      const m = measure();
      const slide = m?.el.children[position] as HTMLElement | undefined;
      if (!m || !slide) return;
      m.el.scrollTo({ left: slide.offsetLeft - m.first.offsetLeft, behavior: smooth && !reduced ? "smooth" : "auto" });
    },
    [measure, reduced],
  );

  /** Where the track is; a stop on the copies is swapped for the identical real slides. */
  const settle = useCallback(() => {
    const m = measure();
    if (!m) return;
    setTurns(count > m.perView);
    const position = Math.round(m.el.scrollLeft / m.step);
    if (position >= count) {
      // Looks exactly the same — the jump can't be seen.
      m.el.scrollTo({ left: (position - count) * m.step, behavior: "auto" });
      setIndex(position - count);
    } else {
      setIndex(Math.max(0, position));
    }
  }, [count, measure]);

  const onScroll = () => {
    window.clearTimeout(settleTimer.current);
    settleTimer.current = window.setTimeout(settle, SETTLE_MS);
  };

  const next = useCallback(() => scrollToSlide(index + 1, true), [index, scrollToSlide]);
  const previous = () => {
    if (index > 0) return scrollToSlide(index - 1, true);
    // From the first slide back to the last: jump to the copy of the first, then step back.
    if (copies.length === 0) return;
    scrollToSlide(count, false);
    window.requestAnimationFrame(() => scrollToSlide(count - 1, true));
  };

  useEffect(() => {
    const el = list.current;
    if (!el) return;
    settle();
    const resize = new ResizeObserver(settle);
    resize.observe(el);
    const view = new IntersectionObserver(([entry]) => setInView(entry?.isIntersecting ?? false));
    view.observe(el);
    return () => {
      resize.disconnect();
      view.disconnect();
    };
  }, [settle]);

  useEffect(
    () => () => {
      window.clearTimeout(touchTimer.current);
      window.clearTimeout(settleTimer.current);
    },
    [],
  );

  // Photos in slides out of view are lazy, so the browser would only fetch them mid-turn.
  // Once the carousel is on screen and the photo on show has arrived (or the whole page has
  // loaded, whichever is first), fetch them all — after the photo on show, never competing with it.
  useEffect(() => {
    const el = list.current;
    if (!el || !inView) return;
    const warm = () => {
      for (const img of el.querySelectorAll<HTMLImageElement>('img[loading="lazy"]')) img.loading = "eager";
    };
    const shown = el.querySelector<HTMLImageElement>(":scope > li:first-child img");
    if (document.readyState === "complete" || shown?.complete) {
      warm();
      return;
    }
    window.addEventListener("load", warm, { once: true });
    shown?.addEventListener("load", warm, { once: true });
    return () => {
      window.removeEventListener("load", warm);
      shown?.removeEventListener("load", warm);
    };
  }, [inView]);

  // Keep turning. The clock restarts after every move, by hand or not.
  useEffect(() => {
    if (!ready || reduced || !turns || !inView || hovered || keyboard || touched) return;
    const timer = window.setTimeout(next, intervalMs);
    return () => window.clearTimeout(timer);
  }, [ready, reduced, turns, inView, hovered, keyboard, touched, next, intervalMs]);

  // Only keyboard focus holds it (clicking an arrow focuses the button too — that mustn't stop it).
  const onFocus = (e: FocusEvent) => setKeyboard((e.target as HTMLElement).matches(":focus-visible"));
  const onBlur = (e: FocusEvent) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setKeyboard(false);
  };

  const button =
    "inline-flex size-11 items-center justify-center rounded-full bg-white text-ink ring-1 ring-line transition-colors hover:bg-ink hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson";

  const dots = (
    <span aria-hidden className="flex items-center gap-1.5">
      {Array.from({ length: count }, (_, i) => (
        <span
          key={i}
          className={cn("h-2 rounded-full transition-all duration-300", i === index ? "w-6 bg-crimson" : "w-2 bg-ink/20")}
        />
      ))}
    </span>
  );
  const previousButton = (extra?: string) => (
    <button type="button" className={cn(button, extra)} aria-label={previousLabel} onClick={previous}>
      <ChevronLeft aria-hidden className="size-5" />
    </button>
  );
  const nextButton = (extra?: string) => (
    <button type="button" className={cn(button, extra)} aria-label={nextLabel} onClick={next}>
      <ChevronRight aria-hidden className="size-5" />
    </button>
  );

  return (
    <div
      className={cn(controlsOver && "relative", className)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={onFocus}
      onBlur={onBlur}
      onTouchStart={() => {
        window.clearTimeout(touchTimer.current);
        setTouched(true);
      }}
      onTouchEnd={() => {
        window.clearTimeout(touchTimer.current);
        touchTimer.current = window.setTimeout(() => setTouched(false), TOUCH_HOLD_MS);
      }}
    >
      <ul
        ref={list}
        onScroll={onScroll}
        className={cn(
          "relative flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
          listClassName,
        )}
      >
        {children}
        {copies.map((slide, i) =>
          cloneElement(slide as ReactElement<{ className?: string; "aria-hidden"?: boolean; inert?: boolean }>, {
            key: `copy-${i}`,
            "aria-hidden": true,
            inert: true,
          }),
        )}
      </ul>

      {/* Below: always the same height, so nothing below moves when the controls appear (a single
          slide has none at all). On phones the arrows go left: the floating WhatsApp button
          sits in the bottom-right corner.
          Over: a white pill at the slides' bottom left — over the photo side of the banners, clear
          of their words and button. Only the pill takes clicks; the rest passes to the slide. */}
      {count > 1 && controlsOver ? (
        <div className={cn("pointer-events-none absolute inset-x-0", controlsOverPosition, !turns && "invisible")}>
          <div className={cn("flex", controlsClassName)}>
            <div className="pointer-events-auto flex items-center gap-2 rounded-full bg-white/90 p-2 shadow-md sm:p-1">
              {previousButton("max-sm:hidden ring-0")}
              <span className="sm:px-1">{dots}</span>
              {nextButton("max-sm:hidden ring-0")}
            </div>
          </div>
        </div>
      ) : count > 1 ? (
        <div
          className={cn(
            "flex min-h-11 items-center justify-between gap-4 max-sm:flex-row-reverse",
            controlsClassName,
            !turns && "invisible",
          )}
        >
          {dots}
          <span className="flex gap-2">
            {previousButton()}
            {nextButton()}
          </span>
        </div>
      ) : null}
    </div>
  );
}
