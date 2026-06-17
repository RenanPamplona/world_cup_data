import { useParams, Link } from 'react-router-dom'
import { Trophy, TrendingUp, Sigma, CalendarDays, Goal } from 'lucide-react'
import { getCountry, matchesOfCountry, confedColor } from '../lib/data'
import { Card, Flag, SectionTitle, Stat, Medal, Pill, Breadcrumb } from '../components/ui'
import { PlacementChart } from '../components/charts'
import { MatchList } from '../components/match'
import { CountryIntl } from '../components/intl'
import { ptName } from '../lib/names'
import { pct } from '../lib/format'
import NotFound from './NotFound'

export default function Country() {
  const { name } = useParams()
  const c = getCountry(decodeURIComponent(name))
  if (!c) return <NotFound />

  const games = matchesOfCountry(c.name)
  const played = games.filter((m) => m.ft)
  const recent = [...played].reverse().slice(0, 8)
  const winPct = pct(c.W, c.P)
  const finishByYear = new Map(c.finishes.map((f) => [f.year, f]))

  return (
    <div className="space-y-10">
      {/* header */}
      <div>
        <Breadcrumb items={[{ label: 'Início', to: '/' }, { label: 'Seleções', to: '/selecoes' }, { label: ptName(c.name) }]} />
        <div className="mt-3 flex items-center gap-4">
          <Flag name={c.name} size={56} />
          <div>
            <h1 className="headline text-3xl sm:text-5xl text-ink-950">{ptName(c.name)}</h1>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <Pill style={{ color: confedColor(c.confed) }} className="!bg-paper-200">{c.confed} · {c.continent}</Pill>
              {c.titlesCount > 0 && <Pill color="gold"><Trophy size={14} strokeWidth={2.5} />{' '}{c.titlesCount}× campeão</Pill>}
              <span className="text-sm text-ink-500">{c.firstYear}–{c.lastYear}</span>
            </div>
          </div>
        </div>
      </div>

      {/* headline stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Stat label="Participações" value={c.appearancesCount} accent="ink" />
        <Stat label="Melhor campanha" value={c.bestFinish ? c.bestFinish.label : '—'} sub={c.bestFinish ? c.bestFinish.years.join(', ') : ''} accent="gold" />
        <Stat label="Títulos" value={c.titlesCount} sub={c.titles.join(', ')} accent="gold" />
        <Stat label="Aproveitamento" value={`${winPct}%`} sub={`${c.W}V ${c.D}E ${c.L}D`} accent="pitch" />
      </div>

      {/* placement chart */}
      {c.finishes.length > 0 && (
        <section>
          <SectionTitle icon={<TrendingUp size={22} strokeWidth={2.5} />} sub="Posição final em cada Copa disputada (passe o mouse nos pontos)">Trajetória nas Copas</SectionTitle>
          <Card className="p-5">
            <PlacementChart finishes={c.finishes} />
          </Card>
        </section>
      )}

      {/* full record + appearances */}
      <div className="grid lg:grid-cols-[1fr_1.2fr] gap-6">
        <section>
          <SectionTitle icon={<Sigma size={22} strokeWidth={2.5} />}>Retrospecto geral</SectionTitle>
          <Card className="p-5 space-y-3">
            <div className="grid grid-cols-3 gap-3 text-center">
              {[['Jogos', c.P], ['Vitórias', c.W], ['Empates', c.D], ['Derrotas', c.L], ['Gols pró', c.GF], ['Gols contra', c.GA]].map(([l, v]) => (
                <div key={l}><div className="text-xl font-display font-bold tnum text-ink-950">{v}</div><div className="text-[10px] uppercase text-ink-500">{l}</div></div>
              ))}
            </div>
            <div className="h-2 rounded-none overflow-hidden flex">
              <div style={{ width: `${pct(c.W, c.P)}%` }} className="bg-pitch-500" title={`${c.W} vitórias`} />
              <div style={{ width: `${pct(c.D, c.P)}%` }} className="bg-ink-300" title={`${c.D} empates`} />
              <div style={{ width: `${pct(c.L, c.P)}%` }} className="bg-flame-500" title={`${c.L} derrotas`} />
            </div>
            <div className="grid sm:grid-cols-2 gap-3 pt-2">
              {c.biggestWin && (
                <div className="rounded-none bg-pitch-100 ring-1 ring-pitch-600/35 px-3 py-2">
                  <div className="text-[10px] uppercase text-pitch-700">Maior vitória</div>
                  <div className="text-sm flex items-center gap-1.5 mt-0.5">
                    <Flag name={c.biggestWin.opp} size={15} />
                    <span className="font-mono font-bold text-ink-950">{c.biggestWin.gf}–{c.biggestWin.ga}</span>
                    <span className="text-ink-500 truncate">vs {ptName(c.biggestWin.opp)} · {c.biggestWin.year}</span>
                  </div>
                </div>
              )}
              {c.biggestLoss && (
                <div className="rounded-none bg-flame-100 ring-1 ring-flame-600/35 px-3 py-2">
                  <div className="text-[10px] uppercase text-flame-700">Maior derrota</div>
                  <div className="text-sm flex items-center gap-1.5 mt-0.5">
                    <Flag name={c.biggestLoss.opp} size={15} />
                    <span className="font-mono font-bold text-ink-950">{c.biggestLoss.gf}–{c.biggestLoss.ga}</span>
                    <span className="text-ink-500 truncate">vs {ptName(c.biggestLoss.opp)} · {c.biggestLoss.year}</span>
                  </div>
                </div>
              )}
            </div>
          </Card>
        </section>

        <section>
          <SectionTitle icon={<CalendarDays size={22} strokeWidth={2.5} />}>Campanha por edição</SectionTitle>
          <Card className="p-2 max-h-[420px] overflow-y-auto">
            <div className="divide-y divide-ink-950/10">
              {[...c.appearances].reverse().map((y) => {
                const f = finishByYear.get(y)
                return (
                  <Link key={y} to={`/edicao/${y}`} className="flex items-center gap-3 px-3 py-2.5 hover:bg-paper-200 rounded-none">
                    <span className="font-display font-bold tnum w-12">{y}</span>
                    {f ? (
                      <>
                        {f.rank <= 4 && <Medal rank={f.rank} />}
                        <span className={`text-sm ${f.rank === 1 ? 'text-gold-600 font-semibold' : 'text-ink-700'}`}>{f.label}</span>
                      </>
                    ) : <Pill color="pitch">em andamento</Pill>}
                    <span className="ml-auto text-ink-400 text-xs">ver edição →</span>
                  </Link>
                )
              })}
            </div>
          </Card>
        </section>
      </div>

      {/* recent matches */}
      <section>
        <SectionTitle icon={<Goal size={22} strokeWidth={2.5} />} right={<Link to={`/confronto`} className="text-sm font-bold uppercase tracking-wide text-flame-600 hover:text-flame-700">Comparar com outra seleção →</Link>}>
          Últimos jogos em Copas
        </SectionTitle>
        <Card className="p-2">
          <MatchList matches={recent} showStage showDate />
        </Card>
      </section>

      {/* full international record (all national-team matches, fetched at runtime) */}
      <CountryIntl key={c.name} name={c.name} />
    </div>
  )
}
