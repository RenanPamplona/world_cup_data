import editions from '../data/editions.json'
import matches from '../data/matches.json'
import countries from '../data/countries.json'
import scorers from '../data/scorers.json'
import wc2026 from '../data/wc2026.json'
import records from '../data/records.json'
import summary from '../data/summary.json'
import players from '../data/players.json'
import intlIndex from '../data/intlIndex.json'
import intlSummary from '../data/intlSummary.json'
import { ptName } from './names'

export { editions, matches, countries, scorers, wc2026, records, summary, players, intlIndex, intlSummary }

/* ---------- lookups ---------- */
const countryByName = new Map(countries.map((c) => [c.name, c]))
const teamFlag2026 = new Map(wc2026.teams.map((t) => [t.name, t.flag]))
const editionByYear = new Map(editions.map((e) => [e.year, e]))

export const getCountry = (name) => countryByName.get(name)
export const getEdition = (year) => editionByYear.get(Number(year))
export const flagOf = (name) => countryByName.get(name)?.flag || teamFlag2026.get(name) || '🏳️'
export const isRealCountry = (name) => countryByName.has(name) || teamFlag2026.has(name)

export const CONFED = {
  UEFA: { label: 'UEFA', color: '#38bdf8' },
  CONMEBOL: { label: 'CONMEBOL', color: '#34d399' },
  CONCACAF: { label: 'CONCACAF', color: '#a78bfa' },
  CAF: { label: 'CAF', color: '#fb923c' },
  AFC: { label: 'AFC', color: '#fb7185' },
  OFC: { label: 'OFC', color: '#2dd4bf' },
}
export const confedColor = (c) => CONFED[c]?.color || '#94a3b8'

export const TIER_COLOR = {
  1: '#ffc83d', 2: '#cbd5e1', 3: '#d99655', 4: '#7c93b8',
  5: '#38bdf8', 6: '#34d399', 7: '#94a3b8', 8: '#64748b',
}

/* ---------- match selectors ---------- */
export const matchesOfYear = (year) => matches.filter((m) => m.y === Number(year))
export const matchesOfCountry = (name) =>
  matches.filter((m) => (m.t1 === name || m.t2 === name)).sort((a, b) => (a.date || '').localeCompare(b.date || ''))

export const scoreLine = (m) => {
  if (!m.ft) return null
  if (m.p) return `${m.ft[0]}–${m.ft[1]} (${m.p[0]}–${m.p[1]} pen)`
  if (m.et) return `${m.et[0]}–${m.et[1]} a.p.`
  return `${m.ft[0]}–${m.ft[1]}`
}
// decisive [a,b] (penalties resolve)
export const decisive = (m) => m.p || m.et || m.ft || null
export const winnerName = (m) => {
  const d = decisive(m)
  if (!d) return null
  if (d[0] === d[1]) return null
  return d[0] > d[1] ? m.t1 : m.t2
}

/* ---------- head to head ---------- */
export function headToHead(a, b) {
  const ms = matches
    .filter((m) => m.ft && ((m.t1 === a && m.t2 === b) || (m.t1 === b && m.t2 === a)))
    .sort((x, y) => (x.date || '').localeCompare(y.date || ''))
  const agg = { games: ms.length, aWins: 0, bWins: 0, draws: 0, aGoals: 0, bGoals: 0 }
  for (const m of ms) {
    const s = m.et || m.ft
    const [g1, g2] = s
    const aIs1 = m.t1 === a
    const aG = aIs1 ? g1 : g2
    const bG = aIs1 ? g2 : g1
    agg.aGoals += aG; agg.bGoals += bG
    // result by penalties if applicable
    const d = m.p || s
    const aDec = aIs1 ? d[0] : d[1]
    const bDec = aIs1 ? d[1] : d[0]
    if (aDec > bDec) agg.aWins++
    else if (aDec < bDec) agg.bWins++
    else agg.draws++
  }
  return { matches: ms, ...agg }
}

