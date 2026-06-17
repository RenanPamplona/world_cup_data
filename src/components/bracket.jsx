import { Flag } from './ui'
import { Link } from 'react-router-dom'
import { winnerName } from '../lib/data'
import { ptName } from '../lib/names'

function BracketTeam({ name, real, win, score }) {
  const inner = (
    <div className={`flex items-center justify-between gap-2 px-2.5 py-1.5 ${win ? 'bg-gold-100' : ''}`}>
      <span className="flex items-center gap-2 min-w-0">
        {real ? <Flag name={name} size={16} /> : <span className="w-[22px]" />}
        <span className={`truncate text-[13px] ${win ? 'font-bold text-gold-700' : real ? 'text-ink-800' : 'text-ink-400 italic'}`}>{real ? ptName(name) : name}</span>
      </span>
      {score != null && <span className={`tnum text-[13px] font-mono ${win ? 'text-gold-700 font-bold' : 'text-ink-600'}`}>{score}</span>}
    </div>
  )
  return real ? <Link to={`/selecao/${encodeURIComponent(name)}`} className="block hover:bg-paper-200 rounded-none transition-colors">{inner}</Link> : inner
}

function BracketCard({ m }) {
  const win = winnerName(m)
  const s = m.p || m.et || m.ft
  return (
    <div className="glass rounded-none overflow-hidden w-[210px] divide-y divide-ink-950/10">
      <BracketTeam name={m.t1} real={m.r1} win={win === m.t1} score={m.ft ? s[0] : null} />
      <BracketTeam name={m.t2} real={m.r2} win={win === m.t2} score={m.ft ? s[1] : null} />
      {m.p && <div className="px-2.5 py-0.5 text-[10px] text-ink-500 text-center bg-paper-200">pênaltis {m.p[0]}–{m.p[1]}</div>}
    </div>
  )
}

export function Bracket({ rounds }) {
  return (
    <div className="overflow-x-auto no-scrollbar -mx-4 px-4 pb-2">
      <div className="flex gap-5 min-w-max">
        {rounds.map((r) => (
          <div key={r.stage} className="flex flex-col gap-3">
            <div className="text-[11px] uppercase tracking-wider font-semibold text-flame-600 text-center">{r.label}</div>
            <div className="flex flex-col gap-3 justify-around h-full">
              {r.matches.map((m, i) => <BracketCard key={i} m={m} />)}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
