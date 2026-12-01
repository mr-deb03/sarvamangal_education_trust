import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "labels" ADD COLUMN "accessibility_previous_testimonial" varchar DEFAULT 'Previous testimonial';
  ALTER TABLE "labels" ADD COLUMN "accessibility_next_testimonial" varchar DEFAULT 'Next testimonial';
  ALTER TABLE "_labels_v" ADD COLUMN "version_accessibility_previous_testimonial" varchar DEFAULT 'Previous testimonial';
  ALTER TABLE "_labels_v" ADD COLUMN "version_accessibility_next_testimonial" varchar DEFAULT 'Next testimonial';`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "labels" DROP COLUMN "accessibility_previous_testimonial";
  ALTER TABLE "labels" DROP COLUMN "accessibility_next_testimonial";
  ALTER TABLE "_labels_v" DROP COLUMN "version_accessibility_previous_testimonial";
  ALTER TABLE "_labels_v" DROP COLUMN "version_accessibility_next_testimonial";`)
}
