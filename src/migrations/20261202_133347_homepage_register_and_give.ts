import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "homepage_sections" ALTER COLUMN "register_eyebrow" SET DEFAULT 'Our journey so far';
  ALTER TABLE "homepage_sections" ALTER COLUMN "register_title" SET DEFAULT 'Our work, event by event';
  ALTER TABLE "homepage_sections" ALTER COLUMN "register_intro" SET DEFAULT 'For the last decade, we’ve kept a public record of every event we’ve held, so you can see exactly where your support goes.';
  ALTER TABLE "homepage_sections" ALTER COLUMN "give_eyebrow" SET DEFAULT 'Donate';
  ALTER TABLE "homepage_sections" ALTER COLUMN "give_title" SET DEFAULT 'See what your donation can do';
  ALTER TABLE "homepage_sections" ALTER COLUMN "give_intro" SET DEFAULT 'Every event we run is free for all. Our volunteers give their time; your donation covers everything else.';
  ALTER TABLE "homepage_sections" ALTER COLUMN "give_picker_legend" SET DEFAULT 'Choose your donation';
  ALTER TABLE "homepage_sections" ALTER COLUMN "give_tax_note" SET DEFAULT '80G tax benefit on every donation. Open to Indian citizens living in India only; we can’t accept donations from NRIs or from abroad. You’ll complete your donation on our secure page and receive a receipt by email.';
  ALTER TABLE "_homepage_sections_v" ALTER COLUMN "version_register_eyebrow" SET DEFAULT 'Our journey so far';
  ALTER TABLE "_homepage_sections_v" ALTER COLUMN "version_register_title" SET DEFAULT 'Our work, event by event';
  ALTER TABLE "_homepage_sections_v" ALTER COLUMN "version_register_intro" SET DEFAULT 'For the last decade, we’ve kept a public record of every event we’ve held, so you can see exactly where your support goes.';
  ALTER TABLE "_homepage_sections_v" ALTER COLUMN "version_give_eyebrow" SET DEFAULT 'Donate';
  ALTER TABLE "_homepage_sections_v" ALTER COLUMN "version_give_title" SET DEFAULT 'See what your donation can do';
  ALTER TABLE "_homepage_sections_v" ALTER COLUMN "version_give_intro" SET DEFAULT 'Every event we run is free for all. Our volunteers give their time; your donation covers everything else.';
  ALTER TABLE "_homepage_sections_v" ALTER COLUMN "version_give_picker_legend" SET DEFAULT 'Choose your donation';
  ALTER TABLE "_homepage_sections_v" ALTER COLUMN "version_give_tax_note" SET DEFAULT '80G tax benefit on every donation. Open to Indian citizens living in India only; we can’t accept donations from NRIs or from abroad. You’ll complete your donation on our secure page and receive a receipt by email.';`)

  // ── Content (added by hand, 2 Dec 2026) ─────────────────────────────────────────────
  // The owner's new words for the homepage's register and donation sections, their three numbers,
  // the quote beside the amounts, and the four donation amounts. A changed default never reaches
  // text already saved, so a copied database (staging, Vercel, production) gets them here — each
  // only where the old wording is still in place, so nothing an editor changed is overwritten.
  const swap = async (table: string, column: string, from: string, to: string | number | null) =>
    db.execute(
      sql`UPDATE ${sql.identifier(table)} SET ${sql.identifier(column)} = ${to} WHERE ${sql.identifier(column)} = ${from}`,
    )

  const sections: [string, string, string][] = [
    ['register_eyebrow', 'The camp register', 'Our journey so far'],
    ['register_title', 'Written down, camp by camp', 'Our work, event by event'],
    [
      'register_intro',
      'Since our first exam-anxiety seminar in Bhandup in 2016, we’ve written our camps up here: when each one happened, where, and who it served.',
      'For the last decade, we’ve kept a public record of every event we’ve held, so you can see exactly where your support goes.',
    ],
    ['give_eyebrow', 'Give', 'Donate'],
    ['give_title', 'Choose what your gift does', 'See what your donation can do'],
    [
      'give_intro',
      'Every camp is free for the people who come to it. Our volunteers give their time — your gift pays for the rest.',
      'Every event we run is free for all. Our volunteers give their time; your donation covers everything else.',
    ],
    ['give_picker_legend', 'Pick an amount', 'Choose your donation'],
    [
      'give_tax_note',
      'Eligible for 80G tax deduction. Open to Indian citizens living in India only — we can’t accept donations from NRIs or from abroad. You’ll finish on our secure donation page and get a receipt by email.',
      '80G tax benefit on every donation. Open to Indian citizens living in India only; we can’t accept donations from NRIs or from abroad. You’ll complete your donation on our secure page and receive a receipt by email.',
    ],
  ]
  for (const [column, from, to] of sections) await swap('homepage_sections', column, from, to)

  // Site settings → Numbers & quote.
  await swap('site_settings', 'notebook_quote_text', 'तुम शिक्षा को समय दो, शिक्षा तुम्हारा समय बदल देगी।', 'बूँद-बूँद से घड़ा भरता है।')
  await swap(
    'site_settings',
    'notebook_quote_translation',
    'Give your time to education, and education will change your times.',
    'Your small donation can help someone achieve their big dream.',
  )
  await swap('site_settings', 'notebook_quote_note', 'Printed on the notebooks we hand out to children', 'Our motive behind every donation')
  const stats: [string, string, string][] = [
    ['free camps and drives since 2015', '150+', 'events completed'],
    ['volunteers trained at a single Prarambh camp', '700+', 'volunteers trained'],
    ['patients seen at one orthopedic camp in Feb 2026', '5,000+', 'lives impacted'],
  ]
  for (const [oldLabel, value, label] of stats) {
    await db.execute(
      sql`UPDATE "site_settings_impact_stats" SET "value" = ${value}, "label" = ${label} WHERE "label" = ${oldLabel}`,
    )
  }

  // Donation amounts (admin → Homepage → Donation amounts), matched by their old titles.
  const tiers: [string, number | null, string, string, string | null][] = [
    ['Notebooks for schoolchildren', 100, 'A4-size notebook for schoolchildren', 'Goes towards underprivileged school kids at our next distribution drive.', 'education'],
    ['A free check-up', 250, 'A nutritious meal for a day', 'Goes towards needy people at our next annadan drive.', 'society'],
    ['A day of learning', 500, 'A check-up for an elder', 'Covers tests and a doctor’s consultation at a free health check-up event.', 'health'],
  ]
  for (const [oldTitle, amount, title, outcome, cause] of tiers) {
    await db.execute(
      sql`UPDATE "donation_tiers" SET "amount" = ${amount}, "title" = ${title}, "outcome" = ${outcome},
        "cause_id" = (SELECT "id" FROM "causes" WHERE "slug" = ${cause}) WHERE "title" = ${oldTitle}`,
    )
  }
  await swap(
    'donation_tiers',
    'outcome',
    'Choose your own amount. We’ll put it towards the next camp on the register.',
    'Donate what feels right. We’ll put it towards our next events.',
  )
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "homepage_sections" ALTER COLUMN "register_eyebrow" SET DEFAULT 'The camp register';
  ALTER TABLE "homepage_sections" ALTER COLUMN "register_title" SET DEFAULT 'Written down, camp by camp';
  ALTER TABLE "homepage_sections" ALTER COLUMN "register_intro" SET DEFAULT 'Since our first exam-anxiety seminar in Bhandup in 2016, we’ve written our camps up here: when each one happened, where, and who it served.';
  ALTER TABLE "homepage_sections" ALTER COLUMN "give_eyebrow" SET DEFAULT 'Give';
  ALTER TABLE "homepage_sections" ALTER COLUMN "give_title" SET DEFAULT 'Choose what your gift does';
  ALTER TABLE "homepage_sections" ALTER COLUMN "give_intro" SET DEFAULT 'Every camp is free for the people who come to it. Our volunteers give their time — your gift pays for the rest.';
  ALTER TABLE "homepage_sections" ALTER COLUMN "give_picker_legend" SET DEFAULT 'Pick an amount';
  ALTER TABLE "homepage_sections" ALTER COLUMN "give_tax_note" SET DEFAULT 'Eligible for 80G tax deduction. Open to Indian citizens living in India only — we can’t accept donations from NRIs or from abroad. You’ll finish on our secure donation page and get a receipt by email.';
  ALTER TABLE "_homepage_sections_v" ALTER COLUMN "version_register_eyebrow" SET DEFAULT 'The camp register';
  ALTER TABLE "_homepage_sections_v" ALTER COLUMN "version_register_title" SET DEFAULT 'Written down, camp by camp';
  ALTER TABLE "_homepage_sections_v" ALTER COLUMN "version_register_intro" SET DEFAULT 'Since our first exam-anxiety seminar in Bhandup in 2016, we’ve written our camps up here: when each one happened, where, and who it served.';
  ALTER TABLE "_homepage_sections_v" ALTER COLUMN "version_give_eyebrow" SET DEFAULT 'Give';
  ALTER TABLE "_homepage_sections_v" ALTER COLUMN "version_give_title" SET DEFAULT 'Choose what your gift does';
  ALTER TABLE "_homepage_sections_v" ALTER COLUMN "version_give_intro" SET DEFAULT 'Every camp is free for the people who come to it. Our volunteers give their time — your gift pays for the rest.';
  ALTER TABLE "_homepage_sections_v" ALTER COLUMN "version_give_picker_legend" SET DEFAULT 'Pick an amount';
  ALTER TABLE "_homepage_sections_v" ALTER COLUMN "version_give_tax_note" SET DEFAULT 'Eligible for 80G tax deduction. Open to Indian citizens living in India only — we can’t accept donations from NRIs or from abroad. You’ll finish on our secure donation page and get a receipt by email.';`)
}
