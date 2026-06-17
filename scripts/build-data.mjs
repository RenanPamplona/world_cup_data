// Build pipeline: openfootball/worldcup.json (in ../data-src) -> consolidated app JSON (../src/data)
// Run: node scripts/build-data.mjs
import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const __dirname = dirname(fileURLToPath(import.meta.url))
const SRC = join(__dirname, '..', 'data-src')
const OUT = join(__dirname, '..', 'src', 'data')
const PUB = join(__dirname, '..', 'public')

/* ---------------- country metadata ---------------- */
// iso2 (for emoji) + confederation. Historic nations proxy a modern flag but keep their name.
const CONFED_CONTINENT = {
  UEFA: 'Europa', CONMEBOL: 'América do Sul', CONCACAF: 'América do Norte',
  CAF: 'África', AFC: 'Ásia', OFC: 'Oceania',
}
const META = {
  Algeria: ['dz', 'CAF'], Angola: ['ao', 'CAF'], Argentina: ['ar', 'CONMEBOL'],
  Australia: ['au', 'AFC'], Austria: ['at', 'UEFA'], Belgium: ['be', 'UEFA'],
  Bolivia: ['bo', 'CONMEBOL'], 'Bosnia & Herzegovina': ['ba', 'UEFA'], Brazil: ['br', 'CONMEBOL'],
  Bulgaria: ['bg', 'UEFA'], Cameroon: ['cm', 'CAF'], Canada: ['ca', 'CONCACAF'],
  'Cape Verde': ['cv', 'CAF'], Chile: ['cl', 'CONMEBOL'], China: ['cn', 'AFC'],
  Colombia: ['co', 'CONMEBOL'], 'Costa Rica': ['cr', 'CONCACAF'], Croatia: ['hr', 'UEFA'],
  Cuba: ['cu', 'CONCACAF'], 'Curaçao': ['cw', 'CONCACAF'], 'Czech Republic': ['cz', 'UEFA'],
  Czechoslovakia: ['cz', 'UEFA'], 'Ivory Coast': ['ci', 'CAF'], 'DR Congo': ['cd', 'CAF'],
  Denmark: ['dk', 'UEFA'], 'Dutch East Indies': ['id', 'AFC'], 'East Germany': ['de', 'UEFA'],
  Ecuador: ['ec', 'CONMEBOL'], Egypt: ['eg', 'CAF'], 'El Salvador': ['sv', 'CONCACAF'],
  England: ['gb-eng', 'UEFA'], France: ['fr', 'UEFA'], Germany: ['de', 'UEFA'],
  Ghana: ['gh', 'CAF'], Greece: ['gr', 'UEFA'], Haiti: ['ht', 'CONCACAF'],
  Honduras: ['hn', 'CONCACAF'], Hungary: ['hu', 'UEFA'], Iceland: ['is', 'UEFA'],
  Indonesia: ['id', 'AFC'],
  Iran: ['ir', 'AFC'], Iraq: ['iq', 'AFC'], Ireland: ['ie', 'UEFA'], Israel: ['il', 'UEFA'],
  Italy: ['it', 'UEFA'], Jamaica: ['jm', 'CONCACAF'], Japan: ['jp', 'AFC'],
  Jordan: ['jo', 'AFC'], Kuwait: ['kw', 'AFC'], Mexico: ['mx', 'CONCACAF'],
  Morocco: ['ma', 'CAF'], Netherlands: ['nl', 'UEFA'], 'New Zealand': ['nz', 'OFC'],
  Nigeria: ['ng', 'CAF'], 'North Korea': ['kp', 'AFC'], 'Northern Ireland': ['gb', 'UEFA'],
  Norway: ['no', 'UEFA'], Panama: ['pa', 'CONCACAF'], Paraguay: ['py', 'CONMEBOL'],
  Peru: ['pe', 'CONMEBOL'], Poland: ['pl', 'UEFA'], Portugal: ['pt', 'UEFA'],
  Qatar: ['qa', 'AFC'], Romania: ['ro', 'UEFA'], Russia: ['ru', 'UEFA'],
  'Saudi Arabia': ['sa', 'AFC'], Scotland: ['gb-sct', 'UEFA'], Senegal: ['sn', 'CAF'],
  Serbia: ['rs', 'UEFA'], 'Serbia and Montenegro': ['rs', 'UEFA'], Slovakia: ['sk', 'UEFA'],
  Slovenia: ['si', 'UEFA'], 'South Africa': ['za', 'CAF'], 'South Korea': ['kr', 'AFC'],
  'Soviet Union': ['ru', 'UEFA'], Spain: ['es', 'UEFA'], Sweden: ['se', 'UEFA'],
  Switzerland: ['ch', 'UEFA'], Togo: ['tg', 'CAF'], 'Trinidad and Tobago': ['tt', 'CONCACAF'],
  Tunisia: ['tn', 'CAF'], Turkey: ['tr', 'UEFA'], Ukraine: ['ua', 'UEFA'],
  'United Arab Emirates': ['ae', 'AFC'], 'United States': ['us', 'CONCACAF'],
  Uruguay: ['uy', 'CONMEBOL'], Uzbekistan: ['uz', 'AFC'], Wales: ['gb-wls', 'UEFA'],
  'West Germany': ['de', 'UEFA'], Yugoslavia: ['rs', 'UEFA'], Zaire: ['cd', 'CAF'],
}

