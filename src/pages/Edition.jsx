import { useParams, Link } from 'react-router-dom'
import { useState } from 'react'
import { Goal, Target, ClipboardList, LandPlot, Trophy, Footprints, ChevronRight } from 'lucide-react'
import { getEdition, matchesOfYear, groupStandings, knockout, hasKnockout, championPath } from '../lib/data'
import { Card, Flag, SectionTitle, Stat, Medal, Pill, Breadcrumb } from '../components/ui'
import { GroupTable } from '../components/standings'
import { Bracket } from '../components/bracket'
import { MatchList } from '../components/match'
import { ptName } from '../lib/names'
import NotFound from './NotFound'

/* #12 — the champion's run, group to final, as a horizontal trail */
function ChampionPath({ year, champion }) {
  const run = championPath(year)
  if (!run?.matches?.length) return null
  return (
    <section>
      <SectionTitle icon={<Footprints size={22} strokeWidth={2.5} />} sub={`A campanha de ${ptName(champion)}, jogo a jogo até a taça`}>
        Caminho do campeão
      </SectionTitle>
      <div className="overflow-x-auto no-scrollbar -mx-1 px-1">
        <div className="flex items-stretch gap-2 min-w-max">
          {run.matches.map((m, i) => {
            const isHome = m.t1 === champion
            const cg = m.ft ? (m.et || m.ft)[isHome ? 0 : 1] : null
            const og = m.ft ? (m.et || m.ft)[isHome ? 1 : 0] : null
            const opp = isHome ? m.t2 : m.t1
            const oppReal = isHome ? m.r2 : m.r1
            const isFinal = m.stage === 'final'
            const res = cg == null ? 'n' : cg > og ? 'w' : cg < og ? 'l' : 'd'
            const resColor = res === 'w' ? 'text-pitch-600' : res === 'l' ? 'text-flame-600' : 'text-ink-500'
            return (
              <div key={m.num ?? i} className="flex items-center gap-2">
                <div className={`glass rounded-none p-3 w-[150px] ${isFinal ? 'ring-2 ring-gold-500' : ''}`}>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] uppercase tracking-wide text-ink-500 truncate">{m.sLabel}</span>
                    {isFinal && <Trophy size={13} strokeWidth={2.5} className="text-gold-600 shrink-0" />}
                  </div>
                  <div className="mt-2 flex items-center gap-1.5">
                    {oppReal && <Flag name={opp} size={16} />}
                    <span className="text-sm truncate text-ink-800">{oppReal ? ptName(opp) : opp}</span>
                  </div>
                  <div className={`mt-1 font-mono font-bold text-lg tnum ${resColor}`}>
                    {cg == null ? '—' : `${cg}–${og}`}
                    {m.p && <span className="text-[10px] font-sans font-normal text-ink-500"> (pên {m.p[isHome ? 0 : 1]}–{m.p[isHome ? 1 : 0]})</span>}
                  </div>
                </div>
                {i < run.matches.length - 1 && <ChevronRight size={16} strokeWidth={2.5} className="text-ink-300 shrink-0" />}
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

function PodiumCard({ rank, name }) {
  const ring = rank === 1 ? 'ring-gold-600/40 bg-gold-100' : 'ring-ink-950/20 bg-paper-200'
  return (
    <Link to={`/selecao/${encodeURIComponent(name)}`} className={`flex items-center gap-3 rounded-none ring-1 ${ring} px-4 py-3 transition`}>
      <Medal rank={rank} />
      <Flag name={name} size={rank === 1 ? 32 : 24} />
      <div className="min-w-0">
        <div className={`font-semibold truncate ${rank === 1 ? 'text-gold-700' : ''}`}>{ptName(name)}</div>
        <div className="text-[11px] text-ink-500">{['Campeão', 'Vice-campeão', '3º lugar', '4º lugar'][rank - 1]}</div>
      </div>
    </Link>
  )
}

export default function Edition() {
  const { year } = useParams()
  const ed = getEdition(year)
  const [showAll, setShowAll] = useState(false)
  if (!ed) return <NotFound />

  const groups = groupStandings(ed.year)
  const ko = hasKnockout(ed.year) ? knockout(ed.year) : []
  const allMatches = matchesOfYear(ed.year).filter((m) => m.ft)
  const byStage = []
  const seen = {}
  for (const m of [...allMatches].sort((a, b) => a.sOrd - b.sOrd || (a.date || '').localeCompare(b.date || ''))) {
    if (!seen[m.sLabel]) { seen[m.sLabel] = { label: m.sLabel, matches: [] }; byStage.push(seen[m.sLabel]) }
    seen[m.sLabel].matches.push(m)
  }

  return (
    <div className="space-y-10">
      {/* header */}
      <div>
        <Breadcrumb items={[{ label: 'Início', to: '/' }, { label: 'Edições', to: '/edicoes' }, { label: `Copa ${ed.year}` }]} />
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2">
          <h1 className="headline text-4xl sm:text-5xl text-ink-950 uppercase tracking-wide">{`Copa ${ed.year}`}</h1>
          <div className="flex items-center gap-2 text-ink-600">
            {ed.host.map((h) => <Flag key={h} name={h} size={22} />)}
            <span>{ed.host.map(ptName).join(' · ')}</span>
          </div>
          {!ed.complete && <Pill color="pitch"><span className="w-2 h-2 rounded-full bg-flame-500 animate-pulse" /> em andamento</Pill>}
        </div>
      </div>

      {/* podium + stats */}
      <div className="grid lg:grid-cols-[1.3fr_1fr] gap-6">
        {ed.complete ? (
          <Card className="p-5">
            <div className="text-xs uppercase tracking-wider text-ink-500 font-semibold mb-3">Pódio</div>
            <div className="space-y-2">
              <PodiumCard rank={1} name={ed.podium.champion} />
              <div className="grid sm:grid-cols-2 gap-2">
                <PodiumCard rank={2} name={ed.podium.runnerUp} />
                <PodiumCard rank={3} name={ed.podium.third} />
                <PodiumCard rank={4} name={ed.podium.fourth} />
              </div>
            </div>
            {ed.finalSummary && (
              <div className="mt-4 text-sm text-ink-600 border-t border-ink-950/12 pt-3">
                <span className="text-ink-500">Final:</span> {ptName(ed.finalSummary.t1)} <span className="font-mono text-ink-950 font-semibold">{ed.finalSummary.score}</span> {ptName(ed.finalSummary.t2)}
              </div>
            )}
          </Card>
        ) : (
          <Card className="p-5 flex items-center justify-center text-center">
            <div>
              <div className="flex justify-center mb-2 text-ink-400"><Goal size={40} strokeWidth={1.5} /></div>
              <div className="font-semibold">Torneio em andamento</div>
              <div className="text-sm text-ink-500 mt-1">{ed.totalMatches} de {matchesOfYear(ed.year).length} jogos disputados</div>
            </div>
          </Card>
        )}
        <div className="grid grid-cols-2 gap-3 content-start">
          <Stat label="Seleções" value={ed.teamsCount} accent="ink" />
          <Stat label="Jogos" value={ed.totalMatches} accent="ink" />
          <Stat label="Gols" value={ed.totalGoals} accent="pitch" />
          <Stat label="Média/jogo" value={ed.avgGoals} accent="gold" />
        </div>
      </div>

      {/* #12 champion path */}
      {ed.complete && ed.podium?.champion && <ChampionPath year={ed.year} champion={ed.podium.champion} />}

      {/* top scorers */}
      {ed.hasGoalData && ed.topScorers.length > 0 && (
        <section>
          <SectionTitle icon={<Target size={22} strokeWidth={2.5} />} sub="Artilheiros da edição">Artilharia</SectionTitle>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {ed.topScorers.slice(0, 5).map((s, i) => (
              <Card key={s.name} className="p-4">
                <div className="flex items-center gap-2">
                  <Flag name={s.team} size={18} />
                  <span className="text-2xl font-display font-bold text-gold-600 tnum ml-auto">{s.goals}</span>
                </div>
                <div className="mt-1 font-medium text-sm truncate">{s.name}</div>
                <div className="text-[11px] text-ink-500">{i === 0 ? <><Trophy size={12} className="inline -mt-0.5 text-gold-600" /> Chuteira de Ouro</> : `${s.goals} gols`}</div>
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* groups */}
      {groups.length > 0 && (
        <section>
          <SectionTitle icon={<ClipboardList size={22} strokeWidth={2.5} />} sub="Classificação final da fase de grupos (3 pts por vitória)">Grupos</SectionTitle>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {groups.map((g) => <GroupTable key={g.name} group={g} />)}
          </div>
        </section>
      )}

      {/* bracket */}
      {ko.length > 0 && (
        <section>
          <SectionTitle icon={<LandPlot size={22} strokeWidth={2.5} />} sub="Fases eliminatórias">Mata-mata</SectionTitle>
          <Card className="p-5">
            <Bracket rounds={ko} />
          </Card>
        </section>
      )}

      {/* all matches */}
      <section>
        <SectionTitle icon={<Goal size={22} strokeWidth={2.5} />} right={
          <button onClick={() => setShowAll((v) => !v)} className="text-sm text-flame-600 hover:text-flame-700">
            {showAll ? 'Recolher' : `Ver todos (${allMatches.length})`}
          </button>
        }>Todos os jogos</SectionTitle>
        {(showAll ? byStage : byStage.slice(0, 1)).map((s) => (
          <div key={s.label} className="mb-4">
            <div className="text-xs uppercase tracking-wider text-ink-500 font-semibold mb-1 px-1">{s.label}</div>
            <Card className="p-2">
              <MatchList matches={s.matches} showStage={false} showScorers={ed.hasGoalData} />
            </Card>
          </div>
        ))}
        {!showAll && byStage.length > 1 && (
          <button onClick={() => setShowAll(true)} className="w-full py-3 text-sm text-ink-600 hover:text-ink-950 glass rounded-none glass-hover">
            Mostrar todas as {byStage.length} fases →
          </button>
        )}
      </section>
    </div>
  )
}
