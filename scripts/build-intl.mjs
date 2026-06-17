// Build pipeline #2: martj42/international_results (data-src/intl) -> intl datasets.
// All international matches 1872+ (friendlies, qualifiers, continentals), goalscorers, shootouts.
// Embedded outputs -> src/data ; per-country heavy files -> public/intl (fetched at runtime).
// Run: node scripts/build-intl.mjs
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const __dirname = dirname(fileURLToPath(import.meta.url))
const SRC = join(__dirname, '..', 'data-src', 'intl')
const OUT = join(__dirname, '..', 'src', 'data')
const PUB = join(__dirname, '..', 'public', 'intl')
if (!existsSync(PUB)) mkdirSync(PUB, { recursive: true })

/* ---------------- recognized teams: name -> [iso2, confederation] ----------------
   Membership here = "recognized national team". Matches vs teams NOT listed are
   dropped from records (keeps stats credible; excludes novelty/regional sides).
   Historic sides proxy a modern flag but keep their identity. */
const TEAM = {
  // CONMEBOL
  Argentina: ['ar', 'CONMEBOL'], Bolivia: ['bo', 'CONMEBOL'], Brazil: ['br', 'CONMEBOL'],
  Chile: ['cl', 'CONMEBOL'], Colombia: ['co', 'CONMEBOL'], Ecuador: ['ec', 'CONMEBOL'],
  Paraguay: ['py', 'CONMEBOL'], Peru: ['pe', 'CONMEBOL'], Uruguay: ['uy', 'CONMEBOL'],
  Venezuela: ['ve', 'CONMEBOL'],
  // UEFA
  Albania: ['al', 'UEFA'], Andorra: ['ad', 'UEFA'], Armenia: ['am', 'UEFA'], Austria: ['at', 'UEFA'],
  Azerbaijan: ['az', 'UEFA'], Belarus: ['by', 'UEFA'], Belgium: ['be', 'UEFA'],
  'Bosnia and Herzegovina': ['ba', 'UEFA'], Bulgaria: ['bg', 'UEFA'], Croatia: ['hr', 'UEFA'],
  Cyprus: ['cy', 'UEFA'], 'Czech Republic': ['cz', 'UEFA'],
  Denmark: ['dk', 'UEFA'], England: ['gb-eng', 'UEFA'], Estonia: ['ee', 'UEFA'],
  'Faroe Islands': ['fo', 'UEFA'], Finland: ['fi', 'UEFA'], France: ['fr', 'UEFA'],
  Georgia: ['ge', 'UEFA'], Germany: ['de', 'UEFA'], Gibraltar: ['gi', 'UEFA'],
  Greece: ['gr', 'UEFA'], Hungary: ['hu', 'UEFA'], Iceland: ['is', 'UEFA'], Ireland: ['ie', 'UEFA'],
  Israel: ['il', 'UEFA'], Italy: ['it', 'UEFA'], Kazakhstan: ['kz', 'UEFA'], Kosovo: ['xk', 'UEFA'],
  Latvia: ['lv', 'UEFA'], Liechtenstein: ['li', 'UEFA'], Lithuania: ['lt', 'UEFA'],
  Luxembourg: ['lu', 'UEFA'], Malta: ['mt', 'UEFA'], Moldova: ['md', 'UEFA'], Montenegro: ['me', 'UEFA'],
  Netherlands: ['nl', 'UEFA'], 'North Macedonia': ['mk', 'UEFA'], 'Northern Ireland': ['gb-nir', 'UEFA'],
  Norway: ['no', 'UEFA'], Poland: ['pl', 'UEFA'], Portugal: ['pt', 'UEFA'], Romania: ['ro', 'UEFA'],
  Russia: ['ru', 'UEFA'], 'San Marino': ['sm', 'UEFA'], Scotland: ['gb-sct', 'UEFA'], Serbia: ['rs', 'UEFA'],
  Slovakia: ['sk', 'UEFA'], Slovenia: ['si', 'UEFA'], Spain: ['es', 'UEFA'], Sweden: ['se', 'UEFA'],
  Switzerland: ['ch', 'UEFA'], Turkey: ['tr', 'UEFA'], Ukraine: ['ua', 'UEFA'], Wales: ['gb-wls', 'UEFA'],
  // CAF
  Algeria: ['dz', 'CAF'], Angola: ['ao', 'CAF'], Benin: ['bj', 'CAF'], Botswana: ['bw', 'CAF'],
  'Burkina Faso': ['bf', 'CAF'], Burundi: ['bi', 'CAF'], Cameroon: ['cm', 'CAF'], 'Cape Verde': ['cv', 'CAF'],
  'Central African Republic': ['cf', 'CAF'], Chad: ['td', 'CAF'], Comoros: ['km', 'CAF'], Congo: ['cg', 'CAF'],
  'DR Congo': ['cd', 'CAF'], Djibouti: ['dj', 'CAF'], Egypt: ['eg', 'CAF'], 'Equatorial Guinea': ['gq', 'CAF'],
  Eritrea: ['er', 'CAF'], Eswatini: ['sz', 'CAF'], Ethiopia: ['et', 'CAF'], Gabon: ['ga', 'CAF'],
  Gambia: ['gm', 'CAF'], Ghana: ['gh', 'CAF'], Guinea: ['gn', 'CAF'], 'Guinea-Bissau': ['gw', 'CAF'],
  'Ivory Coast': ['ci', 'CAF'], Kenya: ['ke', 'CAF'], Lesotho: ['ls', 'CAF'], Liberia: ['lr', 'CAF'],
  Libya: ['ly', 'CAF'], Madagascar: ['mg', 'CAF'], Malawi: ['mw', 'CAF'], Mali: ['ml', 'CAF'],
  Mauritania: ['mr', 'CAF'], Mauritius: ['mu', 'CAF'], Morocco: ['ma', 'CAF'], Mozambique: ['mz', 'CAF'],
  Namibia: ['na', 'CAF'], Niger: ['ne', 'CAF'], Nigeria: ['ng', 'CAF'], Rwanda: ['rw', 'CAF'],
  'São Tomé and Príncipe': ['st', 'CAF'], Senegal: ['sn', 'CAF'], Seychelles: ['sc', 'CAF'],
  'Sierra Leone': ['sl', 'CAF'], Somalia: ['so', 'CAF'], 'South Africa': ['za', 'CAF'],
  'South Sudan': ['ss', 'CAF'], Sudan: ['sd', 'CAF'], Tanzania: ['tz', 'CAF'], Togo: ['tg', 'CAF'],
  Tunisia: ['tn', 'CAF'], Uganda: ['ug', 'CAF'], Zambia: ['zm', 'CAF'], Zimbabwe: ['zw', 'CAF'],
  // CONCACAF
  'Antigua and Barbuda': ['ag', 'CONCACAF'], Aruba: ['aw', 'CONCACAF'], Bahamas: ['bs', 'CONCACAF'],
  Barbados: ['bb', 'CONCACAF'], Belize: ['bz', 'CONCACAF'], Bermuda: ['bm', 'CONCACAF'],
  Canada: ['ca', 'CONCACAF'], 'Cayman Islands': ['ky', 'CONCACAF'], 'Costa Rica': ['cr', 'CONCACAF'],
  Cuba: ['cu', 'CONCACAF'], 'Curaçao': ['cw', 'CONCACAF'], Dominica: ['dm', 'CONCACAF'],
  'Dominican Republic': ['do', 'CONCACAF'], 'El Salvador': ['sv', 'CONCACAF'], Grenada: ['gd', 'CONCACAF'],
  Guatemala: ['gt', 'CONCACAF'], Guyana: ['gy', 'CONCACAF'], Haiti: ['ht', 'CONCACAF'],
  Honduras: ['hn', 'CONCACAF'], Jamaica: ['jm', 'CONCACAF'], Mexico: ['mx', 'CONCACAF'],
  Montserrat: ['ms', 'CONCACAF'], Nicaragua: ['ni', 'CONCACAF'], Panama: ['pa', 'CONCACAF'],
  'Puerto Rico': ['pr', 'CONCACAF'], 'Saint Kitts and Nevis': ['kn', 'CONCACAF'],
  'Saint Lucia': ['lc', 'CONCACAF'], 'Saint Vincent and the Grenadines': ['vc', 'CONCACAF'],
  Suriname: ['sr', 'CONCACAF'], 'Trinidad and Tobago': ['tt', 'CONCACAF'],
  'Turks and Caicos Islands': ['tc', 'CONCACAF'], 'United States': ['us', 'CONCACAF'],
  // AFC
  Afghanistan: ['af', 'AFC'], Australia: ['au', 'AFC'], Bahrain: ['bh', 'AFC'], Bangladesh: ['bd', 'AFC'],
  Bhutan: ['bt', 'AFC'], Brunei: ['bn', 'AFC'], Cambodia: ['kh', 'AFC'], China: ['cn', 'AFC'],
  Guam: ['gu', 'AFC'], 'Hong Kong': ['hk', 'AFC'], India: ['in', 'AFC'], Indonesia: ['id', 'AFC'],
  Iran: ['ir', 'AFC'], Iraq: ['iq', 'AFC'], Japan: ['jp', 'AFC'], Jordan: ['jo', 'AFC'],
  Kuwait: ['kw', 'AFC'], Kyrgyzstan: ['kg', 'AFC'], Laos: ['la', 'AFC'], Lebanon: ['lb', 'AFC'],
  Macau: ['mo', 'AFC'], Malaysia: ['my', 'AFC'], Maldives: ['mv', 'AFC'], Mongolia: ['mn', 'AFC'],
  Myanmar: ['mm', 'AFC'], Nepal: ['np', 'AFC'], 'North Korea': ['kp', 'AFC'], Oman: ['om', 'AFC'],
  Pakistan: ['pk', 'AFC'], Palestine: ['ps', 'AFC'], Philippines: ['ph', 'AFC'], Qatar: ['qa', 'AFC'],
  'Saudi Arabia': ['sa', 'AFC'], Singapore: ['sg', 'AFC'], 'South Korea': ['kr', 'AFC'],
  'Sri Lanka': ['lk', 'AFC'], Syria: ['sy', 'AFC'], Taiwan: ['tw', 'AFC'], Tajikistan: ['tj', 'AFC'],
  Thailand: ['th', 'AFC'], 'Timor-Leste': ['tl', 'AFC'], Turkmenistan: ['tm', 'AFC'],
  'United Arab Emirates': ['ae', 'AFC'], Uzbekistan: ['uz', 'AFC'], Vietnam: ['vn', 'AFC'],
  Yemen: ['ye', 'AFC'],
  // OFC
  'American Samoa': ['as', 'OFC'], 'Cook Islands': ['ck', 'OFC'], Fiji: ['fj', 'OFC'],
  Kiribati: ['ki', 'OFC'], 'New Caledonia': ['nc', 'OFC'], 'New Zealand': ['nz', 'OFC'],
  'Papua New Guinea': ['pg', 'OFC'], Samoa: ['ws', 'OFC'], 'Solomon Islands': ['sb', 'OFC'],
  Tahiti: ['pf', 'OFC'], Tonga: ['to', 'OFC'], Vanuatu: ['vu', 'OFC'],
}