const ALIAS = {
  'Bosnia-Herzegovina': 'Bosnia & Herzegovina',
  "Côte d'Ivoire": 'Ivory Coast',
  USA: 'United States',
}
// Fold historical entities into their modern successor — no separate West/East Germany,
// Soviet Union, Czechoslovakia, Yugoslavia, etc. (FIFA-style continuation).
const SUCCESSOR = {
  'West Germany': 'Germany', 'East Germany': 'Germany', 'German DR': 'Germany',
  'Soviet Union': 'Russia',
  'Czechoslovakia': 'Czech Republic',
  'Yugoslavia': 'Serbia', 'Serbia and Montenegro': 'Serbia',
  'Zaire': 'DR Congo',
  'Dutch East Indies': 'Indonesia',
}
const canon = (name) => { const a = ALIAS[name] || name; return SUCCESSOR[a] || a }

const SPECIAL_FLAG = {
  England: '🏴󠁧󠁢󠁥󠁮󠁧󠁿', Scotland: '🏴󠁧󠁢󠁳󠁣󠁴󠁿', Wales: '🏴󠁧󠁢󠁷󠁬󠁳󠁿', 'Northern Ireland': '🇬🇧',
}
const isoToEmoji = (iso) =>
  iso.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 2)
    .split('').map((c) => String.fromCodePoint(0x1f1e6 + c.charCodeAt(0) - 65)).join('')
const flagOf = (name) => SPECIAL_FLAG[name] || (META[name] ? isoToEmoji(META[name][0]) : '🏳️')
const isReal = (name) => !!META[canon(name)]

