import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-postgres'

import { lockdownPublicSchema } from '../lib/lockdown'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages" ADD COLUMN "publish_en" boolean DEFAULT false;
  ALTER TABLE "_pages_v" ADD COLUMN "version_publish_en" boolean DEFAULT false;
  ALTER TABLE "projects" ADD COLUMN "publish_en" boolean DEFAULT false;
  ALTER TABLE "_projects_v" ADD COLUMN "version_publish_en" boolean DEFAULT false;
  ALTER TABLE "posts" ADD COLUMN "publish_en" boolean DEFAULT false;
  ALTER TABLE "_posts_v" ADD COLUMN "version_publish_en" boolean DEFAULT false;`)

  // Одоо англи орчуулгатай (англи нэр, төсөлд мөн товч тайлбартай) баримт англид харагдсаар
  // байхаар «Англиар нийтлэх»-ийг асаана. Хувилбар бүрт өөрийн англи текстээр.
  await db.execute(sql`
  UPDATE "projects" p SET "publish_en" = true WHERE EXISTS (
    SELECT 1 FROM "projects_locales" l WHERE l."_parent_id" = p."id" AND l."_locale" = 'en'
      AND coalesce(btrim(l."title"), '') <> '' AND coalesce(btrim(l."summary"), '') <> '');
  UPDATE "_projects_v" v SET "version_publish_en" = true WHERE EXISTS (
    SELECT 1 FROM "_projects_v_locales" l WHERE l."_parent_id" = v."id" AND l."_locale" = 'en'
      AND coalesce(btrim(l."version_title"), '') <> '' AND coalesce(btrim(l."version_summary"), '') <> '');
  UPDATE "posts" p SET "publish_en" = true WHERE EXISTS (
    SELECT 1 FROM "posts_locales" l WHERE l."_parent_id" = p."id" AND l."_locale" = 'en'
      AND coalesce(btrim(l."title"), '') <> '');
  UPDATE "_posts_v" v SET "version_publish_en" = true WHERE EXISTS (
    SELECT 1 FROM "_posts_v_locales" l WHERE l."_parent_id" = v."id" AND l."_locale" = 'en'
      AND coalesce(btrim(l."version_title"), '') <> '');
  UPDATE "pages" p SET "publish_en" = true WHERE EXISTS (
    SELECT 1 FROM "pages_locales" l WHERE l."_parent_id" = p."id" AND l."_locale" = 'en'
      AND coalesce(btrim(l."title"), '') <> '');
  UPDATE "_pages_v" v SET "version_publish_en" = true WHERE EXISTS (
    SELECT 1 FROM "_pages_v_locales" l WHERE l."_parent_id" = v."id" AND l."_locale" = 'en'
      AND coalesce(btrim(l."version_title"), '') <> '');`)
  await lockdownPublicSchema({ db })
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages" DROP COLUMN "publish_en";
  ALTER TABLE "_pages_v" DROP COLUMN "version_publish_en";
  ALTER TABLE "projects" DROP COLUMN "publish_en";
  ALTER TABLE "_projects_v" DROP COLUMN "version_publish_en";
  ALTER TABLE "posts" DROP COLUMN "publish_en";
  ALTER TABLE "_posts_v" DROP COLUMN "version_publish_en";`)
}
