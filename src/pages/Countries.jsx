import { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Globe, Star } from 'lucide-react'
import { countries, confedColor } from '../lib/data'
import { Card, Flag, SectionTitle } from '../components/ui'
import { Sparkline } from '../components/charts'
import { ptName, matchesQuery } from '../lib/names'

const SORTS = [
  { key: 'titles', label: 'Títulos', get: (c) => c.titlesCount },
  { key: 'apps', label: 'Presenças', get: (c) => c.appearancesCount },
  { key: 'best', label: 'Melhor campanha', get: (c) => -(c.bestFinish?.rank ?? 99) },
  { key: 'name', label: 'A–Z', get: (c) => c.name },
]

export default function Countries() {
  const [q, setQ] = useState('')
  const [sort, setSort] = useState('titles')

  const list = useMemo(() => {
    const s = SORTS.find((x) => x.key === sort)
    return countries
      .filter((c) => (q ? matchesQuery(c.name, q) : true))
      .sort((a, b) => {
        if (sort === 'name') return ptName(a.name).localeCompare(ptName(b.name))
        const d = s.get(b) - s.get(a)
        return d !== 0 ? d : ptName(a.name).localeCompare(ptName(b.name))
      })
  }, [q, sort])

  return (
    <div>
      <SectionTitle icon={<Globe size={22} strokeWidth={2.5} />} sub={`${countries.length} seleções já disputaram uma Copa do Mundo`}>Seleções</SectionTitle>

      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Buscar país… (ex: Brasil, Alemanha)"
          className="flex-1 glass rounded-none px-4 py-3 outline-none focus:ring-1 ring-flame-500/40 placeholder:text-ink-400"
        />
        <div className="flex gap-1.5 glass rounded-none p-1.5">
          {SORTS.map((s) => (
            <button
              key={s.key}
              onClick={() => setSort(s.key)}
              className={`px-3 py-1.5 rounded-none text-sm whitespace-nowrap transition-colors ${sort === s.key ? 'bg-ink-950 text-paper-50 font-semibold' : 'text-ink-700 hover:bg-paper-200'}`}
            >{s.label}</button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
        {list.map((c) => (
          <Link key={c.name} to={`/selecao/${encodeURIComponent(c.name)}`}>
            <Card hover className="p-4 h-full">
              <div className="flex items-center gap-3">
                <Flag name={c.name} size={30} />
                <div className="min-w-0 flex-1">
                  <div className="font-semibold truncate">{ptName(c.name)}</div>
                  <div className="text-[11px]" style={{ color: confedColor(c.confed) }}>{c.confed || '—'}</div>
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between text-sm">
                <span className="text-gold-600 inline-flex items-center gap-0.5">{c.titlesCount > 0 ? Array.from({ length: c.titlesCount }).map((_, i) => <Star key={i} size={12} fill="currentColor" strokeWidth={0} />) : <span className="text-ink-400">—</span>}</span>
                <span className="text-ink-500 text-xs">{c.appearancesCount} {c.appearancesCount === 1 ? 'Copa' : 'Copas'}</span>
              </div>
              <div className="mt-2 flex items-end justify-between gap-2">
                {c.bestFinish
                  ? <div className="text-[11px] text-ink-500 truncate min-w-0">Melhor: {c.bestFinish.label}</div>
                  : <span />}
                {c.finishes?.length > 1 && (
                  <span className="shrink-0" title="Trajetória nas Copas">
                    <Sparkline data={c.finishes.map((f) => ({ year: f.year, rank: f.rank }))} w={72} h={20} />
                  </span>
                )}
              </div>
            </Card>
          </Link>
        ))}
      </div>
      {list.length === 0 && <div className="text-center py-12 text-ink-500">Nenhuma seleção encontrada.</div>}
    </div>
  )
}