/* ---------------- tournament facts (not in source data) ---------------- */
const HOSTS = {
  1930: ['Uruguay'], 1934: ['Italy'], 1938: ['France'], 1950: ['Brazil'],
  1954: ['Switzerland'], 1958: ['Sweden'], 1962: ['Chile'], 1966: ['England'],
  1970: ['Mexico'], 1974: ['West Germany'], 1978: ['Argentina'], 1982: ['Spain'],
  1986: ['Mexico'], 1990: ['Italy'], 1994: ['United States'], 1998: ['France'],
  2002: ['South Korea', 'Japan'], 2006: ['Germany'], 2010: ['South Africa'],
  2014: ['Brazil'], 2018: ['Russia'], 2022: ['Qatar'], 2026: ['Canada', 'Mexico', 'United States'],
}
// Official FIFA final standings (top 4) per completed edition.
const PODIUM = {
  1930: ['Uruguay', 'Argentina', 'United States', 'Yugoslavia'],
  1934: ['Italy', 'Czechoslovakia', 'Germany', 'Austria'],
  1938: ['Italy', 'Hungary', 'Brazil', 'Sweden'],
  1950: ['Uruguay', 'Brazil', 'Sweden', 'Spain'],
  1954: ['West Germany', 'Hungary', 'Austria', 'Uruguay'],
  1958: ['Brazil', 'Sweden', 'France', 'West Germany'],
  1962: ['Brazil', 'Czechoslovakia', 'Chile', 'Yugoslavia'],
  1966: ['England', 'West Germany', 'Portugal', 'Soviet Union'],
  1970: ['Brazil', 'Italy', 'West Germany', 'Uruguay'],
  1974: ['West Germany', 'Netherlands', 'Poland', 'Brazil'],
  1978: ['Argentina', 'Netherlands', 'Brazil', 'Italy'],
  1982: ['Italy', 'West Germany', 'Poland', 'France'],
  1986: ['Argentina', 'West Germany', 'France', 'Belgium'],
  1990: ['West Germany', 'Argentina', 'Italy', 'England'],
  1994: ['Brazil', 'Italy', 'Sweden', 'Bulgaria'],
  1998: ['France', 'Brazil', 'Croatia', 'Netherlands'],
  2002: ['Brazil', 'Germany', 'Turkey', 'South Korea'],
  2006: ['Italy', 'France', 'Germany', 'Portugal'],
  2010: ['Spain', 'Netherlands', 'Germany', 'Uruguay'],
  2014: ['Germany', 'Argentina', 'Netherlands', 'Brazil'],
  2018: ['France', 'Croatia', 'Belgium', 'England'],
  2022: ['Argentina', 'France', 'Croatia', 'Morocco'],
}

/* ---------------- stage normalization ---------------- */
function normStage(round) {
  const r = (round || '').toLowerCase()
  if (r === 'final') return ['final', 100, 'Final']
  if (r === 'final round') return ['final_round', 95, 'Quadrangular final']
  if (r.includes('third')) return ['third_place', 90, 'Disputa de 3º lugar']
  if (r.includes('semi')) return ['semi', 80, 'Semifinal']
  if (r.includes('quarter')) return ['quarter', 70, 'Quartas de final']
  if (r.includes('round of 16')) return ['r16', 60, 'Oitavas de final']
  if (r.includes('round of 32')) return ['r32', 50, '16-avos de final']
  if (r.includes('first round') || r.includes('preliminary')) return ['first_round', 45, 'Primeira fase']
  if (r.includes('play-off') || r.includes('playoff')) return ['group_playoff', 35, 'Playoff de grupo']
  return ['group', 10, 'Fase de grupos']
}

// rank tiers for "best finish" (lower = better)
const TIER = {
  champion: { rank: 1, label: 'Campeão' },
  runnerUp: { rank: 2, label: 'Vice-campeão' },
  third: { rank: 3, label: '3º lugar' },
  fourth: { rank: 4, label: '4º lugar' },
  quarter: { rank: 5, label: 'Quartas de final' },
  r16: { rank: 6, label: 'Oitavas de final' },
  r32: { rank: 7, label: '16-avos de final' },
  first_round: { rank: 7, label: 'Primeira fase' },
  group: { rank: 8, label: 'Fase de grupos' },
}

function decisive(score) {
  if (!score) return null
  const arr = score.p || score.et || score.ft
  if (!arr) return null
  let by = 'normal'
  if (score.p) by = 'pênaltis'
  else if (score.et) by = 'prorrogação'
  return { a: arr[0], b: arr[1], by }
}
// FIFA stat convention: shootouts count as draws -> use et||ft for W/D/L
function statResult(score) {
  if (!score) return null
  const arr = score.et || score.ft
  if (!arr) return null
  return { a: arr[0], b: arr[1] }
}

/* ---------------- load editions ---------------- */
const years = readdirSync(SRC).filter((d) => /^\d{4}$/.test(d)).map(Number).sort((a, b) => a - b)

const allMatches = []
const editions = []