/* ---------- group standings for an edition ---------- */
export function groupStandings(year) {
  const ms = matchesOfYear(year).filter((m) => m.stage === 'group' && m.grp && m.r1 && m.r2)
  const groups = {}
  for (const m of ms) {
    const g = (groups[m.grp] ||= {})
    const row = (name) => (g[name] ||= { name, P: 0, W: 0, D: 0, L: 0, GF: 0, GA: 0, Pts: 0 })
    if (!m.ft) { row(m.t1); row(m.t2); continue }
    const [a, b] = m.ft
    const r1 = row(m.t1); const r2 = row(m.t2)
    r1.P++; r2.P++; r1.GF += a; r1.GA += b; r2.GF += b; r2.GA += a
    if (a > b) { r1.W++; r2.L++; r1.Pts += 3 }
    else if (a < b) { r2.W++; r1.L++; r2.Pts += 3 }
    else { r1.D++; r2.D++; r1.Pts++; r2.Pts++ }
  }
  return Object.entries(groups)
    .map(([name, rows]) => ({
      name,
      rows: Object.values(rows).sort((x, y) => y.Pts - x.Pts || (y.GF - y.GA) - (x.GF - x.GA) || y.GF - x.GF || x.name.localeCompare(y.name)),
    }))
    .sort((a, b) => a.name.localeCompare(b.name))
}

/* ---------- knockout bracket for an edition ---------- */
export function knockout(year) {
  const ms = matchesOfYear(year).filter((m) => m.sOrd >= 45)
  const byStage = {}
  for (const m of ms) (byStage[m.stage] ||= []).push(m)
  const order = ['first_round', 'r32', 'r16', 'quarter', 'semi', 'final_round', 'third_place', 'final']
  return order
    .filter((s) => byStage[s])
    .map((s) => ({
      stage: s,
      label: byStage[s][0].sLabel,
      matches: byStage[s].sort((a, b) => (a.date || '').localeCompare(b.date || '')),
    }))
}
export const hasKnockout = (year) => matchesOfYear(year).some((m) => m.sOrd >= 45)

/* ---------- 2026 helpers ---------- */
export const squad2026 = (team) => wc2026.squads.find((s) => s.team === team)
export const team2026 = (name) => wc2026.teams.find((t) => t.name === name)

/* ---------- international (all national-team matches, 1872+) ---------- */
// Reconcile WC canonical names <-> intl dataset names where they diverge.
const WC_TO_INTL = {
  'Bosnia & Herzegovina': 'Bosnia and Herzegovina',
}
const INTL_TO_WC = Object.fromEntries(Object.entries(WC_TO_INTL).map(([k, v]) => [v, k]))

const intlByName = new Map(intlIndex.map((c) => [c.name, c]))

// intl index entry for a WC-canonical country name (null if no intl series exists)
export const intlInfo = (wcName) => intlByName.get(WC_TO_INTL[wcName] || wcName) || null
export const hasIntl = (wcName) => !!intlInfo(wcName)
export const intlSlugOf = (wcName) => intlInfo(wcName)?.slug || null

// for an intl dataset name (opponent), the iso2 (for flags) and a linkable WC page name
export const intlIso = (intlName) => intlByName.get(intlName)?.iso?.toLowerCase() || ''
export const intlToWcName = (intlName) => {
  if (INTL_TO_WC[intlName]) return INTL_TO_WC[intlName]
  return countryByName.has(intlName) ? intlName : null
}

// fetch a per-country intl file (runtime; not bundled). Returns parsed JSON or null.
const intlCache = new Map()
export async function loadIntlCountry(wcName) {
  const slug = intlSlugOf(wcName)
  if (!slug) return null
  if (intlCache.has(slug)) return intlCache.get(slug)
  const base = (import.meta.env && import.meta.env.BASE_URL) || '/'
  const p = fetch(`${base}intl/${slug}.json`).then((r) => (r.ok ? r.json() : null)).catch(() => null)
  intlCache.set(slug, p)
  return p
}

