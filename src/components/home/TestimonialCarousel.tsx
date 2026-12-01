"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";

import { cn } from "@/lib/utils";

/** How long each position stays before the carousel moves on by itself. */
const AUTO_MS = 6000;
/** After a touch, wait this long before moving on by itself again. */
const TOUCH_HOLD_MS = 8000;
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

function subscribeReduced(onChange: () => void) {
  const list = window.matchMedia(REDUCED_MOTION);
  list.addEventListener("change", onChange);
  return () => list.removeEventListener("change", onChange);
}
const reducedNow = () => window.matchMedia(REDUCED_MOTION).matches;
const notOnServer = () => false;

/**
 * The testimonials as a horizontal carousel (owner's call, 1 Dec 2026): one card on phones (the
 * next one peeking in), two on tablets, three on desktop. The cards are the server-rendered list
 * passed in as `children` — each testimonial is in the page once, and swiping works before (and
 * without) this script, thanks to CSS scroll-snap. This adds the arrows, the position dots and a
 * gentle auto-advance (every AUTO_MS, looping) that waits while the mouse is over it, while it has
 * keyboard focus, after a touch, while it's off screen, and always under reduced motion.
 */
export function TestimonialCarousel({
  count,
  previousLabel,
  nextLabel,
  children,
}: {
  count: number;
  previousLabel: string;
  nextLabel: string;
  /** The <li> cards. */
  children: ReactNode;
}) {
  const list = useRef<HTMLUListElement>(null);
  const touchTimer = useRef<number | undefined>(undefined);
  const [index, setIndex] = useState(0);
  // The last position the track can scroll to: cards minus the ones a screen shows at once.
  const [maxIndex, setMaxIndex] = useState(0);
  const [held, setHeld] = useState(false);
  const [inView, setInView] = useState(false);
  const reduced = useSyncExternalStore(subscribeReduced, reducedNow, notOnServer);

  /** Card width + gap, and the index the track is scrolled to. */
  const measure = useCallback(() => {
    const el = list.current;
    const items = el?.children;
    if (!el || !items || items.length < 2) return null;
    const first = items[0] as HTMLElement;
    const step = (items[1] as HTMLElement).offsetLeft - first.offsetLeft;
    if (step <= 0) return null;
    const perView = Math.max(1, Math.round(el.clientWidth / step));
    return { el, first, step, max: Math.max(0, count - perView) };
  }, [count]);

  const sync = useCallback(() => {
    const m = measure();
    if (!m) return;
    setMaxIndex(m.max);
    setIndex(Math.min(m.max, Math.round(m.el.scrollLeft / m.step)));
  }, [measure]);

  const goTo = useCallback(
    (target: number) => {
      const m = measure();
      if (!m) return;
      const next = target > m.max ? 0 : target < 0 ? m.max : target;
      const card = m.el.children[next] as HTMLElement | undefined;
      if (!card) return;
      m.el.scrollTo({ left: card.offsetLeft - m.first.offsetLeft, behavior: reduced ? "auto" : "smooth" });
    },
    [measure, reduced],
  );

  // Keep the dots right as the screen size changes.
  useEffect(() => {
    const el = list.current;
    if (!el) return;
    sync();
    const resize = new ResizeObserver(sync);
    resize.observe(el);
    const view = new IntersectionObserver(([entry]) => setInView(entry?.isIntersecting ?? false));
    view.observe(el);
    return () => {
      resize.disconnect();
      view.disconnect();
    };
  }, [sync]);

  useEffect(() => () => window.clearTimeout(touchTimer.current), []);

  // Move on by itself — the clock restarts after every move, by hand or not.
  useEffect(() => {
    if (reduced || held || !inView || maxIndex === 0) return;
    const timer = window.setTimeout(() => goTo(index >= maxIndex ? 0 : index + 1), AUTO_MS);
    return () => window.clearTimeout(timer);
  }, [reduced, held, inView, maxIndex, index, goTo]);

  const hold = () => {
    window.clearTimeout(touchTimer.current);
    setHeld(true);
  };
  const releaseLater = () => {
    window.clearTimeout(touchTimer.current);
    touchTimer.current = window.setTimeout(() => setHeld(false), TOUCH_HOLD_MS);
  };

  const button =
    "inline-flex size-11 items-center justify-center rounded-full bg-white text-ink ring-1 ring-line transition-colors hover:bg-ink hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson";

  return (
    <div
      className="mt-8 sm:mt-12"
      onMouseEnter={hold}
      onMouseLeave={() => setHeld(false)}
      onFocus={hold}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setHeld(false);
      }}
      onTouchStart={hold}
      onTouchEnd={releaseLater}
    >
      <ul
        ref={list}
        onScroll={sync}
        className="relative -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto overscroll-x-contain px-4 pb-3 [scrollbar-width:none] sm:mx-0 sm:scroll-px-0 sm:px-0 lg:gap-5 [&::-webkit-scrollbar]:hidden"
      >
        {children}
      </ul>

      {/* Always the same height, so nothing below moves when the controls appear. On phones the
          arrows go left: the floating WhatsApp button sits in the bottom-right corner. */}
      <div
        className={cn(
          "mt-5 flex min-h-11 items-center justify-between gap-4 max-sm:flex-row-reverse",
          maxIndex === 0 && "invisible",
        )}
      >
        <span aria-hidden className="flex items-center gap-1.5">
          {Array.from({ length: maxIndex + 1 }, (_, i) => (
            <span
              key={i}
              className={cn(
                "h-2 rounded-full transition-all duration-300",
                i === index ? "w-6 bg-crimson" : "w-2 bg-ink/20",
              )}
            />
          ))}
        </span>
        <span className="flex gap-2">
          <button type="button" className={button} aria-label={previousLabel} onClick={() => goTo(index - 1)}>
            <ChevronLeft aria-hidden className="size-5" />
          </button>
          <button type="button" className={button} aria-label={nextLabel} onClick={() => goTo(index + 1)}>
            <ChevronRight aria-hidden className="size-5" />
          </button>
        </span>
      </div>
    </div>
  );
}
