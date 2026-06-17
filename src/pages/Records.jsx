import { Link } from 'react-router-dom'
import { Trophy, CalendarDays, CircleCheck, Goal, Target, TrendingUp, Zap, Flame, Footprints, TriangleAlert, BarChart3, Globe, Flag as FlagIcon } from 'lucide-react'
import { records, intlSummary, players, intlToWcName } from '../lib/data'
import { Card, Flag, SectionTitle, Stat } from '../components/ui'
import { BarList } from '../components/charts'
import { ptName } from '../lib/names'

const CountryLeft = (it) => (
  <Link to={`/selecao/${encodeURIComponent(it.name)}`} className="inline-flex items-center gap-2 hover:text-flame-600 transition-colors">
    <Flag name={it.name} size={16} /><span className="truncate">{ptName(it.name)}</span>
  </Link>
)

/* link to /selecao/<name> only when the country has a WC page */
function IntlName({ name, children }) {
  const wc = intlToWcName(name)
  if (!wc) return <span className="truncate">{children ?? ptName(name)}</span>
  return (
    <Link to={`/selecao/${encodeURIComponent(wc)}`} className="truncate hover:text-flame-600 transition-colors">
      {children ?? ptName(name)}
    </Link>
  )
}

/* leaderboard row: rank · flag · country (link) · value */
const TeamLeft = (it) => (
  <span className="inline-flex items-center gap-2 min-w-0">
    <Flag code={it.iso} name={it.name} size={18} />
    <IntlName name={it.name} />
  </span>
)

const CAT_COLOR = {
  friendly: '#b3a886',     // ink-400
  qual: '#199a59',         // pitch-500
  continental: '#e02b1d',  // flame-500
  wc: '#c99a14',           // gold-500
  other: '#cdc3a4',        // ink-300
}

function Panel({ title, icon, children, sub }) {
  return (
    <Card className="p-5">
      <div className="flex items-center gap-2 mb-4">
        <span className="text-gold-600">{icon}</span>
        <h3 className="font-display font-bold">{title}</h3>
        {sub && <span className="ml-auto text-[10px] text-ink-400">{sub}</span>}
      </div>
      {children}
    </Card>
  )
}

function MatchRecord({ m }) {
  return (
    <div className="flex items-center gap-2 py-2 border-t border-ink-950/10 first:border-0 text-sm">
      <span className="flex items-center gap-1.5 flex-1 justify-end min-w-0 text-right">
        <span className="truncate">{ptName(m.t1)}</span><Flag name={m.t1} size={15} />
      </span>
      <span className="font-mono font-bold text-gold-600 px-2 tnum shrink-0">{m.a}–{m.b}</span>
      <span className="flex items-center gap-1.5 flex-1 min-w-0">
        <Flag name={m.t2} size={15} /><span className="truncate">{ptName(m.t2)}</span>
      </span>
      <span className="text-[11px] text-ink-400 w-10 text-right shrink-0">{m.y}</span>
    </div>
  )
}

export default function Records() {
  return (
    <div className="space-y-8">
      <SectionTitle icon={<BarChart3 size={22} strokeWidth={2.5} />} sub="Os números que definem a história da Copa do Mundo">Recordes & rankings</SectionTitle>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        <Panel title="Mais títulos" icon={<Trophy size={18} strokeWidth={2.5} />}>
          <BarList items={records.mostTitles} color="#c99a14" renderLeft={CountryLeft} renderValue={(it) => <span>{it.value}<span className="text-ink-400 text-xs">×</span></span>} />
        </Panel>
        <Panel title="Mais participações" icon={<CalendarDays size={18} strokeWidth={2.5} />}>
          <BarList items={records.mostAppearances} color="#564c33" renderLeft={CountryLeft} />
        </Panel>
        <Panel title="Mais vitórias" icon={<CircleCheck size={18} strokeWidth={2.5} />}>
          <BarList items={records.mostWins} color="#199a59" renderLeft={CountryLeft} />
        </Panel>
        <Panel title="Mais jogos disputados" icon={<Goal size={18} strokeWidth={2.5} />}>
          <BarList items={records.mostMatches} color="#756a4d" renderLeft={CountryLeft} />
        </Panel>
        <Panel title="Mais gols marcados" icon={<Target size={18} strokeWidth={2.5} />}>
          <BarList items={records.mostGoalsFor} color="#e02b1d" renderLeft={CountryLeft} />
        </Panel>
        <Panel title="Gols por edição" icon={<TrendingUp size={18} strokeWidth={2.5} />} sub="média/jogo">
          <BarList
            items={records.mostGoalsEdition.map((e) => ({ ...e, name: e.year }))}
            color="#c99a14"
            renderLeft={(it) => <Link to={`/edicao/${it.year}`} className="hover:text-flame-600">Copa {it.year}</Link>}
            renderValue={(it) => <span>{it.value} <span className="text-ink-400 text-xs">({it.avg})</span></span>}
          />
        </Panel>

        <Panel title="Maiores goleadas" icon={<Zap size={18} strokeWidth={2.5} />}>
          <div>{records.biggestWins.slice(0, 8).map((m, i) => <MatchRecord key={i} m={m} />)}</div>
        </Panel>
        <Panel title="Jogos com mais gols" icon={<Flame size={18} strokeWidth={2.5} />}>
          <div>{records.highestScoring.slice(0, 8).map((m, i) => <MatchRecord key={i} m={m} />)}</div>
        </Panel>
        <Panel title="Artilheiros de todos os tempos" icon={<Footprints size={18} strokeWidth={2.5} />} sub="todas as Copas, 1930–2026">
          <BarList
            items={records.topScorers}
            color="#c99a14"
            renderLeft={(it) => (
              <span className="inline-flex items-center gap-2 min-w-0">
                {it.teams?.[0] && <Flag name={it.teams[0]} size={14} />}
                <span className="truncate">{it.name}</span>
              </span>
            )}
          />
        </Panel>
      </div>

      {/* ============ RECORDES INTERNACIONAIS ============ */}
      <IntlRecords />
    </div>
  )
}

