import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "homepage_sections" ALTER COLUMN "give_tax_note" SET DEFAULT '80G tax benefit on every donation. Open to Indian citizens living in India only; we can’t accept donations from NRIs or from abroad. You’ll complete your donation on our secure page.';
  ALTER TABLE "_homepage_sections_v" ALTER COLUMN "version_give_tax_note" SET DEFAULT '80G tax benefit on every donation. Open to Indian citizens living in India only; we can’t accept donations from NRIs or from abroad. You’ll complete your donation on our secure page.';`)

  // Content (added by hand, 3 Dec 2026): the owner took "and receive a receipt by email" out of
  // the donation section's footnote. A copied database (staging, Vercel, production) gets it here,
  // only where the footnote still reads as the 2 Dec text or the earlier one.
  const now =
    '80G tax benefit on every donation. Open to Indian citizens living in India only; we can’t accept donations from NRIs or from abroad. You’ll complete your donation on our secure page.'
  for (const before of [
    '80G tax benefit on every donation. Open to Indian citizens living in India only; we can’t accept donations from NRIs or from abroad. You’ll complete your donation on our secure page and receive a receipt by email.',
    'Eligible for 80G tax deduction. Open to Indian citizens living in India only — we can’t accept donations from NRIs or from abroad. You’ll finish on our secure donation page and get a receipt by email.',
  ]) {
    await db.execute(sql`UPDATE "homepage_sections" SET "give_tax_note" = ${now} WHERE "give_tax_note" = ${before}`)
  }
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "homepage_sections" ALTER COLUMN "give_tax_note" SET DEFAULT '80G tax benefit on every donation. Open to Indian citizens living in India only; we can’t accept donations from NRIs or from abroad. You’ll complete your donation on our secure page and receive a receipt by email.';
  ALTER TABLE "_homepage_sections_v" ALTER COLUMN "version_give_tax_note" SET DEFAULT '80G tax benefit on every donation. Open to Indian citizens living in India only; we can’t accept donations from NRIs or from abroad. You’ll complete your donation on our secure page and receive a receipt by email.';`)
}
