import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Globe } from 'lucide-react'
import { Flag, Card, SectionTitle, Stat, Empty } from './ui'
import { loadIntlCountry, intlIso, intlToWcName, TOUR_CAT } from '../lib/data'
import { ptName } from '../lib/names'
import { fmtDate, pct } from '../lib/format'

/* opponent name from the intl dataset: flag + (linked) pt name */
export function IntlOpponent({ name, size = 18, className = '' }) {
  const wc = intlToWcName(name)
  const inner = (
    <>
      <Flag code={intlIso(name)} name={name} size={size} />
      <span className="truncate">{ptName(wc || name)}</span>
    </>
  )
  if (wc) {
    return (
      <Link to={`/selecao/${encodeURIComponent(wc)}`} className={`group inline-flex items-center gap-2 min-w-0 hover:text-flame-600 transition-colors ${className}`}>
        {inner}
      </Link>
    )
  }
  return <span className={`inline-flex items-center gap-2 min-w-0 text-ink-700 ${className}`}>{inner}</span>
}

const RES = { W: 'border-pitch-600 text-pitch-700', D: 'border-ink-400 text-ink-700', L: 'border-flame-600 text-flame-700' }
const VENUE = { H: 'Casa', A: 'Fora', N: 'Neutro' }

/* one intl match row, from the country's perspective. m = {d,o,gf,ga,t,c,h,r} */
export function IntlMatchRow({ m }) {
  const cat = TOUR_CAT[m.c]
  return (
    <div className="flex items-center gap-3 px-3 sm:px-4 py-2.5 hover:bg-paper-200 transition-colors">
      <div className="hidden sm:block w-24 shrink-0 text-[11px] leading-tight text-ink-500">
        <div>{fmtDate(m.d)}</div>
        <div className="truncate" style={{ color: cat?.color }}>{cat?.label}</div>
      </div>
      <div className="flex-1 min-w-0">
        <IntlOpponent name={m.o} />
        <div className="sm:hidden text-[10px] text-ink-400 mt-0.5">{fmtDate(m.d)} · {cat?.label}</div>
      </div>
      <span className="hidden sm:inline text-[10px] uppercase tracking-wider text-ink-400 w-12 text-right">{VENUE[m.h]}</span>
      <div className={`shrink-0 px-2.5 py-1 border-2 bg-paper-50 font-mono font-bold text-sm tnum text-center min-w-[58px] ${RES[m.r]}`}>
        {m.gf}–{m.ga}
      </div>
    </div>
  )
}

export function IntlMatchList({ matches }) {
  if (!matches.length) return null
  return <div className="divide-y divide-ink-950/10">{matches.map((m, i) => <IntlMatchRow key={i} m={m} />)}</div>
}