function IntlRecords() {
  const s = intlSummary
  const nf = (n) => n.toLocaleString('pt-BR')
  const catTotal = s.byCat.reduce((a, c) => a + c.n, 0)
  const scorers = players.slice(0, 10).map((p) => ({ ...p, value: p.goals }))

  return (
    <section className="space-y-6 pt-2">
      <SectionTitle icon={<Globe size={22} strokeWidth={2.5} />} sub="Todas as partidas entre seleções — amistosos, eliminatórias, torneios continentais e Copas, de 1872 a hoje.">
        Recordes internacionais
      </SectionTitle>

      <p className="text-xs text-ink-500 -mt-2 pl-6 leading-relaxed">
        <TriangleAlert size={14} className="inline -mt-0.5" /> Os artilheiros consideram apenas gols com autor registrado na base; eras antigas são parciais.
      </p>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Stat label="Jogos disputados" value={nf(s.totalMatches)} icon={<Goal size={14} />} />
        <Stat label="Gols marcados" value={nf(s.totalGoals)} accent="flame" icon={<Target size={14} />} />
        <Stat label="Seleções" value={nf(s.teams)} accent="pitch" icon={<FlagIcon size={14} />} />
        <Stat label="Período" value={`${s.span[0]}–${s.span[1]}`} accent="gold" icon={<CalendarDays size={14} />} />
      </div>

      {/* Team leaderboards */}
      <div className="grid md:grid-cols-3 gap-4">
        <Panel title="Mais jogos" icon={<Goal size={18} strokeWidth={2.5} />}>
          <BarList items={s.leaders.matches} color="#756a4d" renderLeft={TeamLeft}
            renderValue={(it) => <span className="font-bold tnum">{nf(it.value)}</span>} />
        </Panel>
        <Panel title="Mais vitórias" icon={<CircleCheck size={18} strokeWidth={2.5} />}>
          <BarList items={s.leaders.wins} color="#199a59" renderLeft={TeamLeft}
            renderValue={(it) => <span className="font-bold tnum">{nf(it.value)}</span>} />
        </Panel>
        <Panel title="Mais gols" icon={<Target size={18} strokeWidth={2.5} />}>
          <BarList items={s.leaders.goals} color="#e02b1d" renderLeft={TeamLeft}
            renderValue={(it) => <span className="font-bold tnum">{nf(it.value)}</span>} />
        </Panel>
      </div>

      {/* Scorers + rivalries */}
      <div className="grid md:grid-cols-2 gap-4">
        <Panel title="Maiores artilheiros internacionais" icon={<Footprints size={18} strokeWidth={2.5} />} sub="autor registrado">
          <BarList
            items={scorers}
            color="#c99a14"
            renderLeft={(it) => (
              <span className="inline-flex items-center gap-2 min-w-0">
                <Flag code={it.iso} name={it.team} size={16} />
                <span className="truncate font-medium">{it.name}</span>
                <span className="text-ink-400 text-xs shrink-0">·</span>
                <span className="min-w-0"><IntlName name={it.team} /></span>
              </span>
            )}
            renderValue={(it) => <span className="font-bold tnum text-gold-600">{nf(it.goals)}</span>}
          />
        </Panel>

        <Panel title="Rivalidades históricas" icon={<Flame size={18} strokeWidth={2.5} />} sub="mais confrontos">
          <div>
            {s.rivalries.slice(0, 8).map((r, i) => (
              <div key={i} className="flex items-center gap-2 py-2 border-t border-ink-950/10 first:border-0 text-sm">
                <span className="w-5 text-right text-xs text-ink-500 tnum shrink-0">{i + 1}</span>
                <span className="flex items-center gap-1.5 flex-1 min-w-0">
                  <Flag name={r.a} size={15} />
                  <span className="truncate">{ptName(r.a)}</span>
                  <span className="text-ink-400 px-0.5 shrink-0">×</span>
                  <Flag name={r.b} size={15} />
                  <span className="truncate">{ptName(r.b)}</span>
                </span>
                <span className="tnum font-bold text-ink-950 shrink-0">{nf(r.n)}<span className="text-ink-400 text-xs font-normal"> jogos</span></span>
              </div>
            ))}
          </div>
        </Panel>
      </div>

      {/* Matches by tournament type */}
      <Panel title="Jogos por tipo de torneio" icon={<BarChart3 size={18} strokeWidth={2.5} />} sub={`${nf(catTotal)} no total`}>
        <div className="flex h-3 w-full overflow-hidden bg-paper-200 mb-4">
          {s.byCat.map((c) => (
            <div key={c.cat} title={`${c.label}: ${nf(c.n)}`}
              style={{ width: `${(c.n / catTotal) * 100}%`, background: CAT_COLOR[c.cat] || '#cdc3a4' }} />
          ))}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-5 gap-y-2">
          {s.byCat.map((c) => (
            <div key={c.cat} className="flex items-center gap-2 text-sm">
              <span className="w-2.5 h-2.5 shrink-0" style={{ background: CAT_COLOR[c.cat] || '#cdc3a4' }} />
              <span className="truncate text-ink-700">{c.label}</span>
              <span className="ml-auto tnum font-semibold text-ink-950">{nf(c.n)}</span>
              <span className="text-ink-400 text-xs tnum w-9 text-right shrink-0">{Math.round((c.n / catTotal) * 100)}%</span>
            </div>
          ))}
        </div>
      </Panel>
    </section>
  )
}
