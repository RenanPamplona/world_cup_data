import { Flag } from './ui'
import { Link } from 'react-router-dom'
import { scoreLine, winnerName } from '../lib/data'
import { ptName } from '../lib/names'
import { fmtDate } from '../lib/format'

function TeamSide({ name, real, align, win }) {
  const cls = `flex items-center gap-2 min-w-0 ${align === 'right' ? 'flex-row-reverse text-right' : ''}`
  const nameCls = `truncate ${win ? 'font-bold text-ink-950' : 'text-ink-700'}`
  if (!real) {
    return (
      <div className={cls}>
        <span className="text-ink-400 text-sm truncate italic">{name}</span>
      </div>
    )
  }
  return (
    <Link to={`/selecao/${encodeURIComponent(name)}`} className={`${cls} group`}>
      <Flag name={name} size={20} />
      <span className={`${nameCls} group-hover:text-flame-600 transition-colors`}>{ptName(name)}</span>
    </Link>
  )
}

function Goals({ goals, align }) {
  if (!goals?.length) return null
  return (
    <div className={`text-[11px] text-ink-600 leading-relaxed ${align === 'right' ? 'text-right' : ''}`}>
      {goals.map((g, i) => (
        <span key={i} className="inline-block">
          {g.og ? '⊘ ' : ''}{g.n} {g.m}'{g.pen ? ' (p)' : ''}{i < goals.length - 1 ? ', ' : ''}&nbsp;
        </span>
      ))}
    </div>
  )
}

export function MatchRow({ m, showStage = true, showDate = true, showScorers = false }) {
  const sl = scoreLine(m)
  const win = winnerName(m)
  const played = !!m.ft
  const tag = m.grp || (showStage ? m.sLabel : null)

  return (
    <div className="px-3 sm:px-4 py-2.5 hover:bg-paper-200 transition-colors">
      <div className="flex items-center gap-3">
        <div className="hidden sm:block w-24 shrink-0 text-[11px] text-ink-500 leading-tight">
          {showDate && <div>{fmtDate(m.date)}</div>}
          {tag && <div className="text-ink-400 truncate">{tag}</div>}
        </div>

        <div className="flex-1 grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-3 min-w-0">
          <TeamSide name={m.t1} real={m.r1} align="right" win={win === m.t1} />
          <div className="shrink-0">
            {played ? (
              <div className="px-2.5 py-1 bg-ink-950 font-mono font-bold text-sm tnum text-paper-50 text-center min-w-[58px]">
                {sl}
              </div>
            ) : (
              <div className="px-2.5 py-1 text-[11px] text-ink-500 text-center min-w-[58px] border border-ink-950/15">
                {m.time ? m.time.replace(' UTC', '') : 'a definir'}
              </div>
            )}
          </div>
          <TeamSide name={m.t2} real={m.r2} align="left" win={win === m.t2} />
        </div>
      </div>

      {showScorers && played && (m.g1.length > 0 || m.g2.length > 0) && (
        <div className="grid grid-cols-[1fr_auto_1fr] gap-2 sm:gap-3 mt-1.5 sm:pl-[108px]">
          <Goals goals={m.g1} align="right" />
          <div className="w-[58px]" />
          <Goals goals={m.g2} align="left" />
        </div>
      )}
    </div>
  )
}

export function MatchList({ matches, ...props }) {
  if (!matches.length) return null
  return (
    <div className="divide-y divide-ink-950/10">
      {matches.map((m, i) => <MatchRow key={i} m={m} {...props} />)}
    </div>
  )
}
