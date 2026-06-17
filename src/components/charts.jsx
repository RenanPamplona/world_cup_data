import { Link } from 'react-router-dom'
import { TIER_COLOR } from '../lib/data'
import { Flag } from './ui'
import { ptName } from '../lib/names'

const TIER_LABELS = {
  1: 'Campeão', 2: 'Vice', 3: '3º lugar', 4: '4º lugar',
  5: 'Quartas', 6: 'Oitavas', 7: 'Fase inicial', 8: 'Grupos',
}

/* Signature viz: a country's finishing position across the editions it played. */
export function PlacementChart({ finishes }) {
  if (!finishes?.length) return null
  const rowH = 30, padTop = 20, padBottom = 30, colW = 58
  const H = padTop + rowH * 8 + padBottom
  const W = Math.max(colW * finishes.length, colW)
  const yFor = (rank) => padTop + (rank - 0.5) * rowH
  const xFor = (i) => colW * (i + 0.5)
  const pts = finishes.map((f, i) => `${xFor(i)},${yFor(f.rank)}`).join(' ')

  return (
    <div className="flex">
      {/* fixed tier labels */}
      <div className="relative shrink-0 w-[74px]" style={{ height: H }}>
        {[1, 2, 3, 4, 5, 6, 7, 8].map((t) => (
          <div key={t} className="absolute right-2 text-[10px] text-ink-500 -translate-y-1/2 whitespace-nowrap"
            style={{ top: yFor(t) }}>{TIER_LABELS[t]}</div>
        ))}
      </div>
      {/* scrolling plot */}
      <div className="overflow-x-auto no-scrollbar flex-1">
        <svg width={W} height={H} className="block">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((t) => (
            <line key={t} x1={0} x2={W} y1={yFor(t)} y2={yFor(t)}
              stroke={t <= 3 ? 'rgba(201,154,20,0.22)' : 'rgba(20,17,11,0.08)'} strokeWidth={1} />
          ))}
          <polyline points={pts} fill="none" stroke="url(#lg)" strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" opacity={0.95} />
          <defs>
            <linearGradient id="lg" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#199a59" />
              <stop offset="100%" stopColor="#c99a14" />
            </linearGradient>
          </defs>
          {finishes.map((f, i) => (
            <g key={i}>
              <title>{`${f.year} — ${f.label}`}</title>
              <circle cx={xFor(i)} cy={yFor(f.rank)} r={f.rank <= 3 ? 7.5 : 5.5}
                fill={TIER_COLOR[f.rank]} stroke="#14110b" strokeWidth={f.rank <= 3 ? 2 : 1.5} />
              {f.rank <= 3 && <circle cx={xFor(i)} cy={yFor(f.rank)} r={2.5} fill="#14110b" />}
              <text x={xFor(i)} y={H - 10} fontSize={11} textAnchor="middle" className="tnum" fill="#756a4d">{`'${String(f.year).slice(2)}`}</text>
            </g>
          ))}
        </svg>
      </div>
    </div>
  )
}