for (const year of years) {
  const file = join(SRC, String(year), 'worldcup.json')
  const data = JSON.parse(readFileSync(file, 'utf8'))
  const complete = !!PODIUM[year]
  const participants = new Set()
  let totalGoals = 0
  let playedMatches = 0
  const scorerTally = new Map() // name -> {goals, team}
  let namedGoals = 0
  let finalSummary = null

  for (const m of data.matches) {
    const [stageKey, stageOrder, stageLabel] = normStage(m.round)
    const t1 = canon(m.team1)
    const t2 = canon(m.team2)
    const r1 = isReal(t1)
    const r2 = isReal(t2)
    if (r1) participants.add(t1)
    if (r2) participants.add(t2)

    const dec = decisive(m.score)
    let winner = null
    if (dec) {
      winner = dec.a > dec.b ? 'team1' : dec.a < dec.b ? 'team2' : 'draw'
      playedMatches++
      const fg = m.score.et || m.score.ft
      totalGoals += (fg ? fg[0] + fg[1] : 0)
      namedGoals += (m.goals1?.length || 0) + (m.goals2?.length || 0)
    }

    // edition scorer tally (exclude own goals)
    const tallyGoals = (goals, teamName, real) => {
      if (!goals || !real) return
      for (const g of goals) {
        if (g.owngoal || g.og) continue
        const key = g.name
        const cur = scorerTally.get(key) || { goals: 0, team: teamName }
        cur.goals++
        scorerTally.set(key, cur)
      }
    }
    tallyGoals(m.goals1, t1, r1)
    tallyGoals(m.goals2, t2, r2)

    const rec = {
      y: year, num: m.num ?? null, stage: stageKey, sOrd: stageOrder, sLabel: stageLabel, round: m.round,
      grp: m.group || null, date: m.date || null, time: m.time || null, ground: m.ground || null,
      t1, t2, r1, r2,
      raw1: m.team1, raw2: m.team2,
      ft: m.score?.ft || null, ht: m.score?.ht || null, et: m.score?.et || null, p: m.score?.p || null,
      by: dec?.by || null, win: winner,
      g1: (m.goals1 || []).map((g) => ({ n: g.name, m: g.minute, pen: !!g.penalty, og: !!(g.owngoal || g.og) })),
      g2: (m.goals2 || []).map((g) => ({ n: g.name, m: g.minute, pen: !!g.penalty, og: !!(g.owngoal || g.og) })),
    }
    allMatches.push(rec)
    if (stageKey === 'final' && dec) {
      finalSummary = { t1, t2, score: scoreString(m.score), date: m.date, ground: m.ground, winner: winner === 'team1' ? t1 : t2 }
    }
  }

  const topScorers = [...scorerTally.entries()]
    .map(([name, v]) => ({ name, goals: v.goals, team: v.team }))
    .sort((a, b) => b.goals - a.goals || a.name.localeCompare(b.name))
    .slice(0, 10)

  const podium = complete
    ? { champion: canon(PODIUM[year][0]), runnerUp: canon(PODIUM[year][1]), third: canon(PODIUM[year][2]), fourth: canon(PODIUM[year][3]) }
    : null

  editions.push({
    year, slug: String(year), name: data.name,
    host: HOSTS[year].map(canon), hostLabel: HOSTS[year].map(canon).join(' · '),
    complete, teamsCount: participants.size, totalMatches: playedMatches,
    totalGoals, avgGoals: playedMatches ? +(totalGoals / playedMatches).toFixed(2) : 0,
    hasGoalData: totalGoals > 0 && namedGoals / totalGoals > 0.9,
    podium, topScorers, finalSummary,
  })
}

function scoreString(score) {
  if (!score) return ''
  const ft = score.ft ? `${score.ft[0]}–${score.ft[1]}` : ''
  if (score.p) return `${ft} (${score.p[0]}–${score.p[1]} pen)`
  if (score.et) return `${score.et[0]}–${score.et[1]} (pror.)`
  return ft
}

