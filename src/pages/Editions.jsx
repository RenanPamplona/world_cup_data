import { Link } from 'react-router-dom'
import { CalendarDays, Trophy } from 'lucide-react'
import { editions } from '../lib/data'
import { Card, Flag, SectionTitle, Pill } from '../components/ui'
import { ptName } from '../lib/names'

export default function Editions() {
  const list = [...editions].sort((a, b) => b.year - a.year)
  return (
    <div>
      <SectionTitle icon={<CalendarDays size={22} strokeWidth={2.5} />} sub="Selecione uma edição para ver pódio, grupos, chaveamento e todos os jogos.">
        Todas as Copas do Mundo
      </SectionTitle>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {list.map((e) => (
          <Link key={e.year} to={`/edicao/${e.year}`}>
            <Card hover className="p-5 h-full">
              <div className="flex items-start justify-between">
                <div>
                  <div className="font-display font-extrabold text-3xl text-ink-950">{e.year}</div>
                  <div className="flex items-center gap-1.5 mt-1 text-sm text-ink-600">
                    {e.host.map((h) => <Flag key={h} name={h} size={15} />)}
                    <span className="truncate">{e.host.map(ptName).join(', ')}</span>
                  </div>
                </div>
                {e.complete
                  ? <Trophy size={28} strokeWidth={2} className="text-gold-600" />
                  : <Pill color="pitch"><span className="w-2 h-2 rounded-full bg-flame-500 animate-pulse" /> ao vivo</Pill>}
              </div>

              {e.complete ? (
                <div className="mt-4 flex items-center gap-2 rounded-none bg-gold-100 ring-1 ring-gold-600/40 px-3 py-2">
                  <Flag name={e.podium.champion} size={26} />
                  <div className="min-w-0">
                    <div className="text-[10px] uppercase tracking-wider text-gold-700">Campeão</div>
                    <div className="font-semibold truncate text-ink-950">{ptName(e.podium.champion)}</div>
                  </div>
                </div>
              ) : (
                <div className="mt-4 rounded-none bg-pitch-100 ring-1 ring-pitch-600/35 px-3 py-2 text-sm text-pitch-700">
                  {e.teamsCount} seleções · {e.totalMatches} jogos disputados
                </div>
              )}

              <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                <div><div className="font-bold tnum">{e.teamsCount}</div><div className="text-[10px] text-ink-500 uppercase">Times</div></div>
                <div><div className="font-bold tnum">{e.totalMatches}</div><div className="text-[10px] text-ink-500 uppercase">Jogos</div></div>
                <div><div className="font-bold tnum text-pitch-600">{e.totalGoals}</div><div className="text-[10px] text-ink-500 uppercase">Gols</div></div>
              </div>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  )
}
