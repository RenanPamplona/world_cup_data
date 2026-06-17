import { useParams } from 'react-router-dom'
import { MapPin, CalendarRange, Goal, Trophy, LandPlot } from 'lucide-react'
import { getStadium, matchesAtStadium, wc2026 } from '../lib/data'
import { Card, SectionTitle, Stat, Breadcrumb, Pill } from '../components/ui'
import { MatchList } from '../components/match'
import NotFound from './NotFound'

// best-effort photo: a 2026 venue whose city appears in the ground string
function photoFor(stadium) {
  const g = (stadium.ground || '').toLowerCase()
  const hit = wc2026.stadiums.find((s) => s.wiki?.thumb && (g.includes(s.city.toLowerCase()) || g.includes(s.name.toLowerCase())))
  return hit?.wiki || null
}

export default function Stadium() {
  const { slug } = useParams()
  const s = getStadium(decodeURIComponent(slug))
  if (!s) return <NotFound />
  const ms = matchesAtStadium(s.slug)
  const wiki = photoFor(s)
  const span = s.firstYear === s.lastYear ? `${s.firstYear}` : `${s.firstYear}–${s.lastYear}`

  return (
    <div className="space-y-10">
      <div>
        <Breadcrumb items={[{ label: 'Início', to: '/' }, { label: 'Estádios', to: '/estadios' }, { label: s.name || s.city }]} />
        {wiki?.thumb && (
          <div className="frame bg-ink-950 mb-5 h-52 sm:h-64 overflow-hidden">
            <img src={wiki.image || wiki.thumb} alt={s.name || s.city} className="w-full h-full object-cover" loading="lazy" />
          </div>
        )}
        <div className="flex items-center gap-2 text-ink-600">
          <MapPin size={16} strokeWidth={2.5} className="text-flame-600" />
          <span className="kicker">{s.city}</span>
        </div>
        <h1 className="headline text-3xl sm:text-5xl text-ink-950 mt-2">{s.name || s.city}</h1>
        {wiki?.extract && <p className="mt-3 text-ink-700 max-w-2xl text-sm leading-relaxed">{wiki.extract}</p>}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Stat label="Jogos de Copa" value={s.matches} accent="ink" icon={<LandPlot size={14} strokeWidth={2.5} />} />
        <Stat label="Gols" value={s.goals} accent="flame" icon={<Goal size={14} strokeWidth={2.5} />} />
        <Stat label="Finais" value={s.finals} accent="gold" icon={<Trophy size={14} strokeWidth={2.5} />} />
        <Stat label="Período" value={span} accent="pitch" icon={<CalendarRange size={14} strokeWidth={2.5} />} />
      </div>

      <section>
        <SectionTitle icon={<CalendarRange size={22} strokeWidth={2.5} />} right={<Pill color="soft">{s.years.length} {s.years.length === 1 ? 'edição' : 'edições'}</Pill>}>
          Jogos disputados aqui
        </SectionTitle>
        <Card className="p-2">
          <MatchList matches={ms} showStage showDate showScorers />
        </Card>
      </section>
    </div>
  )
}
