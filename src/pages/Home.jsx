import { Link } from 'react-router-dom'
import { Trophy, Zap, Crown, CalendarDays, Swords, BarChart3, Globe, Star } from 'lucide-react'
import { editions, records, summary, matchesOfYear, intlSummary } from '../lib/data'
import { Card, Flag, SectionTitle, Pill } from '../components/ui'
import { MatchList } from '../components/match'
import { ptName } from '../lib/names'

function HeroStat({ value, label }) {
  return (
    <div className="text-center">
      <div className="text-4xl sm:text-5xl font-display text-ink-950 tnum leading-none">{value}</div>
      <div className="kicker text-ink-600 mt-1.5">{label}</div>
    </div>
  )
}

export default function Home() {
  const ed2026 = editions.find((e) => e.year === 2026)
  const ms2026 = matchesOfYear(2026)
  const played = ms2026.filter((m) => m.ft)
  const upcoming = ms2026.filter((m) => !m.ft).slice(0, 5)
  const recent = [...played].reverse().slice(0, 5)
  const sortedEditions = [...editions].sort((a, b) => b.year - a.year)

  return (
    <div className="space-y-14">
      {/* ---------------- masthead hero ---------------- */}
      <section className="fade-in">
        <div className="flex items-center justify-between gap-3 pb-2">
          <span className="kicker text-flame-600">O Almanaque</span>
          <span className="kicker text-ink-500">Ed. 1930 — 2026</span>
        </div>
        <hr className="rule border-ink-950" />

        <div className="frame bg-paper-50 mt-5 px-6 sm:px-10 py-9 sm:py-12 relative overflow-hidden">
          <Pill color="flame" className="mb-5"><Trophy size={14} strokeWidth={2.5} />{' '}{summary.completedEditions} Copas disputadas</Pill>
          <h1 className="headline text-[3.25rem] leading-[0.88] sm:text-8xl text-ink-950 text-balance max-w-4xl">
            Toda a história da<br /><span className="text-flame-600">Copa do Mundo</span>
          </h1>
          <p className="mt-5 text-ink-700 max-w-xl text-base sm:text-lg font-medium">
            Campeões, confrontos, artilheiros, chaveamentos e cada gol — de Uruguai 1930
            à Copa de 2026, acontecendo agora.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link to="/copa-2026" className="inline-flex items-center gap-2 px-6 py-3 bg-flame-500 text-paper-50 font-bold uppercase tracking-wide text-sm hover:bg-flame-600 transition-colors border-2 border-ink-950 shadow-[3px_3px_0_0_var(--color-ink-950)] hover:shadow-[1px_1px_0_0_var(--color-ink-950)] hover:translate-x-0.5 hover:translate-y-0.5">
              <Zap size={16} strokeWidth={2.5} /> Copa 2026 ao vivo
            </Link>
            <Link to="/edicoes" className="px-6 py-3 bg-paper-50 text-ink-950 font-bold uppercase tracking-wide text-sm hover:bg-paper-200 transition-colors border-2 border-ink-950">
              Explorar edições
            </Link>
          </div>
        </div>

        {/* stat band */}
        <div className="grid grid-cols-2 sm:grid-cols-4 mt-5 border-2 border-ink-950 divide-x-2 divide-ink-950 [&>*:nth-child(3)]:max-sm:border-t-2 [&>*:nth-child(4)]:max-sm:border-t-2 max-sm:[&>*:nth-child(2)]:border-l-2 max-sm:[&>*]:border-l-0">
          <div className="bg-paper-50 py-5"><HeroStat value={summary.completedEditions} label="Edições" /></div>
          <div className="bg-paper-50 py-5 max-sm:border-l-2 border-ink-950"><HeroStat value={summary.countries} label="Seleções" /></div>
          <div className="bg-paper-50 py-5"><HeroStat value={summary.totalMatches.toLocaleString('pt-BR')} label="Jogos" /></div>
          <div className="bg-paper-50 py-5 max-sm:border-l-2 border-ink-950"><HeroStat value={summary.totalGoals.toLocaleString('pt-BR')} label="Gols" /></div>
        </div>
      </section>

      {/* ---------------- 2026 live strip ---------------- */}
      <section>
        <SectionTitle
          icon={<Zap size={22} strokeWidth={2.5} />}
          sub={`${played.length} de ${ms2026.length} jogos disputados`}
          right={<Link to="/copa-2026" className="font-bold uppercase tracking-wide text-flame-600 hover:text-flame-700">Ver tudo →</Link>}
        >
          Copa 2026 {ed2026?.host?.map((h) => <Flag key={h} name={h} size={20} className="ml-1 inline-block align-middle" />)}
        </SectionTitle>
        <div className="grid md:grid-cols-2 gap-4">
          <Card className="p-2">
            <div className="kicker px-3 py-2 text-ink-600">Últimos resultados</div>
            {recent.length ? <MatchList matches={recent} showStage /> : <div className="px-3 py-6 text-sm text-ink-500">Ainda não começou.</div>}
          </Card>
          <Card className="p-2">
            <div className="kicker px-3 py-2 text-ink-600">Próximos jogos</div>
            {upcoming.length ? <MatchList matches={upcoming} showStage /> : <div className="px-3 py-6 text-sm text-ink-500">Sem jogos agendados.</div>}
          </Card>
        </div>
      </section>

      {/* ---------------- champions wall ---------------- */}
      <section>
        <SectionTitle icon={<Crown size={22} strokeWidth={2.5} />} sub="Seleções que já levantaram a taça">Mural de campeões</SectionTitle>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {records.mostTitles.map((c, i) => (
            <Link key={c.name} to={`/selecao/${encodeURIComponent(c.name)}`}>
              <Card hover className="p-4 flex items-center gap-3 h-full relative">
                <span className="absolute top-2 right-2.5 font-display text-2xl text-paper-300 leading-none tnum">{String(i + 1).padStart(2, '0')}</span>
                <Flag name={c.name} size={36} />
                <div className="min-w-0">
                  <div className="font-bold truncate text-ink-950">{ptName(c.name)}</div>
                  <div className="text-gold-600 text-sm font-bold flex items-center gap-0.5">{Array.from({ length: c.value }).map((_, i) => <Star key={i} size={12} fill="currentColor" strokeWidth={0} />)} <span className="text-ink-500 font-medium ml-1">{c.value}×</span></div>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      {/* ---------------- editions ribbon ---------------- */}
      <section>
        <SectionTitle
          icon={<CalendarDays size={22} strokeWidth={2.5} />}
          right={<Link to="/edicoes" className="font-bold uppercase tracking-wide text-flame-600 hover:text-flame-700">Ver todas →</Link>}
        >
          Linha do tempo
        </SectionTitle>
        <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2 -mx-4 px-4">
          {sortedEditions.map((e) => (
            <Link key={e.year} to={`/edicao/${e.year}`} className="shrink-0">
              <Card hover className="p-4 w-40">
                <div className="flex items-center justify-between">
                  <span className="font-display text-2xl text-ink-950">{e.year}</span>
                  <span className="flex -space-x-1">{e.host.map((h) => <Flag key={h} name={h} size={16} />)}</span>
                </div>
                <hr className="my-2.5 border-ink-950/15" />
                <div className="kicker text-ink-500">{e.complete ? 'Campeão' : 'Em andamento'}</div>
                {e.complete ? (
                  <div className="flex items-center gap-1.5 mt-1">
                    <Flag name={e.podium.champion} size={18} />
                    <span className="text-sm font-bold truncate text-ink-950">{ptName(e.podium.champion)}</span>
                  </div>
                ) : (
                  <div className="text-sm text-flame-600 mt-1 font-bold flex items-center gap-1.5">
                    <span className="w-2 h-2 bg-flame-500 rounded-full animate-pulse" /> ao vivo
                  </div>
                )}
              </Card>
            </Link>
          ))}
        </div>
      </section>

      {/* ---------------- expanded scope band ---------------- */}
      <section>
        <div className="frame bg-ink-950 text-paper-50 px-6 sm:px-9 py-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-xl">
              <span className="kicker text-flame-400">Novo · muito além da Copa</span>
              <h2 className="headline text-3xl sm:text-4xl mt-2">Todos os jogos de seleção, desde 1872</h2>
              <p className="text-paper-300 mt-2 text-sm sm:text-base">
                Amistosos, eliminatórias e torneios continentais — não só Copas. Com artilheiros
                históricos e o confronto direto completo entre quaisquer duas seleções.
              </p>
            </div>
            <Link to="/jogadores" className="px-6 py-3 bg-flame-500 text-paper-50 font-bold uppercase tracking-wide text-sm hover:bg-flame-600 transition-colors border-2 border-paper-50">
              Ver artilheiros →
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-5 mt-7 pt-6 border-t border-paper-50/20">
            <div><div className="font-display text-3xl sm:text-4xl text-paper-50 tnum leading-none">{intlSummary.totalMatches.toLocaleString('pt-BR')}</div><div className="kicker text-paper-300 mt-1.5">Jogos</div></div>
            <div><div className="font-display text-3xl sm:text-4xl text-paper-50 tnum leading-none">{intlSummary.totalGoals.toLocaleString('pt-BR')}</div><div className="kicker text-paper-300 mt-1.5">Gols</div></div>
            <div><div className="font-display text-3xl sm:text-4xl text-paper-50 tnum leading-none">{intlSummary.teams}</div><div className="kicker text-paper-300 mt-1.5">Seleções</div></div>
            <div><div className="font-display text-3xl sm:text-4xl text-paper-50 tnum leading-none">{intlSummary.span[0]}</div><div className="kicker text-paper-300 mt-1.5">Desde</div></div>
          </div>
        </div>
      </section>

      {/* ---------------- explore cards ---------------- */}
      <section className="grid sm:grid-cols-3 gap-4">
        {[
          { to: '/confronto', icon: Swords, title: 'Confrontos diretos', desc: 'Todo o histórico entre duas seleções, jogo a jogo.' },
          { to: '/recordes', icon: BarChart3, title: 'Recordes', desc: 'Títulos, presenças, goleadas e artilheiros de todos os tempos.' },
          { to: '/selecoes', icon: Globe, title: 'Seleções', desc: 'A trajetória completa de cada país em todas as Copas.' },
        ].map((c) => {
          const Ic = c.icon
          return (
          <Link key={c.to} to={c.to}>
            <Card hover className="p-5 h-full">
              <div className="mb-3"><Ic size={28} strokeWidth={2} className="text-ink-900" /></div>
              <div className="font-display text-xl text-ink-950 uppercase tracking-wide">{c.title}</div>
              <p className="text-sm text-ink-600 mt-1.5 font-medium">{c.desc}</p>
            </Card>
          </Link>
          )
        })}
      </section>
    </div>
  )
}
