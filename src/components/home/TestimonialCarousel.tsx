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

/** How long each card stays before the carousel turns by itself. */
const AUTO_MS = 5000;
/** After a swipe on a phone, wait this long before turning by itself again. */
const TOUCH_HOLD_MS = 5000;
/** After a scroll stops for this long, a stop on the copies is swapped for the real cards. */
const SETTLE_MS = 140;
/** At most three cards show at once (desktop), so three copies make the loop seamless. */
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
 * The testimonials as a rotating carousel (owner's call, 1 Dec 2026): one card on phones (the next
 * peeking in), two on tablets, three on desktop. It keeps turning, one card every AUTO_MS, always
 * forward: after the last testimonial it carries on seamlessly into the first. That needs copies of
 * the first cards after the last one — added in the browser only, hidden from screen readers and
 * out of the tab order — so the page itself has each testimonial once, as a plain list (and swiping
 * works without this script, through CSS scroll-snap).
 *
 * It waits only while the mouse is over it, while someone is moving through it with the keyboard,
 * briefly after a swipe, while it's off screen — and never turns by itself under reduced motion.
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
  const settleTimer = useRef<number | undefined>(undefined);
  const [index, setIndex] = useState(0);
  // Whether the cards don't all fit at once — only then is there anything to turn.
  const [turns, setTurns] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [keyboard, setKeyboard] = useState(false);
  const [touched, setTouched] = useState(false);
  const [inView, setInView] = useState(false);
  const ready = useSyncExternalStore(noSubscription, inBrowser, onServer);
  const reduced = useSyncExternalStore(subscribeReduced, reducedNow, onServer);

  const cards = Children.toArray(children).filter(isValidElement) as ReactElement<{ className?: string }>[];
  // The copies that make the loop seamless (browser only, never in the server's HTML).
  const copies = ready && count > 1 ? cards.slice(0, Math.min(COPIES, count)) : [];

  /** Card width + gap. */
  const measure = useCallback(() => {
    const el = list.current;
    const items = el?.children;
    if (!el || !items || items.length < 2) return null;
    const first = items[0] as HTMLElement;
    const step = (items[1] as HTMLElement).offsetLeft - first.offsetLeft;
    if (step <= 0) return null;
    return { el, first, step, perView: Math.max(1, Math.round(el.clientWidth / step)) };
  }, []);

  const scrollToCard = useCallback(
    (position: number, smooth: boolean) => {
      const m = measure();
      const card = m?.el.children[position] as HTMLElement | undefined;
      if (!m || !card) return;
      m.el.scrollTo({ left: card.offsetLeft - m.first.offsetLeft, behavior: smooth && !reduced ? "smooth" : "auto" });
    },
    [measure, reduced],
  );

  /** Where the track is; a stop on the copies is swapped for the identical real cards. */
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

  const next = useCallback(() => scrollToCard(index + 1, true), [index, scrollToCard]);
  const previous = () => {
    if (index > 0) return scrollToCard(index - 1, true);
    // From the first card back to the last: jump to the copy of the first, then step back.
    if (copies.length === 0) return;
    scrollToCard(count, false);
    window.requestAnimationFrame(() => scrollToCard(count - 1, true));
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

  // Keep turning. The clock restarts after every move, by hand or not.
  useEffect(() => {
    if (!ready || reduced || !turns || !inView || hovered || keyboard || touched) return;
    const timer = window.setTimeout(next, AUTO_MS);
    return () => window.clearTimeout(timer);
  }, [ready, reduced, turns, inView, hovered, keyboard, touched, next]);

  // Only keyboard focus holds it (clicking an arrow focuses the button too — that mustn't stop it).
  const onFocus = (e: FocusEvent) => setKeyboard((e.target as HTMLElement).matches(":focus-visible"));
  const onBlur = (e: FocusEvent) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setKeyboard(false);
  };

  const button =
    "inline-flex size-11 items-center justify-center rounded-full bg-white text-ink ring-1 ring-line transition-colors hover:bg-ink hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson";

  return (
    <div
      className="mt-8 sm:mt-12"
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
        className="relative -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto overscroll-x-contain px-4 pb-3 [scrollbar-width:none] sm:mx-0 sm:scroll-px-0 sm:px-0 lg:gap-5 [&::-webkit-scrollbar]:hidden"
      >
        {children}
        {copies.map((card, i) =>
          cloneElement(card as ReactElement<{ className?: string; "aria-hidden"?: boolean; inert?: boolean }>, {
            key: `copy-${i}`,
            "aria-hidden": true,
            inert: true,
          }),
        )}
      </ul>

      {/* Always the same height, so nothing below moves when the controls appear. On phones the
          arrows go left: the floating WhatsApp button sits in the bottom-right corner. */}
      <div
        className={cn(
          "mt-5 flex min-h-11 items-center justify-between gap-4 max-sm:flex-row-reverse",
          !turns && "invisible",
        )}
      >
        <span aria-hidden className="flex items-center gap-1.5">
          {Array.from({ length: count }, (_, i) => (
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
          <button type="button" className={button} aria-label={previousLabel} onClick={previous}>
            <ChevronLeft aria-hidden className="size-5" />
          </button>
          <button type="button" className={button} aria-label={nextLabel} onClick={next}>
            <ChevronRight aria-hidden className="size-5" />
          </button>
        </span>
      </div>
    </div>
  );
}