/* spelling reconciliation: martj42 -> our canonical key */
const NORM = {
  'China PR': 'China',
  'Republic of Ireland': 'Ireland',
  // fold historical sides into their modern successor
  'German DR': 'Germany',
  Czechoslovakia: 'Czech Republic',
  Yugoslavia: 'Serbia',
  'Vietnam Republic': 'Vietnam',
}
const canon = (n) => NORM[n] || n
const recognized = (n) => !!TEAM[canon(n)]

const CONTINENT = {
  UEFA: 'Europa', CONMEBOL: 'América do Sul', CONCACAF: 'América do Norte/Central',
  CAF: 'África', AFC: 'Ásia', OFC: 'Oceania',
}

const slugify = (n) => n.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
  .replace(/&/g, 'e').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

/* ---------------- tournament categories ---------------- */
function tourCat(t) {
  const s = t.toLowerCase()
  if (s.includes('qualif')) return ['qual', 'Eliminatórias']
  if (s.includes('friendly')) return ['friendly', 'Amistosos']
  if (s.includes('world cup')) return ['wc', 'Copa do Mundo']
  if (/copa am|uefa euro|nations league|african cup|asian cup|gold cup|concacaf championship|oceania nations|ofc nations|confederations cup|copa rca|nations cup/.test(s))
    return ['continental', 'Continentais']
  return ['other', 'Outros']
}

