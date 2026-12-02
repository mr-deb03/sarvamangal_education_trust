import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { LangText } from "@/components/ui/LangText";
import { SectionIntro } from "@/components/ui/SectionIntro";
import type { Cause, SiteCopy } from "@/lib/cms/types";
import { fill, plural } from "@/lib/format";
import { ROUTES } from "@/lib/site";
import { cn, focalStyle } from "@/lib/utils";

/**
 * The four causes as edge-to-edge photographs, set in the same grid (and the
 * same thin ink seams) as the photo wall above — the wall, zoomed in.
 */
export function CauseGrid({
  causes,
  countByCause,
  copy,
  showIntro = true,
}: {
  causes: Cause[];
  countByCause: Record<string, number>;
  copy: SiteCopy;
  /** Off on /causes, where the page header already introduces them (and each cause is then an h2). */
  showIntro?: boolean;
}) {
  if (causes.length === 0) return null;
  const intro = copy.home.causes;
  const camp = copy.labels.camp;
  const Heading = showIntro ? "h3" : "h2";

  return (
    <section
      id="causes"
      aria-labelledby={showIntro ? "causes-title" : undefined}
      aria-label={showIntro ? undefined : copy.labels.accessibility.causes}
      className={showIntro ? "defer-render on-ink scroll-mt-20 pt-14 sm:pt-20 lg:pt-28" : "on-ink"}
    >
      {showIntro ? (
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionIntro id="causes-title" eyebrow={intro.eyebrow} title={intro.title} tone="dark">
            {intro.intro}
          </SectionIntro>
        </div>
      ) : null}

      {/* A 2 × 2 grid everywhere. On phones all four causes show at once (title and link);
          the Sanskrit line (or tagline) and summary appear from tablet width up. */}
      <ul className={cn("grid grid-cols-2 gap-[3px] pb-[3px]", showIntro && "mt-8 sm:mt-12 lg:mt-14")}>
        {causes.map((cause) => {
          const count = countByCause[cause.slug] ?? 0;
          return (
            <li key={cause.slug} className="flex">
              {/* The shape is a minimum: a tile with more text grows rather than cutting it off
                  (only the photo's own box clips, for its hover zoom), and its neighbour in the row
                  stretches to match (the <li> is a flex row). */}
              <Link
                href={ROUTES.cause(cause.slug)}
                className="group relative flex aspect-[4/5] w-full flex-col justify-end bg-ink-soft focus-visible:-outline-offset-[7px] sm:aspect-[4/3] lg:aspect-[16/10]"
              >
                {cause.image ? (
                  <span className="absolute inset-0 overflow-hidden">
                    <Image
                      src={cause.image.src}
                      alt={cause.image.alt}
                      fill
                      sizes="50vw"
                      className="object-cover transition-transform duration-[900ms] ease-out motion-safe:group-hover:scale-[1.04]"
                      style={focalStyle(cause.image)}
                    />
                  </span>
                ) : null}
                {/* A light shade, so the photo stays bright (a heavy one tinted the whole tile blue).
                    The text carries its own soft ink shadow instead, and the tagline is white, not
                    marigold — marigold vanished over warm, bright photos (owner, Nov 2026). */}
                <span
                  aria-hidden
                  className="absolute inset-0 bg-linear-to-t from-ink via-ink/45 to-ink/0 sm:from-5% sm:via-ink/60"
                />

                <div className="relative p-3.5 text-shadow-md text-shadow-ink/70 sm:p-8 lg:p-11">
                  {/* The cause's Sanskrit line (Devanagari: no small capitals or letter-spacing, which
                      would break its joined letters), or the English tagline when it has none. */}
                  {cause.motto ? (
                    <p className="hidden text-[1.05rem] leading-snug text-white sm:block lg:text-lg">
                      <LangText text={cause.motto} />
                    </p>
                  ) : (
                    <p className="eyebrow hidden text-white sm:block">{cause.tagline}</p>
                  )}
                  <Heading className="text-[1.45rem] leading-none font-semibold text-white sm:mt-2 sm:text-[2.4rem] lg:text-[3.2rem]">
                    {cause.title}
                  </Heading>
                  <p className="mt-3 hidden max-w-xl text-[1.02rem] leading-relaxed text-ink-200 sm:block">{cause.summary}</p>
                  <span className="mt-1.5 inline-flex items-center gap-1.5 text-[0.85rem] font-semibold text-white sm:mt-5 sm:gap-2 sm:text-base">
                    {cause.linkLabel ? (
                      cause.linkLabel
                    ) : count > 0 ? (
                      <span>
                        {plural(count, camp.campCount)}
                        <span className="hidden sm:inline">{camp.onRegister}</span>
                      </span>
                    ) : (
                      fill(camp.seeCause, { cause: cause.title })
                    )}
                    <ArrowRight
                      aria-hidden
                      className="size-4 text-marigold transition-transform duration-200 motion-safe:group-hover:translate-x-1 sm:size-5"
                    />
                  </span>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
