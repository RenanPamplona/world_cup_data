import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Swords, CircleHelp, ScrollText, Globe } from 'lucide-react'
import { headToHead, getCountry, hasIntl, intlInfo, loadIntlCountry } from '../lib/data'
import { Card, Flag, SectionTitle, Empty } from '../components/ui'
import { CountryPicker } from '../components/picker'
import { MatchList } from '../components/match'
import { IntlMatchList } from '../components/intl'
import { ptName } from '../lib/names'

function Side({ name }) {
  return (
    <div className="flex flex-col items-center gap-2 flex-1 min-w-0">
      <Flag name={name} size={44} />
      <div className="font-display text-lg uppercase tracking-wide text-center truncate w-full">{ptName(name)}</div>
    </div>
  )
}

function ScoreCard({ teamA, teamB, agg, total }) {
  return (
    <Card className="p-6">
      <div className="flex items-center gap-4">
        <Side name={teamA} />
        <div className="text-center px-2">
          <div className="kicker text-ink-500">{agg.games} {agg.games === 1 ? 'jogo' : 'jogos'}</div>
          <div className="font-display text-3xl sm:text-4xl tnum flex items-center gap-2 mt-1">
            <span className="text-pitch-600">{agg.aWins}</span>
            <span className="text-ink-400 text-xl">–</span>
            <span className="text-ink-600">{agg.draws}</span>
            <span className="text-ink-400 text-xl">–</span>
            <span className="text-flame-600">{agg.bWins}</span>
          </div>
          <div className="text-[10px] text-ink-400 mt-1 tracking-wider">V – E – V</div>
        </div>
        <Side name={teamB} />
      </div>
      <div className="mt-5 h-2.5 overflow-hidden flex bg-paper-200 border border-ink-950/15">
        <div style={{ width: `${(agg.aWins / total) * 100}%` }} className="bg-pitch-500" />
        <div style={{ width: `${(agg.draws / total) * 100}%` }} className="bg-ink-400" />
        <div style={{ width: `${(agg.bWins / total) * 100}%` }} className="bg-flame-500" />
      </div>
      <div className="mt-4 flex items-center justify-between text-sm">
        <div className="text-pitch-600"><span className="font-bold tnum">{agg.aGoals}</span> <span className="text-ink-500">gols</span></div>
        <div className="kicker text-ink-500">Gols marcados</div>
        <div className="text-flame-600"><span className="font-bold tnum">{agg.bGoals}</span> <span className="text-ink-500">gols</span></div>
      </div>
    </Card>
  )
}