/* ---------------- CSV parse (quote-aware) ---------------- */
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
      } else {
        if (c === '"') q = true
        else if (c === ',') { f.push(cur); cur = '' }
        else cur += c
      }
    }
    f.push(cur)
    rows.push(f)
  }
  return rows
}

/* ---------------- load results ---------------- */
const resultRows = parseCSV(readFileSync(join(SRC, 'results.csv'), 'utf8'))
// columns: date,home_team,away_team,home_score,away_score,tournament,city,country,neutral
const matches = []
for (const r of resultRows) {
  if (r.length < 9) continue
  const [date, home, away, hs, as, tour, city, country, neutral] = r
  if (hs === 'NA' || as === 'NA' || hs === '' || as === '') continue // unplayed
  const h = canon(home), a = canon(away)
  if (!recognized(h) || !recognized(a)) continue // both must be recognized
  if (h === a) continue // intra-nation match after merge (e.g. East vs West Germany)
  const gf = +hs, ga = +as
  if (Number.isNaN(gf) || Number.isNaN(ga)) continue
  const [cat, catLabel] = tourCat(tour)
  matches.push({ date, year: +date.slice(0, 4), h, a, hs: gf, as: ga, tour, cat, catLabel, neutral: neutral === 'TRUE', city, country })
}
matches.sort((m1, m2) => (m1.date < m2.date ? -1 : m1.date > m2.date ? 1 : 0))