// 2026 player photos/bios (Wikipedia), fetched once on demand. Map: name -> {thumb,image,descr,extract,url}
let players2026Promise = null
export function loadPlayers2026() {
  if (players2026Promise) return players2026Promise
  const base = (import.meta.env && import.meta.env.BASE_URL) || '/'
  players2026Promise = fetch(`${base}players2026.json`).then((r) => (r.ok ? r.json() : {})).catch(() => ({}))
  return players2026Promise
}

export const TOUR_CAT = {
  wc: { label: 'Copa do Mundo', color: '#c99a14' },
  qual: { label: 'Eliminatórias', color: '#199a59' },
  continental: { label: 'Continentais', color: '#e02b1d' },
  friendly: { label: 'Amistosos', color: '#756a4d' },
  other: { label: 'Outros', color: '#b3a886' },
}

/* ---------- slug helper (shared) ---------- */
export const slugify = (s) =>
  (s || '')
    .normalize('NFD').replace(/\p{Diacritic}/gu, '')
    .toLowerCase().trim()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')

/* ---------- champions / editions panorama ---------- */
const completedEditions = editions.filter((e) => e.complete && e.podium?.champion)

// [{ name, ptName(en key), titles, years }] sorted by titles desc — West Germany already folded into Germany upstream
export function champions() {
  const tally = new Map()
  for (const e of completedEditions) {
    const n = e.podium.champion
    const cur = tally.get(n) || { name: n, titles: 0, years: [] }
    cur.titles++; cur.years.push(e.year)
    tally.set(n, cur)
  }
  return [...tally.values()].sort((a, b) => b.titles - a.titles || a.years[0] - b.years[0])
}

// chronological [{ year, champion, runnerUp, host }] for the champions ribbon
export function championsByYear() {
  return completedEditions
    .map((e) => ({ year: e.year, champion: e.podium.champion, runnerUp: e.podium.runnerUp, host: e.hostLabel }))
    .sort((a, b) => a.year - b.year)
}

// goals-per-edition curve: [{ year, avg, total, matches, host, champion }]
export function goalsPerEdition() {
  return completedEditions
    .map((e) => ({
      year: e.year, avg: e.avgGoals, total: e.totalGoals, matches: e.totalMatches,
      host: e.hostLabel, champion: e.podium.champion,
    }))
    .sort((a, b) => a.year - b.year)
}

// the champion's run in a given edition: [{ champion, matches: [...] }]
export function championPath(year) {
  const e = getEdition(year)
  const champ = e?.podium?.champion
  if (!champ) return null
  const ms = matchesOfYear(year)
    .filter((m) => m.t1 === champ || m.t2 === champ)
    .sort((a, b) => a.sOrd - b.sOrd || (a.date || '').localeCompare(b.date || ''))
  return { champion: champ, host: e.hostLabel, matches: ms }
}

// heatmap país × edição: { years, rows: [{ name, code, titles, apps, cells: { [year]: rank } }] }
export function heatmapMatrix({ minApps = 6 } = {}) {
  const years = editions.map((e) => e.year).sort((a, b) => a - b)
  const rows = countries
    .filter((c) => c.appearancesCount >= minApps)
    .map((c) => ({
      name: c.name, code: c.code, titles: c.titlesCount, apps: c.appearancesCount,
      cells: Object.fromEntries(c.finishes.map((f) => [f.year, f.rank])),
    }))
    .sort((a, b) => b.titles - a.titles || b.apps - a.apps || a.name.localeCompare(b.name))
  return { years, rows }
}

// finishing ranks for a country, for sparklines: [{ year, rank }]
export const countrySparkData = (name) => getCountry(name)?.finishes?.map((f) => ({ year: f.year, rank: f.rank })) || []