export default function H2H() {
  const { a, b } = useParams()
  const nav = useNavigate()
  const [teamA, setTeamA] = useState(a ? decodeURIComponent(a) : null)
  const [teamB, setTeamB] = useState(b ? decodeURIComponent(b) : null)
  const [mode, setMode] = useState('all') // 'all' = todas as competições, 'wc' = só Copas
  const [intlData, setIntlData] = useState(null)

  useEffect(() => {
    if (teamA && teamB) nav(`/confronto/${encodeURIComponent(teamA)}/${encodeURIComponent(teamB)}`, { replace: true })
  }, [teamA, teamB, nav])

  const valid = teamA && teamB && getCountry(teamA) && getCountry(teamB)
  const canAll = valid && hasIntl(teamA) && hasIntl(teamB)
  const pairKey = valid ? `${teamA}|${teamB}` : ''

  // load all-competitions head-to-head from team A's intl file (state set only async)
  useEffect(() => {
    if (!valid || !canAll) return
    let alive = true
    const intlB = intlInfo(teamB)?.name
    loadIntlCountry(teamA).then((d) => {
      if (!alive || !d) return
      const rec = d.h2h[intlB] || [0, 0, 0, 0, 0, 0]
      const list = d.matches.filter((m) => m.o === intlB)
      setIntlData({
        key: pairKey,
        agg: { games: rec[0], aWins: rec[1], draws: rec[2], bWins: rec[3], aGoals: rec[4], bGoals: rec[5] },
        matches: [...list].reverse(),
      })
    })
    return () => { alive = false }
  }, [teamA, teamB, valid, canAll, pairKey])

  const intlH = intlData && intlData.key === pairKey ? intlData : null
  const intlLoading = mode === 'all' && canAll && !intlH
  const wc = valid ? headToHead(teamA, teamB) : null

  return (
    <div className="space-y-8">
      <SectionTitle icon={<Swords size={22} strokeWidth={2.5} />} sub="Todo o histórico entre duas seleções — em Copas ou em todas as competições">Confronto direto</SectionTitle>

      <div className="grid sm:grid-cols-[1fr_auto_1fr] items-center gap-3">
        <CountryPicker value={teamA} exclude={teamB} onChange={setTeamA} placeholder="Primeira seleção…" />
        <div className="text-center text-ink-400 font-display text-2xl">×</div>
        <CountryPicker value={teamB} exclude={teamA} onChange={setTeamB} placeholder="Segunda seleção…" />
      </div>

      {valid && (
        <div className="flex items-center gap-1.5">
          {[['all', 'Todas as competições'], ['wc', 'Só em Copas']].map(([k, label]) => (
            <button
              key={k}
              onClick={() => setMode(k)}
              disabled={k === 'all' && !canAll}
              className={`px-3.5 py-1.5 text-sm font-bold uppercase tracking-wide transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${
                mode === k ? 'bg-ink-950 text-paper-50' : 'text-ink-600 hover:bg-paper-200'
              }`}
            >
              {label}
            </button>
          ))}
          {!canAll && <span className="text-xs text-ink-500 ml-2">série internacional indisponível p/ uma das seleções</span>}
        </div>
      )}

      {!valid && <Empty icon={<Swords size={32} strokeWidth={1.75} />}>Escolha duas seleções para ver o retrospecto completo.</Empty>}

      {/* ---- WC-only mode ---- */}
      {valid && mode === 'wc' && (
        wc.games === 0
          ? <Empty icon={<CircleHelp size={32} strokeWidth={1.75} />}>{ptName(teamA)} e {ptName(teamB)} nunca se enfrentaram em uma Copa do Mundo.</Empty>
          : (
            <>
              <ScoreCard teamA={teamA} teamB={teamB} agg={wc} total={wc.games || 1} />
              <section>
                <SectionTitle icon={<ScrollText size={22} strokeWidth={2.5} />}>Jogos em Copas</SectionTitle>
                <Card className="p-2"><MatchList matches={[...wc.matches].reverse()} showStage showDate /></Card>
              </section>
            </>
          )
      )}

      {/* ---- all-competitions mode ---- */}
      {valid && mode === 'all' && canAll && (
        intlLoading
          ? <Card className="p-6"><div className="text-sm text-ink-500 animate-pulse">Carregando confronto completo…</div></Card>
          : intlH && intlH.agg.games === 0
            ? <Empty icon={<CircleHelp size={32} strokeWidth={1.75} />}>{ptName(teamA)} e {ptName(teamB)} nunca se enfrentaram (em jogos registrados).</Empty>
            : intlH && (
              <>
                <ScoreCard teamA={teamA} teamB={teamB} agg={intlH.agg} total={intlH.agg.games || 1} />
                <section>
                  <SectionTitle icon={<ScrollText size={22} strokeWidth={2.5} />} sub="Amistosos, eliminatórias, torneios continentais e Copas">Todos os jogos</SectionTitle>
                  <Card className="p-2"><IntlMatchList matches={intlH.matches} /></Card>
                </section>
              </>
            )
      )}

      {valid && mode === 'all' && !canAll && (
        <Empty icon={<Globe size={32} strokeWidth={1.75} />}>Use o modo "Só em Copas" — não há série internacional completa para uma das seleções nesta base.</Empty>
      )}
    </div>
  )
}
