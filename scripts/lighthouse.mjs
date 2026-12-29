/**
 * Lighthouse (утас ба desktop) нийтийн гол хуудсууд дээр. CI-д `pnpm start` ажиллаж байхад:
 *   CHROME_PATH=$(which google-chrome) pnpm lighthouse
 * Дүн: test-results/lighthouse/*.json + summary.md. Босгоос доош бол exit 1.
 * Нээлт хүртэл сайт noindex тул SEO-ийн «is-crawlable» шалгалтыг тооцохгүй.
 */
import { execFile } from 'node:child_process'
import { mkdir, readFile, writeFile, appendFile } from 'node:fs/promises'
import { promisify } from 'node:util'

const run = promisify(execFile)
const base = process.env.LH_BASE_URL || 'http://localhost:3100'
const out = 'test-results/lighthouse'
const PAGES = [
  '/',
  '/work',
  '/work/nomada',
  '/notes',
  '/notes/supabase-free-tier',
  '/contact',
  '/en',
]
const PRESETS = ['mobile', 'desktop']
// Зорилт 95; утасны гүйцэтгэл CI-ийн машин дээр хэлбэлздэг тул доод босго 90.
const MIN = { performance: 90, accessibility: 95, 'best-practices': 95, seo: 95 }
const GOAL = 95

await mkdir(out, { recursive: true })
const rows = []
let failed = false

for (const preset of PRESETS) {
  for (const path of PAGES) {
    const name = `${preset}-${path === '/' ? 'home' : path.slice(1).replaceAll('/', '-')}`
    const file = `${out}/${name}.json`
    const args = [
      `${base}${path}`,
      '--quiet',
      '--output=json',
      `--output-path=${file}`,
      '--only-categories=performance,accessibility,best-practices,seo',
      '--skip-audits=is-crawlable',
      '--chrome-flags=--headless=new --no-sandbox',
    ]
    if (preset === 'desktop') args.push('--preset=desktop')
    // Lighthouse заримдаа trace бичиж чадахгүй (NO_NAVSTART) — 2 удаа дахин оролдоно.
    for (let attempt = 1; ; attempt++) {
      try {
        await run('pnpm', ['exec', 'lighthouse', ...args], { maxBuffer: 64 * 1024 * 1024 })
        break
      } catch (e) {
        if (attempt >= 3) throw e
        console.log(
          `  ${name}: дахин оролдож байна (${String(e.stderr ?? e)
            .trim()
            .slice(0, 120)})`,
        )
      }
    }
    const lhr = JSON.parse(await readFile(file, 'utf8'))
    const score = (k) => Math.round((lhr.categories[k]?.score ?? 0) * 100)
    const a = lhr.audits
    const row = {
      name,
      ...Object.fromEntries(Object.keys(MIN).map((k) => [k, score(k)])),
      lcp: a['largest-contentful-paint']?.displayValue,
      cls: a['cumulative-layout-shift']?.displayValue,
      tbt: a['total-blocking-time']?.displayValue,
    }
    const bad = Object.entries(MIN).filter(([k, min]) => row[k] < min)
    if (bad.length) failed = true
    // 100-аас доош бол аль шалгалт оноо хассаныг тэмдэглэнэ (засах зорилгоор).
    if (Object.keys(MIN).some((k) => row[k] < 100)) {
      const failing = Object.values(a)
        .filter((x) => x.score !== null && x.score < 0.9 && x.scoreDisplayMode !== 'informative')
        .map((x) => `${x.id} (${x.displayValue ?? x.score})`)
      row.note = failing.slice(0, 8).join(', ')
      // Нарийвчилсан: аль элемент, ямар консолын алдаа.
      for (const id of ['errors-in-console', 'label-content-name-mismatch', 'redirects']) {
        const items = a[id]?.score !== null && a[id]?.score < 1 ? (a[id].details?.items ?? []) : []
        for (const it of items.slice(0, 3))
          console.log(
            `  ${name} ${id}:`,
            JSON.stringify(it.node?.snippet ?? it.description ?? it.url ?? it).slice(0, 300),
          )
      }
    }
    rows.push(row)
    console.log(JSON.stringify(row))
  }
}

const head =
  '| Хуудас | Гүйцэтгэл | Хүртээмж | Шилдэг практик | SEO | LCP | CLS | TBT |\n|---|---|---|---|---|---|---|---|'
const mark = (v) => (v >= GOAL ? `${v}` : `**${v}**`)
const md = [
  '## Lighthouse',
  head,
  ...rows.map(
    (r) =>
      `| ${r.name} | ${mark(r.performance)} | ${mark(r.accessibility)} | ${mark(r['best-practices'])} | ${mark(r.seo)} | ${r.lcp} | ${r.cls} | ${r.tbt} |`,
  ),
  '',
  ...rows.filter((r) => r.note).map((r) => `- ${r.name}: ${r.note}`),
].join('\n')
await writeFile(`${out}/summary.md`, md)
if (process.env.GITHUB_STEP_SUMMARY) await appendFile(process.env.GITHUB_STEP_SUMMARY, md + '\n')
console.log(md)
if (failed) process.exit(1)
