// Refresh live-changing source data from upstream, then `npm run build` makes the app current.
// During the 2026 World Cup, run `npm run update` (refresh + build) to pull the latest results,
// scorers and standings. For hands-off "live", schedule it (cron / CI) every few minutes.
// Run: node scripts/refresh.mjs
import { writeFileSync, mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const __dirname = dirname(fileURLToPath(import.meta.url))
const SRC = join(__dirname, '..', 'data-src')

const OF = 'https://raw.githubusercontent.com/openfootball/worldcup.json/master/2026'
const MJ = 'https://raw.githubusercontent.com/martj42/international_results/master'

// [url, local path, kind] — only overwrite when the download validates, so a flaky
// network never corrupts the committed snapshot.
const targets = [
  [`${OF}/worldcup.json`, join(SRC, '2026', 'worldcup.json'), 'json'],
  [`${OF}/worldcup.groups.json`, join(SRC, '2026', 'worldcup.groups.json'), 'json'],
  [`${OF}/worldcup.teams.json`, join(SRC, '2026', 'worldcup.teams.json'), 'json'],
  [`${OF}/worldcup.squads.json`, join(SRC, '2026', 'worldcup.squads.json'), 'json'],
  [`${MJ}/results.csv`, join(SRC, 'intl', 'results.csv'), 'csv'],
  [`${MJ}/goalscorers.csv`, join(SRC, 'intl', 'goalscorers.csv'), 'csv'],
  [`${MJ}/shootouts.csv`, join(SRC, 'intl', 'shootouts.csv'), 'csv'],
]

async function fetchText(url, tries = 3) {
  for (let t = 0; t < tries; t++) {
    try {
      const res = await fetch(url, { headers: { 'User-Agent': 'PlanetaCopa/1.0 refresh' } })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      return await res.text()
    } catch (e) {
      if (t === tries - 1) throw e
      await new Promise((r) => setTimeout(r, 500 * (t + 1)))
    }
  }
}

let ok = 0, fail = 0
for (const [url, path, kind] of targets) {
  try {
    const text = await fetchText(url)
    if (kind === 'json') JSON.parse(text)               // validate
    else if (!text.includes('\n') || text.length < 50) throw new Error('csv vazio')
    mkdirSync(dirname(path), { recursive: true })
    writeFileSync(path, text)
    ok++
    console.log(`  ✓ ${path.replace(SRC, 'data-src')}  (${(text.length / 1024).toFixed(0)} KB)`)
  } catch (e) {
    fail++
    console.log(`  ✗ ${url.split('/').pop()} — ${e.message} (mantido o snapshot anterior)`)
  }
}
console.log(`\nRefresh: ${ok} atualizados, ${fail} falharam. Rode 'npm run build' para aplicar.`)
process.exit(fail && !ok ? 1 : 0)
