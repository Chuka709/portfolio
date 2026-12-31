import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-postgres'

import { lockdownPublicSchema } from '../lib/lockdown'

/** Төслийн «Үр дүн» мөр бүрт эх сурвалж (заавал биш, хэлнээс үл хамаарна). */

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "projects_results" ADD COLUMN "source" varchar;
  ALTER TABLE "_projects_v_version_results" ADD COLUMN "source" varchar;`)
  await lockdownPublicSchema({ db })
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "projects_results" DROP COLUMN "source";
  ALTER TABLE "_projects_v_version_results" DROP COLUMN "source";`)
}
