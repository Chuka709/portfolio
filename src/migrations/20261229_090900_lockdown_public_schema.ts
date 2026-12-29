import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres'

import { lockdownPublicSchema } from '../lib/lockdown'

export async function up(args: MigrateUpArgs): Promise<void> {
  await lockdownPublicSchema(args)
}

export async function down(_args: MigrateDownArgs): Promise<void> {
  // Аюулгүй байдлын тохиргоог буцааж сулруулахгүй.
}
