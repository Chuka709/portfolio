import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-postgres'

import { lockdownPublicSchema } from '../lib/lockdown'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_pages_blocks_download_settings_animation" AS ENUM('full', 'soft', 'off');
  CREATE TYPE "public"."enum_pages_blocks_download_settings_background" AS ENUM('bg', 'surface', 'band');
  CREATE TYPE "public"."enum__pages_v_blocks_download_settings_animation" AS ENUM('full', 'soft', 'off');
  CREATE TYPE "public"."enum__pages_v_blocks_download_settings_background" AS ENUM('bg', 'surface', 'band');
  CREATE TABLE "pages_blocks_download" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"settings_animation" "enum_pages_blocks_download_settings_animation" DEFAULT 'full',
  	"settings_background" "enum_pages_blocks_download_settings_background" DEFAULT 'bg',
  	"settings_hide_on_mobile" boolean DEFAULT false,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_download_locales" (
  	"heading" varchar,
  	"text" varchar,
  	"file_id" integer,
  	"label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_download" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"settings_animation" "enum__pages_v_blocks_download_settings_animation" DEFAULT 'full',
  	"settings_background" "enum__pages_v_blocks_download_settings_background" DEFAULT 'bg',
  	"settings_hide_on_mobile" boolean DEFAULT false,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_download_locales" (
  	"heading" varchar,
  	"text" varchar,
  	"file_id" integer,
  	"label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "documents" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "documents_id" integer;
  ALTER TABLE "pages_blocks_download" ADD CONSTRAINT "pages_blocks_download_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_download_locales" ADD CONSTRAINT "pages_blocks_download_locales_file_id_documents_id_fk" FOREIGN KEY ("file_id") REFERENCES "public"."documents"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_download_locales" ADD CONSTRAINT "pages_blocks_download_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_download"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_download" ADD CONSTRAINT "_pages_v_blocks_download_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_download_locales" ADD CONSTRAINT "_pages_v_blocks_download_locales_file_id_documents_id_fk" FOREIGN KEY ("file_id") REFERENCES "public"."documents"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_download_locales" ADD CONSTRAINT "_pages_v_blocks_download_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_download"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_blocks_download_order_idx" ON "pages_blocks_download" USING btree ("_order");
  CREATE INDEX "pages_blocks_download_parent_id_idx" ON "pages_blocks_download" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_download_path_idx" ON "pages_blocks_download" USING btree ("_path");
  CREATE INDEX "pages_blocks_download_file_idx" ON "pages_blocks_download_locales" USING btree ("file_id","_locale");
  CREATE UNIQUE INDEX "pages_blocks_download_locales_locale_parent_id_unique" ON "pages_blocks_download_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_download_locales_parent_id_idx" ON "pages_blocks_download_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_download_order_idx" ON "_pages_v_blocks_download" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_download_parent_id_idx" ON "_pages_v_blocks_download" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_download_path_idx" ON "_pages_v_blocks_download" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_download_file_idx" ON "_pages_v_blocks_download_locales" USING btree ("file_id","_locale");
  CREATE UNIQUE INDEX "_pages_v_blocks_download_locales_locale_parent_id_unique" ON "_pages_v_blocks_download_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_download_locales_parent_id_idx" ON "_pages_v_blocks_download_locales" USING btree ("_parent_id");
  CREATE INDEX "documents_updated_at_idx" ON "documents" USING btree ("updated_at");
  CREATE INDEX "documents_created_at_idx" ON "documents" USING btree ("created_at");
  CREATE UNIQUE INDEX "documents_filename_idx" ON "documents" USING btree ("filename");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_documents_fk" FOREIGN KEY ("documents_id") REFERENCES "public"."documents"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_documents_id_idx" ON "payload_locked_documents_rels" USING btree ("documents_id");`)
  await lockdownPublicSchema({ db })
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages_blocks_download" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_download_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_download" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_download_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "documents" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "pages_blocks_download" CASCADE;
  DROP TABLE "pages_blocks_download_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_download" CASCADE;
  DROP TABLE "_pages_v_blocks_download_locales" CASCADE;
  DROP TABLE "documents" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_documents_fk";
  
  DROP INDEX "payload_locked_documents_rels_documents_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "documents_id";
  DROP TYPE "public"."enum_pages_blocks_download_settings_animation";
  DROP TYPE "public"."enum_pages_blocks_download_settings_background";
  DROP TYPE "public"."enum__pages_v_blocks_download_settings_animation";
  DROP TYPE "public"."enum__pages_v_blocks_download_settings_background";`)
}
