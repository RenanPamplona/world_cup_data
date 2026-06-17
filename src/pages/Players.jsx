import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Goal } from 'lucide-react'
import { players, scorers, intlToWcName } from '../lib/data'
import { Card, Flag, SectionTitle, Empty } from '../components/ui'
import { ptName, matchesQuery } from '../lib/names'

const CONFEDS = ['Todas', 'UEFA', 'CONMEBOL', 'CONCACAF', 'CAF', 'AFC', 'OFC']
const PAGE = 150

export default function Players() {
  const [tab, setTab] = useState('intl') // 'intl' | 'wc'
  const [q, setQ] = useState('')
  const [confed, setConfed] = useState('Todas')
  const [limit, setLimit] = useState(PAGE)

  const isIntl = tab === 'intl'

  // normalize both datasets into a common row shape
  const rows = useMemo(() => {
    if (isIntl) {
      return players.map((p) => ({
        name: p.name,
        goals: p.goals,
        pens: p.pens,
        team: p.team,
        iso: p.iso,
        confed: p.confed,
        period: p.first === p.last ? `${p.first}` : `${p.first}–${p.last}`,
      }))
    }
    return scorers.map((s) => {
      const team = s.teams[0]
      const y = s.years || []
      const yr = y.length
        ? (y[0] === y[y.length - 1] ? `${y[0]}` : `${y[0]}–${y[y.length - 1]}`)
        : ''
      return {
        name: s.name,
        goals: s.goals,
        pens: s.pens,
        team,
        iso: null,
        confed: null,
        period: yr,
        editions: s.editions,
      }
    })
  }, [isIntl])

  const filtered = useMemo(() => {
    return rows.filter((r) => {
      if (q.trim() && !matchesQuery(r.name, q)) return false
      if (isIntl && confed !== 'Todas' && r.confed !== confed) return false
      return true
    })
  }, [rows, q, confed, isIntl])

  const visible = filtered.slice(0, limit)
  const reset = () => setLimit(PAGE)

  const switchTab = (t) => {
    setTab(t)
    setConfed('Todas')
    reset()
  }

  return (
    <div className="space-y-8 fade-in">
      {/* header */}
      <SectionTitle
        icon={<Goal size={22} strokeWidth={2.5} />}
        sub="Maiores goleadores em jogos de seleção — 1872 a 2026."
      >
        Artilheiros
      </SectionTitle>

      {/* honesty note — only the international tab is partial; World Cup data is complete */}
      <p className="text-xs text-ink-500 italic -mt-4 pl-6 max-w-2xl">
        {isIntl
          ? 'Em jogos de seleção (incl. amistosos e eliminatórias), considera apenas gols com autor registrado na base — totais de eras antigas e de algumas confederações são parciais (ex: Messi aparece com menos gols do que tem na realidade).'
          : 'Artilharia das Copas do Mundo completa, 1930–2026 (Klose, Ronaldo, Müller, Fontaine no topo).'}
      </p>

      {/* tabs */}
      <div className="flex border-2 border-ink-950 w-fit">
        <button
          onClick={() => switchTab('intl')}
          className={`px-4 py-2.5 text-sm font-bold uppercase tracking-wide transition-colors ${
            isIntl ? 'bg-ink-950 text-paper-50' : 'text-ink-600 hover:bg-paper-200'
          }`}
        >
          Internacional (todos os jogos)
        </button>
        <button
          onClick={() => switchTab('wc')}
          className={`px-4 py-2.5 text-sm font-bold uppercase tracking-wide border-l-2 border-ink-950 transition-colors ${
            !isIntl ? 'bg-ink-950 text-paper-50' : 'text-ink-600 hover:bg-paper-200'
          }`}
        >
          Só em Copas
        </button>
      </div>

      {/* search + confed chips */}
      <div className="space-y-3">
        <input
          type="text"
          value={q}
          onChange={(e) => {
            setQ(e.target.value)
            reset()
          }}
          placeholder="Buscar jogador…"
          className="w-full sm:max-w-sm bg-paper-50 border-2 border-ink-950/20 px-3.5 py-2.5 text-sm text-ink-950 placeholder:text-ink-400 outline-none focus:border-flame-500 transition-colors"
        />

        {isIntl && (
          <div className="flex flex-wrap gap-2">
            {CONFEDS.map((c) => {
              const active = confed === c
              return (
                <button
                  key={c}
                  onClick={() => {
                    setConfed(c)
                    reset()
                  }}
                  className={`px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider border-2 transition-colors ${
                    active
                      ? 'bg-ink-950 text-paper-50 border-ink-950'
                      : 'bg-paper-50 text-ink-600 border-ink-950/20 hover:bg-paper-200 hover:border-ink-950/40'
                  }`}
                >
                  {c}
                </button>
              )
            })}
          </div>
        )}
      </div>

      {/* count */}
      <div className="kicker text-ink-500">
        {filtered.length.toLocaleString('pt-BR')} jogador{filtered.length === 1 ? '' : 'es'}
      </div>

      {/* leaderboard */}
      {filtered.length === 0 ? (
        <Empty>Nenhum jogador encontrado.</Empty>
      ) : (
        <Card className="p-2">
          <div className="divide-y divide-ink-950/10">
            {visible.map((r, i) => {
              const pos = i + 1
              const wc = intlToWcName(r.team)
              const top = pos <= 3
              const label = ptName(wc || r.team)
              return (
                <div
                  key={`${r.name}-${r.team}-${i}`}
                  className={`flex items-center gap-3 px-3 py-2.5 hover:bg-paper-200 transition-colors ${
                    top ? 'bg-gold-100/50' : ''
                  }`}
                >
                  {/* position */}
                  <span
                    className={`font-display tnum text-right shrink-0 ${
                      top ? 'text-2xl w-10 text-gold-600' : 'text-lg w-10 text-ink-400'
                    }`}
                  >
                    {pos}
                  </span>

                  {/* flag */}
                  {isIntl ? (
                    <Flag code={r.iso} name={r.team} size={20} />
                  ) : (
                    <Flag name={r.team} size={20} />
                  )}

                  {/* name + country */}
                  <div className="min-w-0 flex-1">
                    <div className="font-bold text-ink-950 truncate">{r.name}</div>
                    {wc ? (
                      <Link
                        to={`/selecao/${encodeURIComponent(wc)}`}
                        className="text-xs text-ink-500 hover:text-flame-600 transition-colors"
                      >
                        {label}
                      </Link>
                    ) : (
                      <span className="text-xs text-ink-500">{label}</span>
                    )}
                  </div>

                  {/* goals */}
                  <div className="text-right shrink-0">
                    <div className="font-display text-2xl text-ink-950 tnum leading-none">
                      {r.goals}
                    </div>
                    <div className="text-[10px] text-ink-500 mt-1 tnum">
                      {r.pens > 0 && <span>{r.pens} pên · </span>}
                      <span>{r.period}</span>
                      {!isIntl && r.editions ? <span> · {r.editions} Copa{r.editions === 1 ? '' : 's'}</span> : null}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>

          {filtered.length > visible.length && (
            <div className="pt-3 pb-1 flex justify-center">
              <button
                onClick={() => setLimit((l) => l + PAGE)}
                className="px-5 py-2.5 bg-paper-50 text-ink-950 font-bold uppercase tracking-wide text-xs border-2 border-ink-950 hover:bg-paper-200 transition-colors"
              >
                Ver mais ({(filtered.length - visible.length).toLocaleString('pt-BR')})
              </button>
            </div>
          )}
        </Card>
      )}
    </div>
  )
}