/* ---------------- flag intra-nation matches (e.g. East vs West Germany) ----------------
   After the successor merge both sides canon to the same nation. Keep them out of
   aggregates / H2H, but preserve their historical names for display in edition pages. */
for (const m of allMatches) {
  if (canon(m.raw1) === canon(m.raw2)) {
    m.self = true
    m.t1 = m.raw1; m.t2 = m.raw2; m.r1 = false; m.r2 = false
  }
}

/* ---------------- complete World Cup goalscorers (Fjelstul 1930–2022 + openfootball 2026) ----
   The openfootball base only names scorers for 1930–1950 & 2014–2026. The Fjelstul academic
   dataset has every WC goal 1930–2022 with author — we use it to make scorers exact. */
function parseCSV(text) {
  const rows = []
  const lines = text.split(/\r?\n/)
  for (let li = 1; li < lines.length; li++) {
    const line = lines[li]
    if (!line) continue
    const f = []
    let cur = '', q = false
    for (let i = 0; i < line.length; i++) {
      const c = line[i]
      if (q) {
        if (c === '"' && line[i + 1] === '"') { cur += '"'; i++ }
        else if (c === '"') q = false
        else cur += c
      } else if (c === '"') q = true
      else if (c === ',') { f.push(cur); cur = '' }
      else cur += c
    }
    f.push(cur)
    rows.push(f)
  }
  return rows
}

const fjPath = join(SRC, 'jfjelstul', 'goals.csv')
const fjGoals = []
if (existsSync(fjPath)) {
  // cols: 3 tournament_name, 6 match_date, 10 team_name(credited), 15 family, 16 given,
  //       19 player_team_name(scorer), 22 minute_regulation, 25 own_goal, 26 penalty
  for (const r of parseCSV(readFileSync(fjPath, 'utf8'))) {
    if (r.length < 27 || !r[3].includes("Men's")) continue
    const date = r[6]
    const given = r[16], family = r[15]
    fjGoals.push({
      date, year: +date.slice(0, 4),
      teamCredit: canon(r[10]), scorerTeam: canon(r[19]),
      name: (given && given !== 'not applicable') ? `${given} ${family}` : family,
      og: r[25] === '1', pen: r[26] === '1', minute: parseInt(r[22], 10) || null,
    })
  }
}

// repopulate per-match scorers for 1930–2022 (match Fjelstul goal -> openfootball match by date+team)
const matchByDateTeam = new Map()
for (const m of allMatches) {
  if (m.self) continue
  matchByDateTeam.set(`${m.date}|${canon(m.raw1)}`, m)
  matchByDateTeam.set(`${m.date}|${canon(m.raw2)}`, m)
}
for (const m of allMatches) { if (m.y <= 2022) { m.g1 = []; m.g2 = [] } }
for (const g of fjGoals) {
  if (g.year > 2022) continue
  const m = matchByDateTeam.get(`${g.date}|${g.teamCredit}`)
  if (!m) continue
  const goal = { n: g.name, m: g.minute, pen: g.pen, og: g.og }
  if (g.teamCredit === canon(m.raw1)) m.g1.push(goal); else m.g2.push(goal)
}

// scorer events (for aggregates): Fjelstul ≤2022 + openfootball 2026, own goals excluded
const scorerEvents = []
for (const g of fjGoals) {
  if (g.year > 2022 || g.og) continue
  scorerEvents.push({ year: g.year, team: g.scorerTeam, name: g.name, pen: g.pen })
}
for (const m of allMatches) {
  if (m.y <= 2022 || m.self) continue
  for (const [side, real, team] of [[m.g1, m.r1, m.t1], [m.g2, m.r2, m.t2]]) {
    if (!real) continue
    for (const g of side) if (!g.og) scorerEvents.push({ year: m.y, team, name: g.n, pen: g.pen })
  }
}

// rewrite each edition's top scorers + goal-data flag from the complete events
for (const ed of editions) {
  const tally = new Map()
  for (const e of scorerEvents) {
    if (e.year !== ed.year) continue
    const cur = tally.get(e.name) || { name: e.name, goals: 0, team: e.team }
    cur.goals++; tally.set(e.name, cur)
  }
  ed.topScorers = [...tally.values()].sort((a, b) => b.goals - a.goals || a.name.localeCompare(b.name)).slice(0, 10)
  ed.hasGoalData = tally.size > 0
}

