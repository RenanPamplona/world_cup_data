import { useState, useEffect, useMemo, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { Radio, Wand2, Trophy, Share2, RotateCcw, Check } from 'lucide-react'
import { resolveBracket2026 } from '../lib/data'
import { Flag } from './ui'
import { ptName } from '../lib/names'

const STORE_KEY = 'palpite2026'
const NUM0 = 73 // first knockout match number

/* picks <-> compact positional code (one char per ko match: 0 none / 1 top / 2 bottom) */
function encodePicks(picks) {
  const arr = Array(32).fill('0')
  for (const [num, side] of Object.entries(picks)) {
    const i = Number(num) - NUM0
    if (i >= 0 && i < 32) arr[i] = side === 'team1' ? '1' : '2'
  }
  return arr.join('').replace(/0+$/, '')
}
function decodePicks(code) {
  const picks = {}
  for (let i = 0; i < (code || '').length; i++) {
    const ch = code[i]
    if (ch === '1' || ch === '2') picks[NUM0 + i] = ch === '1' ? 'team1' : 'team2'
  }
  return picks
}

function TeamSlot({ team, side, isWinner, faded, pickable, onPick }) {
  const name = team.name
  const base = `flex items-center justify-between gap-2 px-2.5 py-1.5 w-full text-left transition-colors ${isWinner ? 'bg-gold-100' : faded ? 'opacity-45' : ''}`
  const label = (
    <span className="flex items-center gap-2 min-w-0" title={team.projected ? 'Projeção pela classificação atual' : undefined}>
      {name ? <Flag name={name} size={16} /> : <span className="w-[22px] shrink-0 text-center text-ink-300">·</span>}
      <span className={`truncate text-[13px] ${isWinner ? 'font-bold text-gold-700' : name ? (team.projected ? 'text-ink-500 italic' : 'text-ink-800') : 'text-ink-400 italic'}`}>
        {name ? ptName(name) : team.label}
      </span>
      {team.projected && <span className="shrink-0 text-[9px] text-ink-400 uppercase tracking-wide">proj</span>}
    </span>
  )
  const score = team.score != null && <span className={`tnum text-[13px] font-mono shrink-0 ${isWinner ? 'text-gold-700 font-bold' : 'text-ink-600'}`}>{team.score}</span>
  if (pickable) {
    return <button type="button" onClick={() => onPick(side)} className={`${base} hover:bg-paper-200 cursor-pointer`}>{label}{score}</button>
  }
  if (name) {
    return <Link to={`/selecao/${encodeURIComponent(name)}`} className={`${base} hover:bg-paper-200`}>{label}{score}</Link>
  }
  return <div className={base}>{label}{score}</div>
}

function MatchCard({ m, sim, onPick }) {
  const t1 = { ...m.t1, score: m.score ? m.score[0] : null }
  const t2 = { ...m.t2, score: m.score ? m.score[1] : null }
  const win = m.winner
  // in sim mode a future match is pickable once both feeders resolved and it hasn't actually happened
  const canPick = sim && !m.played && !!t1.name && !!t2.name
  return (
    <div className="glass rounded-none overflow-hidden w-[208px] divide-y divide-ink-950/10">
      <TeamSlot team={t1} side="team1" isWinner={!!win && win === t1.name} faded={!!win && win !== t1.name} pickable={canPick} onPick={(s) => onPick(m.num, s)} />
      <TeamSlot team={t2} side="team2" isWinner={!!win && win === t2.name} faded={!!win && win !== t2.name} pickable={canPick} onPick={(s) => onPick(m.num, s)} />
      <div className="flex items-center justify-between px-2.5 py-0.5 bg-paper-200 text-[10px] text-ink-500">
        <span>#{m.num}</span>
        {m.pens ? <span>pên {m.pens[0]}–{m.pens[1]}</span>
          : m.played ? <span className="text-pitch-600 font-semibold">fim</span>
          : m.picked ? <span className="text-flame-600 font-semibold">palpite</span>
          : <span>{m.date?.slice(5).replace('-', '/') || ''}</span>}
      </div>
    </div>
  )
}

// initial picks/mode from URL (?palpite=) or localStorage — read once, browser-only
function readInitial() {
  if (typeof window === 'undefined') return { picks: {}, sim: false }
  const code = new URLSearchParams(window.location.search).get('palpite')
  if (code) return { picks: decodePicks(code), sim: true }
  try {
    const saved = window.localStorage.getItem(STORE_KEY)
    if (saved) return { picks: JSON.parse(saved), sim: false }
  } catch { /* ignore */ }
  return { picks: {}, sim: false }
}

export function LiveBracket() {
  const [sim, setSim] = useState(() => readInitial().sim)
  const [picks, setPicks] = useState(() => readInitial().picks)
  const [copied, setCopied] = useState(false)

  // persist sim picks
  useEffect(() => {
    if (typeof window === 'undefined') return
    try { window.localStorage.setItem(STORE_KEY, JSON.stringify(picks)) } catch { /* ignore */ }
  }, [picks])

  const { rounds, groupsDone } = useMemo(() => resolveBracket2026(sim ? picks : {}), [sim, picks])

  const onPick = useCallback((num, side) => {
    setPicks((p) => ({ ...p, [num]: side }))
  }, [])
  const reset = useCallback(() => setPicks({}), [])
  const share = useCallback(() => {
    if (typeof window === 'undefined') return
    const url = `${window.location.origin}${window.location.pathname}?palpite=${encodePicks(picks)}`
    navigator.clipboard?.writeText(url).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1800) })
  }, [picks])

  const finalRound = rounds.find((r) => r.stage === 'final')
  const champion = finalRound?.matches[0]?.winner || null
  const picksCount = Object.keys(picks).length

  return (
    <div className="space-y-5">
      {/* mode switch + actions */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex gap-1 glass rounded-none p-1">
          <button onClick={() => setSim(false)}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-sm font-semibold transition-colors ${!sim ? 'bg-ink-950 text-paper-50' : 'text-ink-600 hover:text-ink-950'}`}>
            <Radio size={15} strokeWidth={2.5} /> Ao vivo
          </button>
          <button onClick={() => setSim(true)}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-sm font-semibold transition-colors ${sim ? 'bg-flame-500 text-paper-50' : 'text-ink-600 hover:text-ink-950'}`}>
            <Wand2 size={15} strokeWidth={2.5} /> Meu palpite
          </button>
        </div>
        {sim && (
          <>
            <button onClick={share} disabled={!picksCount}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-bold uppercase tracking-wide border-2 border-ink-950 bg-paper-50 hover:bg-paper-200 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
              {copied ? <><Check size={15} strokeWidth={2.5} className="text-pitch-600" /> Copiado!</> : <><Share2 size={15} strokeWidth={2.5} /> Compartilhar</>}
            </button>
            <button onClick={reset} disabled={!picksCount}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm text-ink-600 hover:text-flame-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
              <RotateCcw size={15} strokeWidth={2.5} /> Limpar
            </button>
          </>
        )}
      </div>

      {/* hint / champion banner */}
      {sim ? (
        champion ? (
          <div className="frame bg-gold-100 px-5 py-4 flex items-center gap-3">
            <Trophy size={28} strokeWidth={2.5} className="text-gold-600 shrink-0" />
            <div>
              <div className="text-[11px] uppercase tracking-wider text-gold-700 font-bold">Seu campeão</div>
              <Link to={`/selecao/${encodeURIComponent(champion)}`} className="headline text-2xl sm:text-3xl text-ink-950 hover:text-flame-600">{ptName(champion)}</Link>
            </div>
          </div>
        ) : (
          <p className="text-sm text-ink-600">Clique no time que você acha que avança em cada jogo já definido — o chaveamento se preenche sozinho até a final.</p>
        )
      ) : (
        !groupsDone && <p className="text-sm text-ink-600">A fase de grupos ainda está em andamento — os confrontos vão se definindo conforme os grupos fecham. Os jogos já decididos aparecem preenchidos.</p>
      )}

      {/* bracket columns */}
      <div className="overflow-x-auto no-scrollbar -mx-4 px-4 pb-2">
        <div className="flex gap-5 min-w-max">
          {rounds.map((r) => (
            <div key={r.stage} className="flex flex-col gap-3">
              <div className="text-[11px] uppercase tracking-wider font-semibold text-flame-600 text-center">{r.label}</div>
              <div className="flex flex-col gap-3 justify-around h-full">
                {r.matches.map((m) => <MatchCard key={m.num} m={m} sim={sim} onPick={onPick} />)}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
