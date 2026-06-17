// One-time enrichment: fetch Wikipedia summaries (photo + bio) for 2026 squad
// players and World Cup 2026 stadiums. Results are CACHED in data-src/wiki/ (committed),
// so the regular build never needs network. Re-run to refresh: node scripts/fetch-wiki.mjs
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const __dirname = dirname(fileURLToPath(import.meta.url))
const DATA = join(__dirname, '..', 'src', 'data')
const CACHE = join(__dirname, '..', 'data-src', 'wiki')
if (!existsSync(CACHE)) mkdirSync(CACHE, { recursive: true })

const UA = 'PlanetaCopa/1.0 (open-data football history; contact: build script)'
const wc = JSON.parse(readFileSync(join(DATA, 'wc2026.json'), 'utf8'))

const loadCache = (f) => (existsSync(join(CACHE, f)) ? JSON.parse(readFileSync(join(CACHE, f), 'utf8')) : {})
const saveCache = (f, o) => writeFileSync(join(CACHE, f), JSON.stringify(o, null, 0))

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
async function summary(title, tries = 3) {
  const enc = encodeURIComponent(title.replace(/ /g, '_'))
  const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${enc}?redirect=true`
  for (let t = 0; t < tries; t++) {
    try {
      const res = await fetch(url, { headers: { 'User-Agent': UA, accept: 'application/json' } })
      if (res.status === 404) return { miss: true }
      if (res.status === 429 || res.status >= 500) { await sleep(400 * (t + 1)); continue }
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      return res.json()
    } catch (e) {
      if (t === tries - 1) throw e
      await sleep(300 * (t + 1))
    }
  }
  throw new Error('retries exhausted')
}

const slim = (j) => ({
  title: j.title,
  descr: j.description || '',
  extract: j.extract || '',
  thumb: j.thumbnail?.source || null,
  image: j.originalimage?.source || null,
  url: j.content_urls?.desktop?.page || null,
})

const isFootballer = (j) => {
  const t = `${j.description || ''} ${j.extract || ''}`.toLowerCase()
  return /football|soccer|footballer/.test(t)
}
const isVenue = (j) => {
  const t = `${j.description || ''} ${j.extract || ''}`.toLowerCase()
  return /stadium|arena|ground|venue|multi-purpose|football|soccer/.test(t)
}

// simple concurrency pool
async function pool(items, n, worker) {
  let i = 0, done = 0
  const total = items.length
  async function run() {
    while (i < items.length) {
      const idx = i++
      try { await worker(items[idx], idx) } catch (e) { /* leave uncached -> retry next run */ }
      done++
      if (done % 50 === 0 || done === total) process.stdout.write(`\r  ${done}/${total}   `)
    }
  }
  await Promise.all(Array.from({ length: n }, run))
  process.stdout.write('\n')
}

/* ---------------- players ---------------- */
const playerCache = loadCache('players.json')
const allPlayers = []
for (const sq of wc.squads) for (const p of sq.players) allPlayers.push({ name: p.name, team: sq.team })
const todo = allPlayers.filter((p) => !(p.name in playerCache))
console.log(`Players: ${allPlayers.length} total, ${todo.length} to fetch (rest cached)`)
await pool(todo, 2, async (p) => {
  const j = await summary(p.name)
  if (j.miss || j.type === 'disambiguation' || !isFootballer(j)) { playerCache[p.name] = null; return }
  playerCache[p.name] = slim(j)
})
saveCache('players.json', playerCache)
const withPhoto = Object.values(playerCache).filter((v) => v && v.thumb).length
const withBio = Object.values(playerCache).filter((v) => v && v.extract).length
console.log(`  cached ${Object.keys(playerCache).length} · ${withPhoto} com foto · ${withBio} com bio`)

/* ---------------- stadiums ---------------- */
const stadCache = loadCache('stadiums.json')
const stadTodo = wc.stadiums.filter((s) => !(s.name in stadCache))
console.log(`Stadiums: ${wc.stadiums.length} total, ${stadTodo.length} to fetch`)
await pool(stadTodo, 2, async (s) => {
  // try "<name>" then "<name> (city)" style disambiguation
  let j = await summary(s.name)
  if (j.miss || j.type === 'disambiguation' || !isVenue(j)) j = await summary(`${s.name} (stadium)`)
  if (j.miss || j.type === 'disambiguation' || !isVenue(j)) { stadCache[s.name] = null; return }
  stadCache[s.name] = slim(j)
})
saveCache('stadiums.json', stadCache)
const stadPhoto = Object.values(stadCache).filter((v) => v && v.thumb).length
console.log(`  cached ${Object.keys(stadCache).length} · ${stadPhoto} com foto`)
console.log('\nDone.')
