import { sql } from '@payloadcms/db-postgres'
import type { MigrateUpArgs } from '@payloadcms/db-postgres'

/**
 * Supabase-ийн Data API (PostgREST) нь anon, authenticated үүргээр public схемд хүрдэг.
 * Payload нь postgres (эзэмшигч) эрхээр шууд холбогдож, RLS-ийг алгасдаг.
 * Иймд public схемийн бүх хүснэгтэд RLS асааж (бодлогогүй = бүгдийг хориглоно),
 * anon/authenticated-ээс бүх эрхийг хасна. Ирээдүйн хүснэгтэд ч эрх олгогдохгүй.
 * Локал Postgres-д эдгээр үүрэг байхгүй бол зөвхөн RLS-ийг асаана.
 *
 * Шинэ migration бүрийн төгсгөлд `await lockdownPublicSchema(args)` гэж дуудна.
 */
export async function lockdownPublicSchema({ db }: Pick<MigrateUpArgs, 'db'>): Promise<void> {
  await db.execute(sql`
    DO $$
    DECLARE
      t record;
      r text;
    BEGIN
      FOR t IN SELECT tablename FROM pg_tables WHERE schemaname = 'public' LOOP
        EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t.tablename);
      END LOOP;

      FOREACH r IN ARRAY ARRAY['anon', 'authenticated'] LOOP
        IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = r) THEN
          EXECUTE format('REVOKE ALL ON ALL TABLES IN SCHEMA public FROM %I', r);
          EXECUTE format('REVOKE ALL ON ALL SEQUENCES IN SCHEMA public FROM %I', r);
          EXECUTE format('REVOKE ALL ON ALL FUNCTIONS IN SCHEMA public FROM %I', r);
          EXECUTE format('ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON TABLES FROM %I', r);
          EXECUTE format('ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON SEQUENCES FROM %I', r);
          EXECUTE format('ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON FUNCTIONS FROM %I', r);
        END IF;
      END LOOP;
    END
    $$;
  `)
}
