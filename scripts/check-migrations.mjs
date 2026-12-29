// Схем өөрчлөгдсөн ч migration бичээгүй бол CI унана.
import { execSync } from 'node:child_process'
import { readdirSync, rmSync } from 'node:fs'

const dir = 'src/migrations'
const before = new Set(readdirSync(dir))
execSync('pnpm -s payload migrate:create schema-drift --skip-empty', { stdio: 'inherit' })
const added = readdirSync(dir).filter((f) => !before.has(f))
if (added.length > 0) {
  for (const f of added) rmSync(`${dir}/${f}`)
  execSync('git checkout -- src/migrations/index.ts', { stdio: 'ignore' })
  console.error(
    `Migration дутуу байна. "pnpm migrate:create <нэр>" ажиллуулна уу. (${added.join(', ')})`,
  )
  process.exit(1)
}
console.log('Migration схемтэй таарч байна.')