/* ---------- global search index ---------- */
let _searchIndex = null
export function searchIndex() {
  if (_searchIndex) return _searchIndex
  const items = []
  for (const c of countries) {
    items.push({
      type: 'selecao', label: ptName(c.name), sub: c.titlesCount ? `${c.titlesCount}× campeão` : `${c.appearancesCount} Copas`,
      to: `/selecao/${encodeURIComponent(c.name)}`, iso: (c.code || '').toLowerCase(), key: c.name,
    })
  }
  for (const p of players) {
    items.push({
      type: 'jogador', label: p.name, sub: `${ptName(p.team)} · ${p.goals} gols`,
      to: `/jogadores?q=${encodeURIComponent(p.name)}`, iso: (p.iso || '').toLowerCase(), key: p.name,
    })
  }
  for (const e of editions) {
    items.push({
      type: 'edicao', label: `Copa ${e.year}`, sub: e.podium?.champion ? `Campeão: ${ptName(e.podium.champion)}` : `${e.hostLabel}`,
      to: `/edicao/${e.year}`, key: String(e.year),
    })
  }
  _searchIndex = items
  return items
}

/* ---------- stadium / venue index (all editions) ---------- */
let _stadiumIndex = null
function parseGround(g) {
  // "Wembley Stadium, London" -> { name, city }; "Mexico City" -> { name:'', city:'Mexico City' }
  const parts = (g || '').split(',').map((s) => s.trim()).filter(Boolean)
  if (parts.length >= 2) return { name: parts.slice(0, -1).join(', '), city: parts[parts.length - 1] }
  return { name: '', city: parts[0] || g || '—' }
}
export function stadiumIndex() {
  if (_stadiumIndex) return _stadiumIndex
  const map = new Map()
  for (const m of matches) {
    if (!m.ground) continue
    const slug = slugify(m.ground)
    const cur = map.get(slug) || {
      slug, ground: m.ground, ...parseGround(m.ground),
      matches: 0, goals: 0, finals: 0, years: new Set(), hosts: new Set(),
    }
    cur.matches++
    if (m.ft) cur.goals += (m.et || m.ft)[0] + (m.et || m.ft)[1]
    if (m.stage === 'final') cur.finals++
    cur.years.add(m.y)
    map.set(slug, cur)
  }
  _stadiumIndex = [...map.values()]
    .map((s) => ({ ...s, years: [...s.years].sort((a, b) => a - b), firstYear: Math.min(...s.years), lastYear: Math.max(...s.years) }))
    .sort((a, b) => b.matches - a.matches || a.city.localeCompare(b.city))
  return _stadiumIndex
}
export const getStadium = (slug) => stadiumIndex().find((s) => s.slug === slug) || null
export const matchesAtStadium = (slug) => matches.filter((m) => m.ground && slugify(m.ground) === slug)
  .sort((a, b) => (b.date || '').localeCompare(a.date || ''))

/* ---------- 2026 knockout bracket resolver + simulator engine ----------
   Slot codes in raw1/raw2: "1A"/"2A" (group winner/runner-up), "3A/B/C/.." (a best
   third-placed team from one of the listed groups), "W74" (winner of match 74),
   "L101" (loser). Resolves what current results allow; the rest stay labelled
   placeholders. `picks` ({ [num]: 'team1'|'team2' }) overrides winners for the simulator. */
const KO_ORDER = ['r32', 'r16', 'quarter', 'semi', 'third_place', 'final']

function groupRows2026() {
  const g = {}
  for (const grp of groupStandings(2026)) g[grp.name.replace(/^Group\s+/i, '')] = grp.rows
  return g
}
function groupComplete2026(letter, rowsByGroup) {
  // a 48-team group has 4 teams / 6 matches; complete when every team played 3
  const rows = rowsByGroup[letter]
  return !!rows && rows.length >= 4 && rows.every((r) => r.P >= 3)
}