/* ---------------- per-country finishes & stats ---------------- */
const countriesMap = new Map()
function ensureCountry(name) {
  if (!countriesMap.has(name)) {
    const [iso, confed] = META[name] || ['', '']
    countriesMap.set(name, {
      name, code: (iso || '').toUpperCase(), flag: flagOf(name), confed,
      continent: CONFED_CONTINENT[confed] || '',
      appearances: [], finishes: [], titles: [],
      P: 0, W: 0, D: 0, L: 0, GF: 0, GA: 0,
      biggestWin: null, biggestLoss: null,
    })
  }
  return countriesMap.get(name)
}

// finishes per edition
for (const ed of editions) {
  if (!ed.complete) continue
  const yearMatches = allMatches.filter((m) => m.y === ed.year)
  const parts = new Set()
  const furthest = new Map() // team -> max stage order
  for (const m of yearMatches) {
    if (m.r1) { parts.add(m.t1); furthest.set(m.t1, Math.max(furthest.get(m.t1) || 0, m.sOrd)) }
    if (m.r2) { parts.add(m.t2); furthest.set(m.t2, Math.max(furthest.get(m.t2) || 0, m.sOrd)) }
  }
  const { champion, runnerUp, third, fourth } = ed.podium
  for (const team of parts) {
    let tier
    if (team === champion) tier = 'champion'
    else if (team === runnerUp) tier = 'runnerUp'
    else if (team === third) tier = 'third'
    else if (team === fourth) tier = 'fourth'
    else {
      const o = furthest.get(team) || 0
      if (o >= 70) tier = 'quarter'
      else if (o >= 60) tier = 'r16'
      else if (o >= 50) tier = 'r32'
      else if (o >= 45) tier = 'first_round'
      else tier = 'group'
    }
    const c = ensureCountry(team)
    c.appearances.push(ed.year)
    c.finishes.push({ year: ed.year, tier, rank: TIER[tier].rank, label: TIER[tier].label })
    if (tier === 'champion') c.titles.push(ed.year)
  }
}
// also register 2026 participants as appearances (not finishes)
for (const ed of editions) {
  if (ed.complete) continue
  const parts = new Set()
  for (const m of allMatches.filter((m) => m.y === ed.year)) {
    if (m.r1) parts.add(m.t1)
    if (m.r2) parts.add(m.t2)
  }
  for (const team of parts) {
    const c = ensureCountry(team)
    if (!c.appearances.includes(ed.year)) c.appearances.push(ed.year)
  }
}

// match stats across all editions (group + knockout, FIFA convention)
for (const m of allMatches) {
  const stat = statResult({ ft: m.ft, et: m.et })
  if (!stat) continue
  const apply = (team, gf, ga, opp) => {
    if (!META[team]) return
    const c = ensureCountry(team)
    c.P++; c.GF += gf; c.GA += ga
    if (gf > ga) {
      c.W++
      if (!c.biggestWin || gf - ga > c.biggestWin.margin) c.biggestWin = { year: m.y, opp, gf, ga, margin: gf - ga, stage: m.sLabel }
    } else if (gf < ga) {
      c.L++
      if (!c.biggestLoss || ga - gf > c.biggestLoss.margin) c.biggestLoss = { year: m.y, opp, gf, ga, margin: ga - gf, stage: m.sLabel }
    } else c.D++
  }
  if (m.r1) apply(m.t1, stat.a, stat.b, m.t2)
  if (m.r2) apply(m.t2, stat.b, stat.a, m.t1)
}

