import { useState, useEffect } from 'react'
import { LandPlot } from 'lucide-react'
import { wc2026, matchesOfYear, groupStandings, squad2026, loadPlayers2026 } from '../lib/data'
import { Card, Flag, Pill, Empty } from '../components/ui'
import { GroupTable } from '../components/standings'
import { LiveBracket } from '../components/livebracket'
import { DayCalendar } from '../components/daycalendar'
import { MatchList } from '../components/match'
import { Avatar, PlayerModal, StadiumModal } from '../components/profiles'
import { ptName } from '../lib/names'

const TABS = [
  { key: 'grupos', label: 'Grupos' },
  { key: 'jogos', label: 'Jogos' },
  { key: 'mata', label: 'Mata-mata' },
  { key: 'elencos', label: 'Elencos' },
  { key: 'estadios', label: 'Estádios' },
]
const POS_ORDER = ['GK', 'DF', 'MF', 'FW']
const POS_LABEL = { GK: 'Goleiros', DF: 'Defensores', MF: 'Meio-campo', FW: 'Atacantes' }

function SquadExplorer() {
  const teams = [...wc2026.teams].sort((a, b) => ptName(a.name).localeCompare(ptName(b.name)))
  const [sel, setSel] = useState(teams.find((t) => t.name === 'Brazil')?.name || teams[0]?.name)
  const [photos, setPhotos] = useState({})
  const [modal, setModal] = useState(null) // { player, team }
  const sq = squad2026(sel)

  useEffect(() => { loadPlayers2026().then(setPhotos) }, [])

  const withPhotos = sq ? sq.players.filter((p) => photos[p.name]?.thumb).length : 0

  return (
    <div className="grid lg:grid-cols-[260px_1fr] gap-5">
      <div className="glass rounded-none p-2 max-h-[520px] overflow-y-auto lg:sticky lg:top-20 h-fit">
        <div className="grid grid-cols-2 lg:grid-cols-1 gap-1">
          {teams.map((t) => (
            <button key={t.name} onClick={() => setSel(t.name)}
              className={`flex items-center gap-2 px-3 py-2 rounded-none text-left text-sm transition-colors ${sel === t.name ? 'bg-ink-950 text-paper-50' : 'hover:bg-paper-200 text-ink-700'}`}>
              <Flag name={t.name} size={16} /><span className="truncate">{ptName(t.name)}</span>
              <span className="ml-auto text-[10px] text-ink-400">{t.group}</span>
            </button>
          ))}
        </div>
      </div>
      <div>
        {!sq ? <Empty>Elenco não disponível.</Empty> : (
          <>
            <div className="flex items-center gap-3 mb-4">
              <Flag name={sel} size={36} />
              <div>
                <div className="font-display text-xl uppercase tracking-wide">{ptName(sel)}</div>
                <div className="text-xs text-ink-500">Grupo {sq.group} · {sq.players.length} convocados{withPhotos ? ` · ${withPhotos} com perfil` : ''}</div>
              </div>
            </div>
            {POS_ORDER.filter((p) => sq.players.some((pl) => pl.pos === p)).map((pos) => (
              <div key={pos} className="mb-5">
                <div className="kicker text-flame-600 mb-2">{POS_LABEL[pos] || pos}</div>
                <div className="grid sm:grid-cols-2 gap-2">
                  {sq.players.filter((pl) => pl.pos === pos).map((pl) => (
                    <button key={pl.number + pl.name} onClick={() => setModal({ player: pl, team: sel })}
                      className="glass glass-hover px-3 py-2 flex items-center gap-3 text-left">
                      <Avatar src={photos[pl.name]?.thumb} name={pl.name} size={40} />
                      <div className="min-w-0 flex-1">
                        <div className="font-semibold truncate text-sm text-ink-950">{pl.name}</div>
                        <div className="text-[11px] text-ink-500 truncate">{pl.club}{pl.clubCountry ? ` · ${pl.clubCountry}` : ''}</div>
                      </div>
                      <span className="font-mono font-bold text-ink-400 text-xs shrink-0 tnum">#{pl.number}</span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </>
        )}
      </div>
      {modal && <PlayerModal player={modal.player} team={modal.team} wiki={photos[modal.player.name]} onClose={() => setModal(null)} />}
    </div>
  )
}

export default function Cup2026() {
  const [tab, setTab] = useState('grupos')
  const [stad, setStad] = useState(null)
  const ms = matchesOfYear(2026)
  const played = ms.filter((m) => m.ft)
  const upcoming = ms.filter((m) => !m.ft)
  const groups = groupStandings(2026)

  return (
    <div className="space-y-8">
      {/* header */}
      <section className="relative overflow-hidden frame bg-paper-50 px-6 sm:px-10 py-8">
        <div className="relative flex flex-wrap items-center gap-4 justify-between">
          <div>
            <Pill color="pitch" className="mb-3"><span className="w-2 h-2 rounded-full bg-flame-500 animate-pulse" /> Em andamento</Pill>
            <h1 className="headline text-4xl sm:text-6xl text-ink-950">Copa do Mundo 2026</h1>
            <div className="mt-2 flex items-center gap-2 text-ink-600">
              {wc2026.teams.length && ['Canada', 'Mexico', 'United States'].map((h) => <Flag key={h} name={h} size={20} />)}
              <span>Canadá · México · Estados Unidos</span>
            </div>
          </div>
          <div className="flex gap-6">
            <div><div className="text-3xl font-display font-bold text-gold-600 tnum">48</div><div className="text-[11px] uppercase text-ink-500">Seleções</div></div>
            <div><div className="text-3xl font-display font-bold text-pitch-600 tnum">{played.length}</div><div className="text-[11px] uppercase text-ink-500">Jogos feitos</div></div>
            <div><div className="text-3xl font-display font-bold text-ink-950 tnum">{ms.length}</div><div className="text-[11px] uppercase text-ink-500">Total</div></div>
          </div>
        </div>
      </section>

      {/* #9 jogos do dia / próximos com horário */}
      <DayCalendar />

      {/* tabs */}
      <div className="flex gap-1.5 glass rounded-none p-1.5 w-fit overflow-x-auto no-scrollbar">
        {TABS.map((t) => (
          <button key={t.key} onClick={() => setTab(t.key)}
            className={`px-4 py-2 rounded-none text-sm whitespace-nowrap transition-colors ${tab === t.key ? 'bg-ink-950 text-paper-50 font-semibold' : 'text-ink-600 hover:text-ink-950'}`}>
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'grupos' && (
        groups.length ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {groups.map((g) => <GroupTable key={g.name} group={g} />)}
          </div>
        ) : <Empty>As tabelas aparecem assim que os jogos da fase de grupos começarem.</Empty>
      )}

      {tab === 'jogos' && (
        <div className="grid lg:grid-cols-2 gap-4">
          <Card className="p-2">
            <div className="px-3 py-2 text-xs uppercase tracking-wider text-ink-500 font-semibold">Resultados ({played.length})</div>
            {played.length ? <MatchList matches={[...played].reverse()} showStage showDate showScorers /> : <Empty>Ainda não começou.</Empty>}
          </Card>
          <Card className="p-2">
            <div className="px-3 py-2 text-xs uppercase tracking-wider text-ink-500 font-semibold">Próximos ({upcoming.length})</div>
            {upcoming.length ? <MatchList matches={upcoming} showStage showDate /> : <Empty>Sem jogos agendados.</Empty>}
          </Card>
        </div>
      )}

      {tab === 'mata' && <LiveBracket />}

      {tab === 'elencos' && <SquadExplorer />}

      {tab === 'estadios' && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {wc2026.stadiums.map((s) => (
            <button key={s.name} onClick={() => setStad(s)} className="glass glass-hover text-left overflow-hidden">
              <div className="h-36 bg-ink-950 overflow-hidden">
                {s.wiki?.thumb
                  ? <img src={s.wiki.image || s.wiki.thumb} alt={s.name} loading="lazy" className="w-full h-full object-cover" />
                  : <div className="w-full h-full flex items-center justify-center text-4xl text-paper-300"><LandPlot size={40} strokeWidth={1.5} /></div>}
              </div>
              <div className="p-4">
                <div className="flex items-center gap-2">
                  <Flag code={s.cc} size={18} />
                  <span className="font-display text-base uppercase tracking-wide truncate text-ink-950">{s.city}</span>
                </div>
                <div className="mt-1 text-sm text-ink-600 truncate">{s.name}</div>
                <div className="mt-3 flex items-center justify-between text-xs text-ink-500">
                  <span>{s.timezone}</span>
                  <span className="tnum text-gold-600 font-bold">{s.capacity?.toLocaleString('pt-BR')} lugares</span>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {stad && <StadiumModal stadium={stad} onClose={() => setStad(null)} />}
    </div>
  )
}
