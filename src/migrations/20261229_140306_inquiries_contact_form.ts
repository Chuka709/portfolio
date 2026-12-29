import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-postgres'

import { lockdownPublicSchema } from '../lib/lockdown'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "inquiries" ALTER COLUMN "intent" SET DATA TYPE text;
  UPDATE "inquiries" SET "intent" = 'hi' WHERE "intent" = 'other';
  DROP TYPE "public"."enum_inquiries_intent";
  CREATE TYPE "public"."enum_inquiries_intent" AS ENUM('job', 'project', 'partner', 'hi');
  ALTER TABLE "inquiries" ALTER COLUMN "intent" SET DATA TYPE "public"."enum_inquiries_intent" USING "intent"::"public"."enum_inquiries_intent";
  ALTER TABLE "inquiries" ADD COLUMN "ip_hash" varchar;
  CREATE INDEX "inquiries_ip_hash_idx" ON "inquiries" USING btree ("ip_hash");`)
  await lockdownPublicSchema({ db })
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "inquiries" ALTER COLUMN "intent" SET DATA TYPE text;
  UPDATE "inquiries" SET "intent" = 'other' WHERE "intent" IN ('partner', 'hi');
  DROP TYPE "public"."enum_inquiries_intent";
  CREATE TYPE "public"."enum_inquiries_intent" AS ENUM('project', 'job', 'other');
  ALTER TABLE "inquiries" ALTER COLUMN "intent" SET DATA TYPE "public"."enum_inquiries_intent" USING "intent"::"public"."enum_inquiries_intent";
  DROP INDEX "inquiries_ip_hash_idx";
  ALTER TABLE "inquiries" DROP COLUMN "ip_hash";`)
}
