import { Link } from 'react-router-dom'
import { LandPlot, Trophy } from 'lucide-react'
import { stadiumIndex } from '../lib/data'
import { Card, SectionTitle, Breadcrumb, Pill } from '../components/ui'

export default function Stadiums() {
  const all = stadiumIndex()
  const withFinals = all.filter((s) => s.finals > 0).length

  return (
    <div className="space-y-8">
      <div>
        <Breadcrumb items={[{ label: 'Início', to: '/' }, { label: 'Estádios' }]} />
        <div className="flex items-center justify-between gap-3 pb-2">
          <span className="kicker text-flame-600">Os Palcos</span>
          <span className="kicker text-ink-500">{all.length} estádios</span>
        </div>
        <hr className="rule border-ink-950" />
        <h1 className="headline text-4xl sm:text-6xl text-ink-950 mt-5">Palcos da história</h1>
        <p className="mt-3 text-ink-700 max-w-2xl">
          Todos os estádios que já receberam um jogo de Copa do Mundo, dos mais movimentados
          aos que sediaram finais. {withFinals} já viram uma decisão.
        </p>
      </div>

      <SectionTitle icon={<LandPlot size={22} strokeWidth={2.5} />} sub="Ordenados por número de jogos disputados">
        Todos os palcos
      </SectionTitle>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {all.map((s) => (
          <Link key={s.slug} to={`/estadio/${s.slug}`}>
            <Card hover className="p-4 h-full">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-display text-lg uppercase tracking-wide text-ink-950 leading-tight truncate">{s.name || s.city}</div>
                  {s.name && <div className="text-xs text-ink-500 truncate">{s.city}</div>}
                </div>
                {s.finals > 0 && <Pill color="gold"><Trophy size={12} strokeWidth={2.5} /> {s.finals}</Pill>}
              </div>
              <div className="mt-3 flex items-center gap-4 text-sm">
                <span className="tnum"><b className="text-ink-950">{s.matches}</b> <span className="text-ink-500">jogos</span></span>
                <span className="tnum"><b className="text-ink-950">{s.goals}</b> <span className="text-ink-500">gols</span></span>
                <span className="ml-auto text-xs text-ink-400 tnum">{s.firstYear === s.lastYear ? s.firstYear : `${s.firstYear}–${s.lastYear}`}</span>
              </div>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  )
}
