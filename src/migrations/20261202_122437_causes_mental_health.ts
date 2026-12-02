import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "site_layout" ALTER COLUMN "footer_about" SET DEFAULT 'Sarvamangal (सर्वमंगल) means “wellbeing for all”. Since {foundingYear} our volunteers have run free camps for health, education, society and mental health across Maharashtra.';
  ALTER TABLE "_site_layout_v" ALTER COLUMN "version_footer_about" SET DEFAULT 'Sarvamangal (सर्वमंगल) means “wellbeing for all”. Since {foundingYear} our volunteers have run free camps for health, education, society and mental health across Maharashtra.';
  ALTER TABLE "page_text" ALTER COLUMN "causes_meta_title" SET DEFAULT 'Our causes: health, education, society and mental health';
  ALTER TABLE "page_text" ALTER COLUMN "causes_meta_description" SET DEFAULT 'The four kinds of free camps Sarvamangal Education Trust runs in Maharashtra: health, education, cleaner neighbourhoods and mental health.';
  ALTER TABLE "page_text" ALTER COLUMN "about_meta_description" SET DEFAULT '{siteName} is a Mumbai public charitable trust, set up in {foundingYear}, running free camps for health, education, society and mental health.';
  ALTER TABLE "page_text" ALTER COLUMN "about_believe_text" SET DEFAULT 'We were set up in {foundingYear} with that vision, and we work across communities to support education, healthcare, society and mental health. Our volunteers run free health camps, blood drives, notebook distributions, coding classes and career seminars across Maharashtra.';
  ALTER TABLE "_page_text_v" ALTER COLUMN "version_causes_meta_title" SET DEFAULT 'Our causes: health, education, society and mental health';
  ALTER TABLE "_page_text_v" ALTER COLUMN "version_causes_meta_description" SET DEFAULT 'The four kinds of free camps Sarvamangal Education Trust runs in Maharashtra: health, education, cleaner neighbourhoods and mental health.';
  ALTER TABLE "_page_text_v" ALTER COLUMN "version_about_meta_description" SET DEFAULT '{siteName} is a Mumbai public charitable trust, set up in {foundingYear}, running free camps for health, education, society and mental health.';
  ALTER TABLE "_page_text_v" ALTER COLUMN "version_about_believe_text" SET DEFAULT 'We were set up in {foundingYear} with that vision, and we work across communities to support education, healthcare, society and mental health. Our volunteers run free health camps, blood drives, notebook distributions, coding classes and career seminars across Maharashtra.';
  ALTER TABLE "causes" ADD COLUMN "motto" varchar;
  ALTER TABLE "causes" ADD COLUMN "link_label" varchar;
  ALTER TABLE "_causes_v" ADD COLUMN "version_motto" varchar;
  ALTER TABLE "_causes_v" ADD COLUMN "version_link_label" varchar;`)

  // ── Content (added by hand, 2 Dec 2026) ─────────────────────────────────────────────
  // The owner's new cause text, and "Spirituality" → "Mental Health" (the owner doesn't use that
  // word). A changed default never reaches text already saved, so a database copied from before
  // this (staging, Vercel, production) gets it here. Each update only touches text that still
  // reads as before — anything an editor has since changed in /admin is left alone. The cause's
  // slug stays `spirituality`: the donation app and its API know the cause by it.
  const causes = [
    {
      slug: 'health',
      motto: 'सर्वे सन्तु निरामयाः',
      summary:
        'For many families, a doctor’s visit means losing a day’s wages, so pain goes unchecked for years. Through free medical camps, bone-density (BMD) tests, check-ups with a surgeon, and blood donation drives, we bring care to their doorstep.',
      oldSummary:
        'Free medical, orthopedic and bone-density check-ups, and blood donation drives — so problems are caught early, not when they hurt too much to ignore.',
      linkLabel: 'See our health initiatives',
    },
    {
      slug: 'education',
      motto: 'विद्याधनं सर्वधनप्रधानम्',
      summary:
        'No child should give up on their dreams for want of a basic tool. We give free notebooks and school stationery, run free learning seminars and workshops, and offer scholarships so that students from struggling families can keep learning and reach for the future they deserve.',
      oldSummary:
        'Notebooks for schoolchildren, coding classes for kids, and seminars on exam anxiety and careers for teenagers working out what comes next.',
      linkLabel: 'See our education events',
    },
    {
      slug: 'society',
      motto: 'परोपकारार्थमिदं शरीरम्',
      summary:
        'A caring community begins on our own street. Our volunteers clean local neighbourhoods, plant trees for the next generation, and share food packets and nutritious meals with children who need them most.',
      oldSummary:
        'Cleanliness and waste-management drives, tree plantation, and visits that bring care and company to children who need it most.',
      linkLabel: 'See our community drives',
    },
    {
      slug: 'spirituality',
      motto: 'मन एव मनुष्याणां कारणं बन्धमोक्षयोः',
      summary:
        'A calm, confident mind can carry a person through anything. Through yoga camps, exam-anxiety seminars for students, and training programmes for young volunteers, we help people find their inner strength.',
      oldSummary:
        'Yoga, meditation and talks by mentors that help people find inner peace and purpose — including Prarambh, our volunteer training camps.',
      linkLabel: 'See our mental health camps',
    },
  ]
  for (const c of causes) {
    await db.execute(sql`UPDATE "causes" SET "motto" = ${c.motto} WHERE "slug" = ${c.slug} AND "motto" IS NULL`)
    await db.execute(sql`UPDATE "causes" SET "link_label" = ${c.linkLabel} WHERE "slug" = ${c.slug} AND "link_label" IS NULL`)
    await db.execute(sql`UPDATE "causes" SET "summary" = ${c.summary} WHERE "slug" = ${c.slug} AND "summary" = ${c.oldSummary}`)
  }
  await db.execute(sql`UPDATE "causes" SET "title" = 'Mental Health' WHERE "slug" = 'spirituality' AND "title" = 'Spirituality'`)

  // The website text that named the cause (Website text → Header & footer, Page text; one FAQ).
  const swaps: [string, string, string, string][] = [
    ['site_layout', 'footer_about', 'society and spirituality across', 'society and mental health across'],
    ['page_text', 'causes_meta_title', 'society and spirituality', 'society and mental health'],
    ['page_text', 'causes_meta_description', 'neighbourhoods and spirituality.', 'neighbourhoods and mental health.'],
    ['page_text', 'about_meta_description', 'society and spirituality.', 'society and mental health.'],
    ['page_text', 'about_believe_text', 'society and spiritual growth.', 'society and mental health.'],
    ['faqs', 'answer', 'society and spirituality. Every camp', 'society and mental health. Every camp'],
  ]
  for (const [table, column, from, to] of swaps) {
    await db.execute(
      sql`UPDATE ${sql.identifier(table)} SET ${sql.identifier(column)} = replace(${sql.identifier(column)}, ${from}, ${to}) WHERE ${sql.identifier(column)} LIKE ${'%' + from + '%'}`,
    )
  }
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "site_layout" ALTER COLUMN "footer_about" SET DEFAULT 'Sarvamangal (सर्वमंगल) means “wellbeing for all”. Since {foundingYear} our volunteers have run free camps for health, education, society and spirituality across Maharashtra.';
  ALTER TABLE "_site_layout_v" ALTER COLUMN "version_footer_about" SET DEFAULT 'Sarvamangal (सर्वमंगल) means “wellbeing for all”. Since {foundingYear} our volunteers have run free camps for health, education, society and spirituality across Maharashtra.';
  ALTER TABLE "page_text" ALTER COLUMN "causes_meta_title" SET DEFAULT 'Our causes: health, education, society and spirituality';
  ALTER TABLE "page_text" ALTER COLUMN "causes_meta_description" SET DEFAULT 'The four kinds of free camps Sarvamangal Education Trust runs in Maharashtra: health, education, cleaner neighbourhoods and spirituality.';
  ALTER TABLE "page_text" ALTER COLUMN "about_meta_description" SET DEFAULT '{siteName} is a Mumbai public charitable trust, set up in {foundingYear}, running free camps for health, education, society and spirituality.';
  ALTER TABLE "page_text" ALTER COLUMN "about_believe_text" SET DEFAULT 'We were set up in {foundingYear} with that vision, and we work across communities to support education, healthcare, society and spiritual growth. Our volunteers run free health camps, blood drives, notebook distributions, coding classes and career seminars across Maharashtra.';
  ALTER TABLE "_page_text_v" ALTER COLUMN "version_causes_meta_title" SET DEFAULT 'Our causes: health, education, society and spirituality';
  ALTER TABLE "_page_text_v" ALTER COLUMN "version_causes_meta_description" SET DEFAULT 'The four kinds of free camps Sarvamangal Education Trust runs in Maharashtra: health, education, cleaner neighbourhoods and spirituality.';
  ALTER TABLE "_page_text_v" ALTER COLUMN "version_about_meta_description" SET DEFAULT '{siteName} is a Mumbai public charitable trust, set up in {foundingYear}, running free camps for health, education, society and spirituality.';
  ALTER TABLE "_page_text_v" ALTER COLUMN "version_about_believe_text" SET DEFAULT 'We were set up in {foundingYear} with that vision, and we work across communities to support education, healthcare, society and spiritual growth. Our volunteers run free health camps, blood drives, notebook distributions, coding classes and career seminars across Maharashtra.';
  ALTER TABLE "causes" DROP COLUMN "motto";
  ALTER TABLE "causes" DROP COLUMN "link_label";
  ALTER TABLE "_causes_v" DROP COLUMN "version_motto";
  ALTER TABLE "_causes_v" DROP COLUMN "version_link_label";`)
}