// finalize countries
const countries = [...countriesMap.values()].map((c) => {
  c.appearances.sort((a, b) => a - b)
  c.finishes.sort((a, b) => a.year - b.year)
  const best = c.finishes.reduce((acc, f) => (!acc || f.rank < acc.rank ? f : acc), null)
  return {
    ...c,
    appearancesCount: c.appearances.length,
    titlesCount: c.titles.length,
    bestFinish: best ? { rank: best.rank, label: best.label, years: c.finishes.filter((f) => f.rank === best.rank).map((f) => f.year) } : null,
    firstYear: c.appearances[0] || null,
    lastYear: c.appearances[c.appearances.length - 1] || null,
  }
}).sort((a, b) => a.name.localeCompare(b.name))

/* ---------------- all-time scorers (from complete events) ---------------- */
const scorerMap = new Map()
for (const e of scorerEvents) {
  const cur = scorerMap.get(e.name) || { name: e.name, goals: 0, teams: new Set(), years: new Set(), pens: 0 }
  cur.goals++
  if (e.pen) cur.pens++
  cur.teams.add(e.team)
  cur.years.add(e.year)
  scorerMap.set(e.name, cur)
}
const scorers = [...scorerMap.values()]
  .map((s) => ({ name: s.name, goals: s.goals, pens: s.pens, teams: [...s.teams], years: [...s.years].sort(), editions: s.years.size }))
  .sort((a, b) => b.goals - a.goals || a.name.localeCompare(b.name))
  .slice(0, 60)

/* ---------------- 2026 specifics ---------------- */
const read2026 = (f) => {
  const p = join(SRC, '2026', f)
  return existsSync(p) ? JSON.parse(readFileSync(p, 'utf8')) : null
}
const teams2026raw = read2026('worldcup.teams.json') || []
const groups2026raw = read2026('worldcup.groups.json')
const stadiums2026raw = read2026('worldcup.stadiums.json')
const squads2026raw = read2026('worldcup.squads.json') || []

const START_2026 = new Date('2026-06-11')
const ageAt = (dob) => {
  if (!dob) return null
  const d = new Date(dob)
  let age = START_2026.getFullYear() - d.getFullYear()
  const mdiff = START_2026.getMonth() - d.getMonth()
  if (mdiff < 0 || (mdiff === 0 && START_2026.getDate() < d.getDate())) age--
  return age
}
const wc2026 = {
  teams: teams2026raw.map((t) => ({
    name: canon(t.name), code: t.fifa_code, iso: (META[canon(t.name)]?.[0] || '').toUpperCase(),
    flag: t.flag_icon || flagOf(canon(t.name)),
    confed: t.confed, continent: t.continent, group: t.group,
  })),
  groups: (groups2026raw?.groups || []).map((g) => ({ name: g.name, teams: g.teams.map(canon) })),
  stadiums: (stadiums2026raw?.stadiums || []),
  squads: squads2026raw.map((s) => ({
    team: canon(s.name), code: s.fifa_code, group: s.group,
    players: (s.players || []).map((p) => ({
      number: p.number, pos: p.pos, name: p.name,
      club: p.club?.name || null, clubCountry: p.club?.country || null,
      dob: p.date_of_birth || null, age: ageAt(p.date_of_birth),
    })),
  })),
}

/* ---------------- wikipedia enrichment (optional cache) ---------------- */
// Photos + bios fetched by scripts/fetch-wiki.mjs into data-src/wiki/. Build is a no-op
// if the cache is absent. Stadiums (few) are embedded; player photos (many) go to public/.
const readWiki = (f) => {
  const p = join(SRC, 'wiki', f)
  return existsSync(p) ? JSON.parse(readFileSync(p, 'utf8')) : {}
}
const wikiStad = readWiki('stadiums.json')
const wikiPlayers = readWiki('players.json')
const slimWiki = (w) => (w ? { thumb: w.thumb || null, image: w.image || null, descr: w.descr || '', extract: w.extract || '', url: w.url || null } : null)

wc2026.stadiums = wc2026.stadiums.map((s) => ({ ...s, wiki: slimWiki(wikiStad[s.name]) }))

