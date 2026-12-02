import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "homepage_sections" ALTER COLUMN "causes_title" SET DEFAULT 'Our precious causes';
  ALTER TABLE "homepage_sections" ALTER COLUMN "causes_intro" SET DEFAULT 'Start with the one closest to your heart. For children, for elders, for neighbourhoods, for the mind.';
  ALTER TABLE "_homepage_sections_v" ALTER COLUMN "version_causes_title" SET DEFAULT 'Our precious causes';
  ALTER TABLE "_homepage_sections_v" ALTER COLUMN "version_causes_intro" SET DEFAULT 'Start with the one closest to your heart. For children, for elders, for neighbourhoods, for the mind.';`)

  // Content (added by hand, 2 Dec 2026): the owner's new heading for the homepage's causes section.
  // A changed default never reaches text already saved, so a copied database (staging, Vercel,
  // production) gets it here — only where the old text is still in place.
  await db.execute(
    sql`UPDATE "homepage_sections" SET "causes_title" = 'Our precious causes' WHERE "causes_title" = 'Four ways we show up'`,
  )
  await db.execute(
    sql`UPDATE "homepage_sections" SET "causes_intro" = 'Start with the one closest to your heart. For children, for elders, for neighbourhoods, for the mind.' WHERE "causes_intro" = 'One trust, one team of volunteers, four kinds of care. Start with the one closest to your heart.'`,
  )
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "homepage_sections" ALTER COLUMN "causes_title" SET DEFAULT 'Four ways we show up';
  ALTER TABLE "homepage_sections" ALTER COLUMN "causes_intro" SET DEFAULT 'One trust, one team of volunteers, four kinds of care. Start with the one closest to your heart.';
  ALTER TABLE "_homepage_sections_v" ALTER COLUMN "version_causes_title" SET DEFAULT 'Four ways we show up';
  ALTER TABLE "_homepage_sections_v" ALTER COLUMN "version_causes_intro" SET DEFAULT 'One trust, one team of volunteers, four kinds of care. Start with the one closest to your heart.';`)
}
