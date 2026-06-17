import { Link } from 'react-router-dom'
import { CalendarClock } from 'lucide-react'
import { matchesOfYear, scoreLine, winnerName } from '../lib/data'
import { Flag } from './ui'
import { ptName } from '../lib/names'
import { fmtDate } from '../lib/format'

function todayISO() {
  if (typeof window === 'undefined') return '2026-06-17'
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function Side({ name, real, align, win }) {
  const cls = `flex items-center gap-2 min-w-0 ${align === 'right' ? 'flex-row-reverse text-right' : ''}`
  if (!real) return <div className={cls}><span className="text-ink-400 text-sm truncate italic">{name}</span></div>
  return (
    <Link to={`/selecao/${encodeURIComponent(name)}`} className={`${cls} group`}>
      <Flag name={name} size={20} />
      <span className={`truncate text-sm ${win ? 'font-bold text-ink-950' : 'text-ink-700'} group-hover:text-flame-600`}>{ptName(name)}</span>
    </Link>
  )
}

export function DayCalendar() {
  const ms = matchesOfYear(2026)
  const t = todayISO()
  let day = t
  let games = ms.filter((m) => m.date === t)
  let isToday = games.length > 0
  if (!games.length) {
    const future = ms.filter((m) => m.date && m.date >= t && !m.ft).map((m) => m.date).sort()
    day = future[0] || ms.filter((m) => !m.ft).map((m) => m.date).sort()[0]
    games = ms.filter((m) => m.date === day)
  }
  if (!games.length) return null
  games = [...games].sort((a, b) => (a.time || '').localeCompare(b.time || ''))

  return (
    <section className="frame bg-paper-50 overflow-hidden">
      <div className="flex items-center gap-2 px-5 py-3 border-b-2 border-ink-950 bg-ink-950 text-paper-50">
        <CalendarClock size={18} strokeWidth={2.5} className="text-flame-400" />
        <span className="kicker">{isToday ? 'Jogos de hoje' : 'Próximos jogos'}</span>
        <span className="ml-auto text-xs text-paper-300 tnum">{fmtDate(day)}</span>
      </div>
      <div className="divide-y divide-ink-950/10">
        {games.map((m, i) => {
          const win = winnerName(m)
          return (
            <div key={i} className="flex items-center gap-3 px-4 py-2.5 hover:bg-paper-200 transition-colors">
              <div className="w-20 shrink-0 text-[11px] leading-tight">
                {m.ft
                  ? <span className="text-pitch-600 font-bold uppercase">Encerrado</span>
                  : <span className="text-ink-700 font-mono tnum">{m.time ? m.time.replace(' UTC', ' ') : 'a definir'}</span>}
                {m.grp && <div className="text-ink-400 truncate">{m.grp.replace('Group', 'Grupo')}</div>}
              </div>
              <div className="flex-1 grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-3 min-w-0">
                <Side name={m.t1} real={m.r1} align="right" win={win === m.t1} />
                <div className="shrink-0">
                  {m.ft
                    ? <div className="px-2.5 py-1 bg-ink-950 font-mono font-bold text-sm tnum text-paper-50 text-center min-w-[54px]">{scoreLine(m)}</div>
                    : <div className="px-2.5 py-1 text-[11px] text-ink-400 text-center min-w-[54px] border border-ink-950/15">vs</div>}
                </div>
                <Side name={m.t2} real={m.r2} align="left" win={win === m.t2} />
              </div>
              <span className="hidden sm:block w-28 shrink-0 text-right text-[11px] text-ink-400 truncate">{m.ground}</span>
            </div>
          )
        })}
      </div>
    </section>
  )
}