/* ---------------- per-country aggregation ---------------- */
const C = new Map()
function ensure(name) {
  if (!C.has(name)) {
    const [iso, confed] = TEAM[name]
    C.set(name, {
      name, slug: slugify(name), iso: iso.toUpperCase(), confed, continent: CONTINENT[confed] || '',
      P: 0, W: 0, D: 0, L: 0, GF: 0, GA: 0, first: null, last: null,
      cat: {}, h2h: new Map(), list: [], scorers: new Map(),
      biggestWin: null, biggestLoss: null, highest: null,
    })
  }
  return C.get(name)
}
function venue(team, m) {
  if (m.neutral) return 'N'
  return m.h === team ? 'H' : 'A'
}
for (const m of matches) {
  const add = (team, gf, ga, opp) => {
    const c = ensure(team)
    c.P++; c.GF += gf; c.GA += ga
    c.first = c.first && c.first < m.date ? c.first : m.date
    c.last = c.last && c.last > m.date ? c.last : m.date
    const res = gf > ga ? 'W' : gf < ga ? 'L' : 'D'
    c[res]++
    // by category
    const cc = c.cat[m.cat] || (c.cat[m.cat] = { label: m.catLabel, P: 0, W: 0, D: 0, L: 0, GF: 0, GA: 0 })
    cc.P++; cc.GF += gf; cc.GA += ga; cc[res]++
    // h2h
    const hh = c.h2h.get(opp) || [0, 0, 0, 0, 0, 0] // P W D L GF GA
    hh[0]++; hh[res === 'W' ? 1 : res === 'D' ? 2 : 3]++; hh[4] += gf; hh[5] += ga
    c.h2h.set(opp, hh)
    // compact match for history
    c.list.push({ d: m.date, o: opp, gf, ga, t: m.tour, c: m.cat, h: venue(team, m), r: res })
    // biggest results
    const margin = gf - ga
    if (gf > ga && (!c.biggestWin || margin > c.biggestWin.margin || (margin === c.biggestWin.margin && gf > c.biggestWin.gf)))
      c.biggestWin = { date: m.date, opp, gf, ga, margin, tour: m.tour }
    if (gf < ga && (!c.biggestLoss || -margin > c.biggestLoss.margin || (-margin === c.biggestLoss.margin && ga > c.biggestLoss.ga)))
      c.biggestLoss = { date: m.date, opp, gf, ga, margin: -margin, tour: m.tour }
    if (!c.highest || gf + ga > c.highest.total)
      c.highest = { date: m.date, opp, gf, ga, total: gf + ga, tour: m.tour }
  }
  add(m.h, m.hs, m.as, m.a)
  add(m.a, m.as, m.hs, m.h)
}

/* ---------------- goalscorers ---------------- */
const gsRows = parseCSV(readFileSync(join(SRC, 'goalscorers.csv'), 'utf8'))
// columns: date,home_team,away_team,team,scorer,minute,own_goal,penalty
const playerMap = new Map() // scorer -> { name, goals, pens, teams:Map(team->goals), first, last }
let totalNamedGoals = 0
for (const r of gsRows) {
  if (r.length < 8) continue
  const [date, , , team, scorer, , own, pen] = r
  if (own === 'TRUE') continue // own goals don't credit the scorer
  if (!scorer || scorer === 'NA') continue
  const t = canon(team)
  if (!recognized(t)) continue
  const year = +date.slice(0, 4)
  totalNamedGoals++
  const p = playerMap.get(scorer) || { name: scorer, goals: 0, pens: 0, teams: new Map(), first: year, last: year }
  p.goals++
  if (pen === 'TRUE') p.pens++
  p.teams.set(t, (p.teams.get(t) || 0) + 1)
  p.first = Math.min(p.first, year); p.last = Math.max(p.last, year)
  playerMap.set(scorer, p)
  // per-nation scorer tally
  const c = C.get(t)
  if (c) c.scorers.set(scorer, (c.scorers.get(scorer) || 0) + 1)
}
const players = [...playerMap.values()].map((p) => {
  const teams = [...p.teams.entries()].sort((a, b) => b[1] - a[1])
  const top = teams[0][0]
  return {
    name: p.name, goals: p.goals, pens: p.pens, team: top,
    iso: TEAM[top][0].toUpperCase(), confed: TEAM[top][1],
    teams: teams.map((t) => t[0]), first: p.first, last: p.last,
  }
}).sort((a, b) => b.goals - a.goals || a.name.localeCompare(b.name))

