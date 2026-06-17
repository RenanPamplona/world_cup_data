import { Link } from 'react-router-dom'
import { Trophy, Medal as MedalIcon, Search, ChevronRight } from 'lucide-react'
import { getCountry, team2026, flagOf, isRealCountry } from '../lib/data'
import { ptName } from '../lib/names'

/* ---------------- Breadcrumb (editorial trail) ---------------- */
export function Breadcrumb({ items }) {
  if (!items?.length) return null
  return (
    <nav aria-label="Trilha" className="flex items-center gap-1.5 flex-wrap text-[11px] font-bold uppercase tracking-wider text-ink-500 mb-3">
      {items.map((it, i) => {
        const last = i === items.length - 1
        return (
          <span key={i} className="inline-flex items-center gap-1.5 min-w-0">
            {it.to && !last
              ? <Link to={it.to} className="hover:text-flame-600 transition-colors truncate">{it.label}</Link>
              : <span className={`truncate ${last ? 'text-ink-900' : ''}`}>{it.label}</span>}
            {!last && <ChevronRight size={12} strokeWidth={3} className="text-ink-300 shrink-0" />}
          </span>
        )
      })}
    </nav>
  )
}

/* ---------------- Flag (flagcdn SVG, crisp on every OS) ---------------- */
export function Flag({ name, code, size = 18, className = '', ring = true }) {
  const iso = (code || getCountry(name)?.code || team2026(name)?.iso || '').toLowerCase()
  const w = Math.round(size * 1.4)
  if (!iso) {
    return <span style={{ fontSize: size }} className={className} aria-label={name}>{flagOf(name)}</span>
  }
  return (
    <img
      src={`https://flagcdn.com/${iso}.svg`}
      alt=""
      width={w}
      height={size}
      loading="lazy"
      style={{ width: w, height: size }}
      className={`inline-block shrink-0 object-cover ${ring ? 'ring-1 ring-ink-950/25' : ''} ${className}`}
    />
  )
}

/* ---------------- Country link with flag ---------------- */
export function CountryLink({ name, size = 18, className = '', flagClass = '', bold = false, hideFlag = false }) {
  const real = isRealCountry(name)
  if (!real) {
    return <span className={`text-ink-400 ${className}`}>{name}</span>
  }
  return (
    <Link
      to={`/selecao/${encodeURIComponent(name)}`}
      className={`group inline-flex items-center gap-2 ${className}`}
    >
      {!hideFlag && <Flag name={name} size={size} className={flagClass} />}
      <span className={`truncate decoration-flame-500/0 group-hover:decoration-flame-500 underline underline-offset-2 decoration-2 transition-colors group-hover:text-flame-600 ${bold ? 'font-bold' : 'font-medium'}`}>{ptName(name)}</span>
    </Link>
  )
}

/* ---------------- Card (almanac panel) ---------------- */
export function Card({ children, className = '', hover = false, as: As = 'div', ...rest }) {
  return (
    <As className={`glass ${hover ? 'glass-hover' : ''} ${className}`} {...rest}>
      {children}
    </As>
  )
}

/* ---------------- Section title (editorial header w/ rule) ---------------- */
export function SectionTitle({ children, icon, sub, right }) {
  return (
    <div className="mb-5">
      <div className="flex items-end justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <span className="w-3 h-7 bg-flame-500 shrink-0" aria-hidden />
          <div className="min-w-0">
            <h2 className="headline text-2xl sm:text-3xl text-ink-950 flex items-center gap-2.5">
              {icon && <span className="text-ink-900">{icon}</span>}
              {children}
            </h2>
          </div>
        </div>
        {right && <div className="shrink-0 text-sm">{right}</div>}
      </div>
      {sub && <p className="text-sm text-ink-600 mt-1.5 pl-6">{sub}</p>}
      <hr className="rule mt-3 border-ink-950/85" />
    </div>
  )
}

/* ---------------- Stat card ---------------- */
export function Stat({ label, value, sub, accent = 'ink', icon }) {
  const accents = {
    ink: 'text-ink-950', flame: 'text-flame-600', gold: 'text-gold-600', pitch: 'text-pitch-600',
  }
  return (
    <Card className="p-4 sm:p-5">
      <div className="kicker flex items-center gap-1.5 text-ink-600">
        {icon}<span>{label}</span>
      </div>
      <div className={`mt-2 text-3xl sm:text-4xl font-display tnum leading-none ${accents[accent] || accents.ink}`}>{value}</div>
      {sub && <div className="text-xs text-ink-600 mt-1.5">{sub}</div>}
    </Card>
  )
}

/* ---------------- Pill / Badge ---------------- */
export function Pill({ children, color = 'ink', className = '', ...rest }) {
  const colors = {
    ink: 'bg-ink-950 text-paper-50',
    soft: 'bg-paper-200 text-ink-700 ring-1 ring-ink-950/15',
    flame: 'bg-flame-500 text-paper-50',
    gold: 'bg-gold-100 text-gold-700 ring-1 ring-gold-600/40',
    pitch: 'bg-pitch-100 text-pitch-700 ring-1 ring-pitch-600/35',
  }
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider ${colors[color] || colors.ink} ${className}`} {...rest}>
      {children}
    </span>
  )
}

/* ---------------- Medal (placement) ---------------- */
const MEDALS = {
  1: { Icon: Trophy, label: 'Campeão', cls: 'text-gold-600' },
  2: { Icon: MedalIcon, label: 'Vice', cls: 'text-ink-500' },
  3: { Icon: MedalIcon, label: '3º lugar', cls: 'text-flame-700' },
  4: { Icon: null, label: '4º lugar', cls: 'text-ink-600' },
}
export function Medal({ rank, withLabel = false }) {
  const m = MEDALS[rank]
  if (!m) return null
  return (
    <span className={`inline-flex items-center gap-1.5 font-bold ${m.cls}`}>
      {m.Icon ? <m.Icon size={16} strokeWidth={2.5} /> : <span className="font-display text-sm">4º</span>}
      {withLabel && <span className="text-xs">{m.label}</span>}
    </span>
  )
}

/* ---------------- Empty state ---------------- */
export function Empty({ children, icon }) {
  return (
    <div className="text-center py-12 text-ink-400">
      <div className="flex justify-center mb-3">{icon || <Search size={32} strokeWidth={1.75} />}</div>
      <div className="text-sm text-ink-500">{children}</div>
    </div>
  )
}
