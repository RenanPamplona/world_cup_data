import { useNavigate } from 'react-router-dom'
import { TrendingUp, Crown, Grid3x3, Globe2 } from 'lucide-react'
import { goalsPerEdition, championsByYear, champions, heatmapMatrix } from '../lib/data'
import { Card, SectionTitle, Breadcrumb } from '../components/ui'
import { GoalsPerEditionChart, ChampionsRibbon, Heatmap } from '../components/charts'
import { ChampionsMap } from '../components/worldmap'
import { ptName } from '../lib/names'

export default function Panorama() {
  const navigate = useNavigate()
  const goals = goalsPerEdition()
  const ribbon = championsByYear()
  const champs = champions()
  const matrix = heatmapMatrix()
  const mapData = champs.map((c) => ({ name: c.name, ptName: ptName(c.name), titles: c.titles, years: c.years }))

  const peak = goals.reduce((a, b) => (b.avg > a.avg ? b : a))
  const low = goals.reduce((a, b) => (b.avg < a.avg ? b : a))

  return (
    <div className="space-y-12">
      <div>
        <Breadcrumb items={[{ label: 'Início', to: '/' }, { label: 'Panorama' }]} />
        <div className="flex items-center justify-between gap-3 pb-2">
          <span className="kicker text-flame-600">Visão Geral</span>
          <span className="kicker text-ink-500">1930 — 2026</span>
        </div>
        <hr className="rule border-ink-950" />
        <h1 className="headline text-4xl sm:text-6xl text-ink-950 mt-5">Panorama histórico</h1>
        <p className="mt-3 text-ink-700 max-w-2xl">
          A história da Copa em quatro leituras: a curva dos gols, a linhagem dos campeões,
          o mapa do poder e a trajetória de cada seleção, edição a edição.
        </p>
      </div>

      {/* #10 goals curve */}
      <section>
        <SectionTitle icon={<TrendingUp size={22} strokeWidth={2.5} />} sub="Gols por jogo em cada edição — passe o mouse nos pontos">
          A curva dos gols
        </SectionTitle>
        <Card className="p-5">
          <GoalsPerEditionChart data={goals} />
          <div className="mt-4 grid sm:grid-cols-2 gap-3 text-sm">
            <div className="bg-flame-100 ring-1 ring-flame-600/30 px-3 py-2">
              <span className="text-[10px] uppercase text-flame-700">Mais artilheira</span>
              <div className="text-ink-900">{peak.year} · {peak.host} — <span className="tnum font-bold">{peak.avg}</span> gols/jogo</div>
            </div>
            <div className="bg-paper-200 ring-1 ring-ink-950/15 px-3 py-2">
              <span className="text-[10px] uppercase text-ink-600">Mais travada</span>
              <div className="text-ink-900">{low.year} · {low.host} — <span className="tnum font-bold">{low.avg}</span> gols/jogo</div>
            </div>
          </div>
        </Card>
      </section>

      {/* #11 champions ribbon */}
      <section>
        <SectionTitle icon={<Crown size={22} strokeWidth={2.5} />} sub="Quem levantou a taça em cada Copa — clique para ver a edição">
          A linhagem dos campeões
        </SectionTitle>
        <Card className="p-5">
          <ChampionsRibbon data={ribbon} />
        </Card>
      </section>

      {/* #17 world map */}
      <section>
        <SectionTitle icon={<Globe2 size={22} strokeWidth={2.5} />} sub="Seleções campeãs, tingidas pelo número de títulos">
          O mapa do poder
        </SectionTitle>
        <Card className="p-5">
          <ChampionsMap data={mapData} onSelect={(name) => navigate(`/selecao/${encodeURIComponent(name)}`)} />
        </Card>
      </section>

      {/* #14 heatmap */}
      <section>
        <SectionTitle icon={<Grid3x3 size={22} strokeWidth={2.5} />} sub="Melhor campanha de cada seleção, edição a edição — clique numa célula">
          Todas as campanhas
        </SectionTitle>
        <Card className="p-5">
          <Heatmap matrix={matrix} />
        </Card>
      </section>
    </div>
  )
}
