import * as migration_20261229_090748_initial from './20261229_090748_initial'
import * as migration_20261229_090900_lockdown_public_schema from './20261229_090900_lockdown_public_schema'

export const migrations = [
  {
    up: migration_20261229_090748_initial.up,
    down: migration_20261229_090748_initial.down,
    name: '20261229_090748_initial',
  },
  {
    up: migration_20261229_090900_lockdown_public_schema.up,
    down: migration_20261229_090900_lockdown_public_schema.down,
    name: '20261229_090900_lockdown_public_schema',
  },
]