/* Horizontal bar leaderboard */
export function BarList({ items, color = '#e02b1d', max, renderLeft, renderValue }) {
  const top = max ?? Math.max(...items.map((i) => i.value), 1)
  return (
    <div className="space-y-1.5">
      {items.map((it, i) => (
        <div key={i} className="flex items-center gap-3">
          <span className="w-5 text-right text-xs text-ink-500 tnum shrink-0">{i + 1}</span>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2 mb-1">
              <div className="min-w-0 text-sm">{renderLeft ? renderLeft(it) : it.name}</div>
              <div className="tnum text-sm font-semibold text-ink-950 shrink-0">{renderValue ? renderValue(it) : it.value}</div>
            </div>
            <div className="h-1.5 bg-paper-200 overflow-hidden">
              <div className="h-full" style={{ width: `${(it.value / top) * 100}%`, background: color }} />
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

/* ---------------- #10 Goals-per-edition curve ---------------- */
export function GoalsPerEditionChart({ data }) {
  if (!data?.length) return null
  const W = 760, H = 300, padL = 38, padR = 16, padT = 20, padB = 34
  const minY = Math.floor(Math.min(...data.map((d) => d.avg)) * 2) / 2
  const maxY = Math.ceil(Math.max(...data.map((d) => d.avg)) * 2) / 2
  const x = (i) => padL + (i / (data.length - 1)) * (W - padL - padR)
  const y = (v) => padT + (1 - (v - minY) / (maxY - minY)) * (H - padT - padB)
  const line = data.map((d, i) => `${x(i)},${y(d.avg)}`).join(' ')
  const area = `${padL},${H - padB} ${line} ${W - padR},${H - padB}`
  const gridVals = []
  for (let v = minY; v <= maxY + 1e-9; v += 0.5) gridVals.push(Number(v.toFixed(1)))

  return (
    <div className="overflow-x-auto no-scrollbar">
      <svg viewBox={`0 0 ${W} ${H}`} className="block w-full min-w-[560px]" role="img" aria-label="Média de gols por Copa">
        <defs>
          <linearGradient id="goalArea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#e02b1d" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#e02b1d" stopOpacity="0" />
          </linearGradient>
        </defs>
        {gridVals.map((v) => (
          <g key={v}>
            <line x1={padL} x2={W - padR} y1={y(v)} y2={y(v)} stroke="rgba(20,17,11,0.09)" strokeWidth={1} />
            <text x={padL - 8} y={y(v) + 3} textAnchor="end" fontSize={10} className="tnum" fill="#968a6b">{v.toFixed(1)}</text>
          </g>
        ))}
        <polygon points={area} fill="url(#goalArea)" />
        <polyline points={line} fill="none" stroke="#c61f1a" strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
        {data.map((d, i) => (
          <g key={d.year}>
            <title>{`${d.year} · ${d.host} — ${d.avg} gols/jogo (${d.total} em ${d.matches})`}</title>
            <circle cx={x(i)} cy={y(d.avg)} r={3.5} fill="#fbf8f1" stroke="#14110b" strokeWidth={1.75} />
            {(i % 2 === 0 || i === data.length - 1) && (
              <text x={x(i)} y={H - 12} textAnchor="middle" fontSize={9.5} className="tnum" fill="#756a4d">{`'${String(d.year).slice(2)}`}</text>
            )}
          </g>
        ))}
      </svg>
    </div>
  )
}

/* ---------------- #11 Champions ribbon ---------------- */
const CHAMP_COLOR = {
  Brazil: '#199a59', Germany: '#14110b', Italy: '#2f6fb0', Argentina: '#5aa9e6',
  France: '#2b4b9b', Uruguay: '#6aa6cf', England: '#c61f1a', Spain: '#c99a14',
}
export function ChampionsRibbon({ data }) {
  if (!data?.length) return null
  return (
    <div className="overflow-x-auto no-scrollbar -mx-1 px-1">
      <div className="flex min-w-max gap-px bg-ink-950/15">
        {data.map((d) => {
          const c = CHAMP_COLOR[d.champion] || '#756a4d'
          return (
            <Link key={d.year} to={`/edicao/${d.year}`}
              className="group relative flex flex-col items-center gap-1.5 bg-paper-50 px-2.5 pt-2.5 pb-2 hover:bg-paper-200 transition-colors"
              title={`${d.year} · ${d.host} — Campeão: ${ptName(d.champion)}`}>
              <span className="h-1.5 w-full rounded-none" style={{ background: c }} />
              <Flag name={d.champion} size={18} />
              <span className="tnum text-[10px] text-ink-600 group-hover:text-ink-950">{`'${String(d.year).slice(2)}`}</span>
            </Link>
          )
        })}
      </div>
    </div>
  )
}

/* ---------------- #14 Heatmap país × edição ---------------- */
const HEAT_LEGEND = [
  [1, 'Campeão'], [2, 'Vice'], [3, '3º'], [4, '4º'], [5, 'Quartas'], [6, 'Oitavas'], [7, '1ª fase'], [8, 'Grupos'],
]
export function Heatmap({ matrix }) {
  if (!matrix?.rows?.length) return null
  const { years, rows } = matrix
  const cell = 22
  return (
    <div>
      <div className="flex flex-wrap gap-x-3 gap-y-1 mb-3">
        {HEAT_LEGEND.map(([r, l]) => (
          <span key={r} className="inline-flex items-center gap-1.5 text-[10px] text-ink-600">
            <span className="w-3 h-3" style={{ background: TIER_COLOR[r] }} /> {l}
          </span>
        ))}
      </div>
      <div className="overflow-x-auto no-scrollbar">
        <div className="min-w-max">
          {/* year header */}
          <div className="flex sticky top-0">
            <div className="w-[150px] shrink-0" />
            {years.map((yr) => (
              <div key={yr} className="text-[9px] text-ink-500 tnum text-center shrink-0" style={{ width: cell }}>
                {`'${String(yr).slice(2)}`}
              </div>
            ))}
          </div>
          {rows.map((row) => (
            <div key={row.name} className="flex items-center hover:bg-paper-200/60">
              <Link to={`/selecao/${encodeURIComponent(row.name)}`}
                className="w-[150px] shrink-0 flex items-center gap-1.5 pr-2 py-0.5 group">
                <Flag name={row.name} size={14} />
                <span className="text-[11px] truncate text-ink-700 group-hover:text-flame-600">{ptName(row.name)}</span>
                {row.titles > 0 && <span className="ml-auto text-[9px] text-gold-600 tnum shrink-0">{row.titles}★</span>}
              </Link>
              {years.map((yr) => {
                const rank = row.cells[yr]
                return (
                  <Link key={yr} to={`/edicao/${yr}`} className="shrink-0 p-px" style={{ width: cell, height: cell }}
                    title={rank ? `${ptName(row.name)} · ${yr}` : ''}>
                    <span className="block w-full h-full" style={{ background: rank ? TIER_COLOR[rank] : 'rgba(20,17,11,0.04)' }} />
                  </Link>
                )
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

/* ---------------- #16 Sparkline (mini placement trail) ---------------- */
export function Sparkline({ data, w = 92, h = 26 }) {
  if (!data?.length) return null
  if (data.length === 1) {
    const only = data[0]
    return (
      <svg width={w} height={h} className="block" aria-hidden>
        <circle cx={w / 2} cy={h / 2} r={3} fill={TIER_COLOR[only.rank] || '#756a4d'} stroke="#14110b" strokeWidth={1.25} />
      </svg>
    )
  }
  const x = (i) => 3 + (i / (data.length - 1)) * (w - 6)
  const y = (rank) => 3 + ((rank - 1) / 7) * (h - 6)
  const pts = data.map((d, i) => `${x(i)},${y(d.rank)}`).join(' ')
  return (
    <svg width={w} height={h} className="block" aria-hidden>
      <polyline points={pts} fill="none" stroke="#b3a886" strokeWidth={1.25} />
      {data.map((d, i) => (
        <circle key={i} cx={x(i)} cy={y(d.rank)} r={d.rank <= 3 ? 2.4 : 1.6}
          fill={d.rank <= 3 ? TIER_COLOR[d.rank] : '#968a6b'} />
      ))}
    </svg>
  )
}
