import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-postgres'

import { lockdownPublicSchema } from '../lib/lockdown'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "page_stats" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"day" varchar NOT NULL,
  	"kind" varchar NOT NULL,
  	"key" varchar NOT NULL,
  	"views" numeric DEFAULT 0 NOT NULL
  );
  
  CREATE TABLE "stat_visitors" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"day" varchar NOT NULL,
  	"hash" varchar NOT NULL,
  	"views" numeric DEFAULT 1 NOT NULL
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "page_stats_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "stat_visitors_id" integer;
  CREATE UNIQUE INDEX "day_kind_key_idx" ON "page_stats" USING btree ("day","kind","key");
  CREATE UNIQUE INDEX "day_hash_idx" ON "stat_visitors" USING btree ("day","hash");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_page_stats_fk" FOREIGN KEY ("page_stats_id") REFERENCES "public"."page_stats"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_stat_visitors_fk" FOREIGN KEY ("stat_visitors_id") REFERENCES "public"."stat_visitors"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_page_stats_id_idx" ON "payload_locked_documents_rels" USING btree ("page_stats_id");
  CREATE INDEX "payload_locked_documents_rels_stat_visitors_id_idx" ON "payload_locked_documents_rels" USING btree ("stat_visitors_id");`)
  await lockdownPublicSchema({ db })
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "page_stats" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "stat_visitors" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "page_stats" CASCADE;
  DROP TABLE "stat_visitors" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_page_stats_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_stat_visitors_fk";
  
  DROP INDEX "payload_locked_documents_rels_page_stats_id_idx";
  DROP INDEX "payload_locked_documents_rels_stat_visitors_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "page_stats_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "stat_visitors_id";`)
}
