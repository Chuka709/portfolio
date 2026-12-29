import { sql } from '@payloadcms/db-postgres'
import type { Payload } from 'payload'
import { beforeAll, describe, expect, it } from 'vitest'

import { getTestPayload } from './helpers'

let payload: Payload

type Row = Record<string, unknown>
const rows = async (query: ReturnType<typeof sql>): Promise<Row[]> => {
  const result = (await payload.db.drizzle.execute(query)) as unknown as { rows: Row[] }
  return result.rows
}

describe('Supabase-ийн Data API хаалттай', () => {
  beforeAll(async () => {
    payload = await getTestPayload()
  })

  it('public схемийн бүх хүснэгтэд RLS асаалттай', async () => {
    const missing = await rows(
      sql`SELECT tablename FROM pg_tables WHERE schemaname = 'public' AND NOT rowsecurity`,
    )
    expect(missing.map((r) => r.tablename)).toEqual([])
  })

  it('anon, authenticated үүрэгт хүснэгтийн эрх байхгүй', async () => {
    const grants = await rows(sql`
      SELECT grantee, table_name, privilege_type FROM information_schema.role_table_grants
      WHERE table_schema = 'public' AND grantee IN ('anon', 'authenticated')`)
    expect(grants).toEqual([])
  })
})