/* category breakdown: stacked bar + per-category mini table */
export function CatBreakdown({ byCat, total }) {
  return (
    <div>
      <div className="h-3 flex overflow-hidden border border-ink-950/15">
        {byCat.map((c) => (
          <div key={c.cat} title={`${c.label}: ${c.P}`} style={{ width: `${(c.P / total) * 100}%`, background: TOUR_CAT[c.cat]?.color }} />
        ))}
      </div>
      <div className="mt-3 divide-y divide-ink-950/10">
        {byCat.map((c) => (
          <div key={c.cat} className="flex items-center gap-2 py-1.5 text-sm">
            <span className="w-2.5 h-2.5 shrink-0" style={{ background: TOUR_CAT[c.cat]?.color }} />
            <span className="font-semibold text-ink-800 w-32 shrink-0">{c.label}</span>
            <span className="tnum text-ink-600">{c.P}j</span>
            <span className="tnum text-ink-500 text-xs">{c.W}V {c.D}E {c.L}D</span>
            <span className="ml-auto tnum text-ink-500 text-xs">{c.GF}:{c.GA}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function BigResult({ label, r, kind }) {
  if (!r) return null
  const tone = kind === 'win' ? 'bg-pitch-100 ring-pitch-600/35 text-pitch-700'
    : kind === 'loss' ? 'bg-flame-100 ring-flame-600/35 text-flame-700'
      : 'bg-gold-100 ring-gold-600/40 text-gold-700'
  return (
    <div className={`px-3 py-2 ring-1 ${tone}`}>
      <div className="kicker">{label}</div>
      <div className="text-sm flex items-center gap-1.5 mt-1 text-ink-950">
        <Flag code={intlIso(r.opp)} name={r.opp} size={15} />
        <span className="font-mono font-bold">{r.gf}–{r.ga}</span>
        <span className="text-ink-500 truncate">vs {ptName(intlToWcName(r.opp) || r.opp)} · {String(r.date).slice(0, 4)}</span>
      </div>
    </div>
  )
}

/* full international block for a country page (client-side fetch).
   Parent passes key={name} so state resets on navigation -> effect only sets state async. */
export function CountryIntl({ name }) {
  const [res, setRes] = useState(undefined) // undefined=loading, null=no series, object=data
  const [showAll, setShowAll] = useState(false)

  useEffect(() => {
    let alive = true
    loadIntlCountry(name).then((d) => { if (alive) setRes(d || null) })
    return () => { alive = false }
  }, [name])

  const state = res === undefined ? 'loading' : res === null ? 'none' : 'ready'
  const data = res || null

  if (state === 'none') {
    return (
      <section>
        <SectionTitle icon={<Globe size={22} strokeWidth={2.5} />} sub="Partidas fora das Copas">Retrospecto internacional</SectionTitle>
        <Card className="p-5 text-sm text-ink-600">
          Esta seleção não tem uma série internacional separada nesta base (jogos podem estar
          registrados sob a nação sucessora).
        </Card>
      </section>
    )
  }
  if (state === 'loading') {
    return (
      <section>
        <SectionTitle icon={<Globe size={22} strokeWidth={2.5} />}>Retrospecto internacional</SectionTitle>
        <Card className="p-5"><div className="text-sm text-ink-500 animate-pulse">Carregando todos os jogos…</div></Card>
      </section>
    )
  }

  const rec = data.record
  const totalForCat = data.byCat.reduce((s, c) => s + c.P, 0) || 1
  const allMatches = [...data.matches].reverse() // newest first
  const shown = showAll ? allMatches.slice(0, 300) : allMatches.slice(0, 12)

  return (
    <section className="space-y-6">
      <SectionTitle icon={<Globe size={22} strokeWidth={2.5} />} sub={`Amistosos, eliminatórias, torneios continentais e Copas · ${data.span[0]}–${data.span[1]}`}>
        Retrospecto internacional completo
      </SectionTitle>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Stat label="Jogos" value={rec.P.toLocaleString('pt-BR')} accent="ink" />
        <Stat label="Vitórias" value={`${pct(rec.W, rec.P)}%`} sub={`${rec.W}V ${rec.D}E ${rec.L}D`} accent="pitch" />
        <Stat label="Gols pró" value={rec.GF.toLocaleString('pt-BR')} sub={`${(rec.GF / rec.P).toFixed(2)} por jogo`} accent="gold" />
        <Stat label="Gols contra" value={rec.GA.toLocaleString('pt-BR')} sub={`saldo ${rec.GF - rec.GA > 0 ? '+' : ''}${rec.GF - rec.GA}`} accent="flame" />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="p-5">
          <div className="kicker text-ink-600 mb-3">Por tipo de torneio</div>
          <CatBreakdown byCat={data.byCat} total={totalForCat} />
        </Card>
        <Card className="p-5">
          <div className="kicker text-ink-600 mb-3">Maiores resultados</div>
          <div className="space-y-2.5">
            <BigResult label="Maior vitória" r={data.biggest.win} kind="win" />
            <BigResult label="Maior derrota" r={data.biggest.loss} kind="loss" />
            <BigResult label="Jogo com mais gols" r={data.biggest.highest} kind="high" />
          </div>
        </Card>
      </div>

      {data.topScorers.length > 0 && (
        <div>
          <div className="kicker text-ink-600 mb-3">Maiores artilheiros da seleção</div>
          <Card className="p-3">
            <div className="grid sm:grid-cols-2 gap-x-6">
              {data.topScorers.slice(0, 10).map((s, i) => (
                <div key={s.name} className="flex items-center gap-3 py-1.5 border-b border-ink-950/10">
                  <span className="font-display text-ink-400 w-6 tnum">{i + 1}</span>
                  <span className="truncate text-ink-900 font-medium">{s.name}</span>
                  <span className="ml-auto font-display text-gold-600 tnum">{s.goals}</span>
                </div>
              ))}
            </div>
          </Card>
          <p className="text-[11px] text-ink-500 mt-2 italic">Considera apenas gols com autor registrado na base — eras antigas são parciais.</p>
        </div>
      )}

      <div>
        <div className="flex items-center justify-between mb-3">
          <div className="kicker text-ink-600">{showAll ? `Histórico (${allMatches.length} jogos)` : 'Últimos jogos'}</div>
          <button onClick={() => setShowAll((v) => !v)} className="text-xs font-bold uppercase tracking-wide text-flame-600 hover:text-flame-700">
            {showAll ? 'Recolher' : 'Ver histórico completo →'}
          </button>
        </div>
        <Card className="p-2">
          {shown.length ? <IntlMatchList matches={shown} /> : <Empty>Sem jogos.</Empty>}
        </Card>
        {showAll && allMatches.length > 300 && (
          <p className="text-[11px] text-ink-500 mt-2">Mostrando os 300 mais recentes de {allMatches.length}.</p>
        )}
      </div>
    </section>
  )
}
