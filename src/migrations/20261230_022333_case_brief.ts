import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-postgres'

import { lockdownPublicSchema } from '../lib/lockdown'

/** Кейсийн товч мөр (Хэнд / Юу шийдсэн / Миний хэсэг): хоосон байж болох, хэл тус бүрт. */

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "projects_locales" ADD COLUMN "brief_audience" varchar;
  ALTER TABLE "projects_locales" ADD COLUMN "brief_solved" varchar;
  ALTER TABLE "projects_locales" ADD COLUMN "brief_my_part" varchar;
  ALTER TABLE "_projects_v_locales" ADD COLUMN "version_brief_audience" varchar;
  ALTER TABLE "_projects_v_locales" ADD COLUMN "version_brief_solved" varchar;
  ALTER TABLE "_projects_v_locales" ADD COLUMN "version_brief_my_part" varchar;`)
  await lockdownPublicSchema({ db })
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "projects_locales" DROP COLUMN "brief_audience";
  ALTER TABLE "projects_locales" DROP COLUMN "brief_solved";
  ALTER TABLE "projects_locales" DROP COLUMN "brief_my_part";
  ALTER TABLE "_projects_v_locales" DROP COLUMN "version_brief_audience";
  ALTER TABLE "_projects_v_locales" DROP COLUMN "version_brief_solved";
  ALTER TABLE "_projects_v_locales" DROP COLUMN "version_brief_my_part";`)
}
