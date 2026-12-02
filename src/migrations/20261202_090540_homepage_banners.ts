import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "banners" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"photo_id" integer,
  	"title" varchar NOT NULL,
  	"title_accent" varchar,
  	"text" varchar,
  	"cause_id" integer,
  	"order" numeric DEFAULT 10,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_banners_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_photo_id" integer,
  	"version_title" varchar NOT NULL,
  	"version_title_accent" varchar,
  	"version_text" varchar,
  	"version_cause_id" integer,
  	"version_order" numeric DEFAULT 10,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "banners_id" integer;
  ALTER TABLE "labels" ADD COLUMN "accessibility_previous_banner" varchar DEFAULT 'Previous banner';
  ALTER TABLE "labels" ADD COLUMN "accessibility_next_banner" varchar DEFAULT 'Next banner';
  ALTER TABLE "_labels_v" ADD COLUMN "version_accessibility_previous_banner" varchar DEFAULT 'Previous banner';
  ALTER TABLE "_labels_v" ADD COLUMN "version_accessibility_next_banner" varchar DEFAULT 'Next banner';
  ALTER TABLE "banners" ADD CONSTRAINT "banners_photo_id_media_id_fk" FOREIGN KEY ("photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "banners" ADD CONSTRAINT "banners_cause_id_causes_id_fk" FOREIGN KEY ("cause_id") REFERENCES "public"."causes"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_banners_v" ADD CONSTRAINT "_banners_v_parent_id_banners_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."banners"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_banners_v" ADD CONSTRAINT "_banners_v_version_photo_id_media_id_fk" FOREIGN KEY ("version_photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_banners_v" ADD CONSTRAINT "_banners_v_version_cause_id_causes_id_fk" FOREIGN KEY ("version_cause_id") REFERENCES "public"."causes"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "banners_photo_idx" ON "banners" USING btree ("photo_id");
  CREATE INDEX "banners_cause_idx" ON "banners" USING btree ("cause_id");
  CREATE INDEX "banners_updated_at_idx" ON "banners" USING btree ("updated_at");
  CREATE INDEX "banners_created_at_idx" ON "banners" USING btree ("created_at");
  CREATE INDEX "_banners_v_parent_idx" ON "_banners_v" USING btree ("parent_id");
  CREATE INDEX "_banners_v_version_version_photo_idx" ON "_banners_v" USING btree ("version_photo_id");
  CREATE INDEX "_banners_v_version_version_cause_idx" ON "_banners_v" USING btree ("version_cause_id");
  CREATE INDEX "_banners_v_version_version_updated_at_idx" ON "_banners_v" USING btree ("version_updated_at");
  CREATE INDEX "_banners_v_version_version_created_at_idx" ON "_banners_v" USING btree ("version_created_at");
  CREATE INDEX "_banners_v_created_at_idx" ON "_banners_v" USING btree ("created_at");
  CREATE INDEX "_banners_v_updated_at_idx" ON "_banners_v" USING btree ("updated_at");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_banners_fk" FOREIGN KEY ("banners_id") REFERENCES "public"."banners"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_banners_id_idx" ON "payload_locked_documents_rels" USING btree ("banners_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "banners" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_banners_v" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "banners" CASCADE;
  DROP TABLE "_banners_v" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_banners_fk";
  
  DROP INDEX "payload_locked_documents_rels_banners_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "banners_id";
  ALTER TABLE "labels" DROP COLUMN "accessibility_previous_banner";
  ALTER TABLE "labels" DROP COLUMN "accessibility_next_banner";
  ALTER TABLE "_labels_v" DROP COLUMN "version_accessibility_previous_banner";
  ALTER TABLE "_labels_v" DROP COLUMN "version_accessibility_next_banner";`)
}