/* ---------------- write per-country files (public/intl) ---------------- */
const countriesList = [...C.values()].sort((a, b) => b.P - a.P)
for (const c of countriesList) {
  const topScorers = [...c.scorers.entries()].sort((a, b) => b[1] - a[1]).slice(0, 20)
    .map(([name, goals]) => ({ name, goals }))
  const h2h = {}
  for (const [opp, v] of c.h2h) h2h[opp] = v
  const file = {
    name: c.name, slug: c.slug, iso: c.iso, confed: c.confed, continent: c.continent,
    span: [c.first?.slice(0, 4), c.last?.slice(0, 4)].map(Number),
    record: { P: c.P, W: c.W, D: c.D, L: c.L, GF: c.GF, GA: c.GA },
    byCat: Object.entries(c.cat).map(([k, v]) => ({ cat: k, ...v }))
      .sort((a, b) => b.P - a.P),
    topScorers,
    biggest: { win: c.biggestWin, loss: c.biggestLoss, highest: c.highest },
    h2h,
    matches: c.list, // chronological, full history
  }
  writeFileSync(join(PUB, `${c.slug}.json`), JSON.stringify(file))
}

/* ---------------- embedded index + summary ---------------- */
const intlIndex = countriesList.map((c) => ({
  name: c.name, slug: c.slug, iso: c.iso, confed: c.confed,
  P: c.P, W: c.W, D: c.D, L: c.L, GF: c.GF, GA: c.GA,
  first: Number(c.first?.slice(0, 4)), last: Number(c.last?.slice(0, 4)),
}))

const catTotals = {}
for (const m of matches) catTotals[m.cat] = (catTotals[m.cat] || 0) + 1
const catLabels = { wc: 'Copa do Mundo', qual: 'Eliminatórias', continental: 'Continentais', friendly: 'Amistosos', other: 'Outros' }

// biggest rivalries by match count (recognized teams, distinct unordered pair)
const pairMap = new Map()
for (const m of matches) {
  const key = [m.h, m.a].sort().join(' :: ')
  pairMap.set(key, (pairMap.get(key) || 0) + 1)
}
const rivalries = [...pairMap.entries()].map(([k, n]) => {
  const [a, b] = k.split(' :: ')
  return { a, b, n }
}).sort((x, y) => y.n - x.n).slice(0, 12)

const yearsPlayed = matches.length ? [matches[0].year, matches[matches.length - 1].year] : [0, 0]
const intlSummary = {
  totalMatches: matches.length,
  totalGoals: matches.reduce((s, m) => s + m.hs + m.as, 0),
  namedGoals: totalNamedGoals,
  teams: countriesList.length,
  players: players.length,
  span: yearsPlayed,
  byCat: Object.entries(catTotals).map(([cat, n]) => ({ cat, label: catLabels[cat] || cat, n }))
    .sort((a, b) => b.n - a.n),
  rivalries,
  // all-time leaders (team)
  leaders: {
    matches: intlIndex.slice(0, 10).map((c) => ({ name: c.name, iso: c.iso, value: c.P })),
    wins: [...intlIndex].sort((a, b) => b.W - a.W).slice(0, 10).map((c) => ({ name: c.name, iso: c.iso, value: c.W })),
    goals: [...intlIndex].sort((a, b) => b.GF - a.GF).slice(0, 10).map((c) => ({ name: c.name, iso: c.iso, value: c.GF })),
  },
  topScorer: players[0] ? { name: players[0].name, goals: players[0].goals, team: players[0].team } : null,
}

/* ---------------- write embedded ---------------- */
const write = (name, obj) => {
  writeFileSync(join(OUT, name), JSON.stringify(obj))
  console.log(`  ${name}  (${(JSON.stringify(obj).length / 1024).toFixed(0)} KB)`)
}
console.log('Writing intl datasets:')
write('players.json', players.slice(0, 600))
write('intlIndex.json', intlIndex)
write('intlSummary.json', intlSummary)
console.log(`  public/intl/*.json  (${countriesList.length} countries)`)
console.log(`\nIntl done. ${matches.length} matches, ${players.length} scorers, ${countriesList.length} teams, ${yearsPlayed[0]}–${yearsPlayed[1]}.`)