const players2026 = {}
for (const sq of wc2026.squads) {
  for (const p of sq.players) {
    const w = wikiPlayers[p.name]
    if (w) players2026[p.name] = slimWiki(w)
  }
}
if (!existsSync(PUB)) mkdirSync(PUB, { recursive: true })
writeFileSync(join(PUB, 'players2026.json'), JSON.stringify(players2026))
const nPhoto = Object.values(players2026).filter((p) => p.thumb).length

/* ---------------- records / leaderboards ---------------- */
const playedMatchesAll = allMatches.filter((m) => m.ft)
const records = {
  mostTitles: countries.filter((c) => c.titlesCount > 0).sort((a, b) => b.titlesCount - a.titlesCount).slice(0, 12)
    .map((c) => ({ name: c.name, flag: c.flag, value: c.titlesCount, years: c.titles })),
  mostAppearances: [...countries].sort((a, b) => b.appearancesCount - a.appearancesCount).slice(0, 12)
    .map((c) => ({ name: c.name, flag: c.flag, value: c.appearancesCount })),
  mostMatches: [...countries].sort((a, b) => b.P - a.P).slice(0, 12)
    .map((c) => ({ name: c.name, flag: c.flag, value: c.P })),
  mostGoalsFor: [...countries].sort((a, b) => b.GF - a.GF).slice(0, 12)
    .map((c) => ({ name: c.name, flag: c.flag, value: c.GF })),
  mostWins: [...countries].sort((a, b) => b.W - a.W).slice(0, 12)
    .map((c) => ({ name: c.name, flag: c.flag, value: c.W })),
  topScorers: scorers.slice(0, 12).map((s) => ({ name: s.name, value: s.goals, teams: s.teams })),
  biggestWins: playedMatchesAll
    .map((m) => {
      const s = m.et || m.ft
      return { y: m.y, t1: m.t1, t2: m.t2, r1: m.r1, r2: m.r2, a: s[0], b: s[1], margin: Math.abs(s[0] - s[1]), stage: m.sLabel }
    })
    .filter((m) => m.r1 && m.r2)
    .sort((a, b) => b.margin - a.margin || (b.a + b.b) - (a.a + a.b))
    .slice(0, 12),
  highestScoring: playedMatchesAll
    .map((m) => {
      const s = m.et || m.ft
      return { y: m.y, t1: m.t1, t2: m.t2, r1: m.r1, r2: m.r2, a: s[0], b: s[1], total: s[0] + s[1], stage: m.sLabel, by: m.by }
    })
    .filter((m) => m.r1 && m.r2)
    .sort((a, b) => b.total - a.total)
    .slice(0, 12),
  mostGoalsEdition: [...editions].filter((e) => e.complete).sort((a, b) => b.totalGoals - a.totalGoals).slice(0, 10)
    .map((e) => ({ year: e.year, value: e.totalGoals, matches: e.totalMatches, avg: e.avgGoals })),
}

/* ---------------- global summary ---------------- */
const summary = {
  editions: editions.length,
  completedEditions: editions.filter((e) => e.complete).length,
  countries: countries.length,
  totalMatches: playedMatchesAll.length,
  totalGoals: editions.reduce((s, e) => s + e.totalGoals, 0),
  firstYear: years[0],
  lastYear: years[years.length - 1],
  champions: [...new Set(Object.values(PODIUM).map((p) => canon(p[0])))].length,
}

/* ---------------- write ---------------- */
const write = (name, obj) => {
  writeFileSync(join(OUT, name), JSON.stringify(obj))
  console.log(`  ${name}  (${(JSON.stringify(obj).length / 1024).toFixed(0)} KB)`)
}
console.log('Writing src/data:')
write('editions.json', editions)
write('matches.json', allMatches)
write('countries.json', countries)
write('scorers.json', scorers)
write('wc2026.json', wc2026)
write('records.json', records)
write('summary.json', summary)
console.log(`  public/players2026.json  (${Object.keys(players2026).length} jogadores, ${nPhoto} com foto)`)
console.log(`\nDone. ${editions.length} editions, ${allMatches.length} matches, ${countries.length} countries, ${scorers.length} scorers.`)