export function resolveBracket2026(picks = {}) {
  const rowsByGroup = groupRows2026()
  const ko = matches.filter((m) => m.y === 2026 && m.num != null && KO_ORDER.includes(m.stage))
  const resolved = new Map() // num -> { t1, t2, winner, loser }  (names or null)

  // best third-placed teams, ranked, assigned greedily to "3..." slots in match-number order
  const thirds = Object.entries(rowsByGroup)
    .filter(([letter]) => groupComplete2026(letter, rowsByGroup))
    .map(([letter, rows]) => ({ letter, ...rows[2] }))
    .filter((t) => t && t.name)
    .sort((a, b) => b.Pts - a.Pts || (b.GF - b.GA) - (a.GF - a.GA) || b.GF - a.GF)
  const usedThirds = new Set()

  const resolveSlot = (code) => {
    if (!code) return { name: null, label: code, real: false }
    const grpPos = /^([12])([A-L])$/.exec(code)
    if (grpPos) {
      const pos = +grpPos[1], letter = grpPos[2]
      const row = rowsByGroup[letter]?.[pos - 1]
      const complete = groupComplete2026(letter, rowsByGroup)
      // resolve from current standings; if the group hasn't finished it's a projection
      if (row && (complete || row.P > 0)) return { name: row.name, label: code, real: complete, projected: !complete }
      return { name: null, label: `${pos}º Grupo ${letter}`, real: false }
    }
    const third = /^3([A-L/]+)$/.exec(code)
    if (third) {
      const eligible = new Set(third[1].split('/'))
      const pick = thirds.find((t) => eligible.has(t.letter) && !usedThirds.has(t.letter))
      if (pick) { usedThirds.add(pick.letter); return { name: pick.name, label: code, real: true } }
      return { name: null, label: '3º melhor', real: false }
    }
    const wl = /^([WL])(\d+)$/.exec(code)
    if (wl) {
      const src = resolved.get(+wl[2])
      const name = wl[1] === 'W' ? src?.winner : src?.loser
      return { name: name || null, label: `${wl[1] === 'W' ? 'Vencedor' : 'Perdedor'} #${wl[2]}`, real: !!name }
    }
    // already a real team name from upstream data
    return { name: code, label: code, real: isRealCountry(code) }
  }

  const rounds = []
  for (const stage of KO_ORDER) {
    const stMatches = ko.filter((m) => m.stage === stage).sort((a, b) => a.num - b.num)
    if (!stMatches.length) continue
    const out = []
    for (const m of stMatches) {
      // prefer the actual upstream team name if the slot was already filled (real flag), else resolve the code
      const t1 = m.r1 ? { name: m.t1, label: m.t1, real: true } : resolveSlot(m.raw1)
      const t2 = m.r2 ? { name: m.t2, label: m.t2, real: true } : resolveSlot(m.raw2)
      const played = !!m.ft
      let winnerSide = picks[m.num] || null
      if (!winnerSide && played) winnerSide = winnerName(m) === m.t1 ? 'team1' : winnerName(m) === m.t2 ? 'team2' : null
      const winName = winnerSide === 'team1' ? t1.name : winnerSide === 'team2' ? t2.name : null
      const loseName = winnerSide === 'team1' ? t2.name : winnerSide === 'team2' ? t1.name : null
      resolved.set(m.num, { t1: t1.name, t2: t2.name, winner: winName, loser: loseName })
      out.push({
        num: m.num, stage, label: m.sLabel, date: m.date, time: m.time, ground: m.ground,
        t1, t2, score: m.ft ? (m.et || m.ft) : null, pens: m.p || null,
        played, winnerSide, winner: winName, picked: !!picks[m.num],
      })
    }
    rounds.push({ stage, label: stMatches[0].sLabel, matches: out })
  }
  const groupsDone = Object.keys(rowsByGroup).length > 0 && Object.keys(rowsByGroup).every((l) => groupComplete2026(l, rowsByGroup))
  return { rounds, groupsDone }
}
