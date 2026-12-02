import Image from "next/image";

import { Carousel } from "@/components/ui/Carousel";
import { SectionIntro } from "@/components/ui/SectionIntro";
import type { SiteCopy, Supporter, Testimonial } from "@/lib/cms/types";

import { INITIALS_STYLES, TestimonialCard } from "./TestimonialCard";

export function Voices({
  testimonials,
  supporters,
  copy,
}: {
  testimonials: Testimonial[];
  supporters: Supporter[];
  copy: SiteCopy;
}) {
  if (testimonials.length === 0 && supporters.length === 0) return null;
  const text = copy.home.voices;
  // Initials colours in list order, so neighbours never share one.
  const tones = new Map(testimonials.map((t, i) => [t.id, INITIALS_STYLES[i % INITIALS_STYLES.length]]));

  return (
    <section aria-labelledby="voices-title" className="defer-render py-14 sm:py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionIntro id="voices-title" eyebrow={text.eyebrow} title={text.title}>
          {text.intro}
        </SectionIntro>

        {testimonials.length > 0 ? (
          // A carousel (owner's call, 1 Dec 2026): one card on phones, two on tablets, three on
          // desktop; arrows, dots, swipe, and a gentle auto-advance. Each testimonial is in the
          // page once, as a plain list — what screen readers and search engines read.
          <Carousel
            count={testimonials.length}
            previousLabel={copy.labels.accessibility.previousTestimonial}
            nextLabel={copy.labels.accessibility.nextTestimonial}
            className="mt-8 sm:mt-12"
            listClassName="-mx-4 scroll-px-4 gap-4 px-4 pb-3 sm:mx-0 sm:scroll-px-0 sm:px-0 lg:gap-5"
          >
            {testimonials.map((t) => (
              <li
                key={t.id}
                className="flex w-[86%] shrink-0 snap-start sm:w-[calc((100%-1rem)/2)] lg:w-[calc((100%-2.5rem)/3)] [&>figure]:w-full"
              >
                <TestimonialCard t={t} tone={tones.get(t.id)} supporterSince={text.supporterSince} />
              </li>
            ))}
          </Carousel>
        ) : null}

        {supporters.length > 0 ? (
          <div className="mt-10 border-t border-line pt-8 sm:mt-14 sm:pt-10">
            <p className="eyebrow text-center text-ink-muted">{text.supportersLabel}</p>
            <ul className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
              {supporters.map((s) => (
                <li key={s.id}>
                  <SupporterCard supporter={s} />
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </section>
  );
}

/** Logo + name. The marks are icon-only, so the name stays beside them for recognition. */
function SupporterCard({ supporter: s }: { supporter: Supporter }) {
  const body = (
    <>
      {s.logo ? (
        <span className="relative size-10 shrink-0 sm:size-12">
          {/* alt="" — the name right beside it already says who this is. */}
          <Image src={s.logo.src} alt="" fill sizes="(min-width: 640px) 48px, 40px" className="object-contain" />
        </span>
      ) : null}
      <span className="font-display text-base leading-tight font-semibold text-ink sm:text-lg">{s.name}</span>
    </>
  );
  const box = "flex h-full min-h-18 items-center gap-3 rounded-2xl bg-white px-4 py-3 ring-1 ring-line sm:min-h-20 sm:gap-4 sm:px-5 sm:py-4";

  return s.url ? (
    <a
      href={s.url}
      target="_blank"
      rel="noopener noreferrer"
      className={`${box} transition-shadow duration-200 hover:shadow-[0_16px_32px_-20px_rgb(23_25_59/0.45)] hover:ring-ink/20`}
    >
      {body}
    </a>
  ) : (
    <div className={box}>{body}</div>
  );
}
