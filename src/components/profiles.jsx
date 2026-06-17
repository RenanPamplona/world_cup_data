import { useEffect } from 'react'
import { X, LandPlot } from 'lucide-react'
import { Flag } from './ui'
import { ptName } from '../lib/names'

const POS_FULL = { GK: 'Goleiro', DF: 'Defensor', MF: 'Meio-campista', FW: 'Atacante' }

const initials = (name) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase()

/* square photo with graceful initials fallback */
export function Avatar({ src, name, size = 44, className = '' }) {
  if (src) {
    return (
      <img src={src} alt={name} width={size} height={size} loading="lazy"
        style={{ width: size, height: size }}
        className={`object-cover object-top ring-1 ring-ink-950/20 bg-paper-200 shrink-0 ${className}`} />
    )
  }
  return (
    <span style={{ width: size, height: size, fontSize: size * 0.36 }}
      className={`inline-flex items-center justify-center font-display text-ink-500 bg-paper-200 ring-1 ring-ink-950/15 shrink-0 ${className}`}>
      {initials(name)}
    </span>
  )
}

/* almanac modal shell */
export function Modal({ onClose, children, label }) {
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = '' }
  }, [onClose])
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4" role="dialog" aria-label={label} aria-modal="true">
      <div className="absolute inset-0 bg-ink-950/60" onClick={onClose} />
      <div className="relative w-full sm:max-w-2xl max-h-[92vh] overflow-y-auto bg-paper-50 frame fade-in">
        <button onClick={onClose} aria-label="Fechar"
          className="absolute top-3 right-3 z-10 w-9 h-9 flex items-center justify-center bg-paper-50 border-2 border-ink-950 text-ink-950 hover:bg-flame-500 hover:text-paper-50 transition-colors"><X size={18} strokeWidth={2.5} /></button>
        {children}
      </div>
    </div>
  )
}

const fmtDob = (dob) => {
  if (!dob) return null
  const [y, m, d] = dob.split('-')
  const months = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']
  return `${+d} ${months[+m - 1]} ${y}`
}

export function PlayerModal({ player, team, wiki, onClose }) {
  const w = wiki || {}
  const photo = w.image || w.thumb || null
  return (
    <Modal onClose={onClose} label={player.name}>
      <div className="sm:flex">
        <div className="sm:w-56 shrink-0 bg-ink-950 flex items-center justify-center p-6 sm:p-0">
          {photo
            ? <img src={photo} alt={player.name} className="w-40 h-40 sm:w-full sm:h-64 object-cover object-top" loading="lazy" />
            : <div className="w-40 h-40 sm:w-full sm:h-64 flex items-center justify-center font-display text-6xl text-paper-300">{initials(player.name)}</div>}
        </div>
        <div className="p-5 sm:p-6 min-w-0 flex-1">
          <div className="flex items-center gap-2 mb-1">
            <Flag name={team} size={18} />
            <span className="kicker text-ink-600">{ptName(team)} · {player.number}</span>
          </div>
          <h2 className="headline text-2xl sm:text-3xl text-ink-950">{player.name}</h2>
          <div className="mt-1 text-sm text-ink-600">{w.descr || `${POS_FULL[player.pos] || player.pos}`}</div>

          <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
            <Info label="Posição" value={POS_FULL[player.pos] || player.pos} />
            {player.age != null && <Info label="Idade" value={`${player.age} anos`} />}
            <Info label="Clube" value={player.club + (player.clubCountry ? ` (${player.clubCountry})` : '')} />
            {fmtDob(player.dob) && <Info label="Nascimento" value={fmtDob(player.dob)} />}
          </div>

          {w.extract && <p className="mt-4 text-sm leading-relaxed text-ink-700 border-t-2 border-ink-950/85 pt-3">{w.extract}</p>}

          {w.url
            ? <a href={w.url} target="_blank" rel="noreferrer" className="inline-block mt-4 text-xs font-bold uppercase tracking-wide text-flame-600 hover:text-flame-700">Ler na Wikipédia →</a>
            : <p className="mt-4 text-[11px] text-ink-500 italic">Sem perfil enciclopédico disponível para este jogador.</p>}
        </div>
      </div>
    </Modal>
  )
}

function Info({ label, value }) {
  return (
    <div>
      <div className="kicker text-ink-500">{label}</div>
      <div className="text-ink-900 font-medium truncate">{value}</div>
    </div>
  )
}

export function StadiumModal({ stadium, onClose }) {
  const w = stadium.wiki || {}
  const photo = w.image || w.thumb || null
  const maps = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${stadium.name} ${stadium.city}`)}`
  return (
    <Modal onClose={onClose} label={stadium.name}>
      {photo
        ? <img src={photo} alt={stadium.name} className="w-full h-52 sm:h-64 object-cover bg-ink-950" loading="lazy" />
        : <div className="w-full h-40 bg-ink-950 flex items-center justify-center text-paper-300"><LandPlot size={56} strokeWidth={1.5} /></div>}
      <div className="p-5 sm:p-6">
        <div className="flex items-center gap-2 mb-1">
          <Flag code={stadium.cc} size={18} />
          <span className="kicker text-ink-600">{stadium.city}</span>
        </div>
        <h2 className="headline text-2xl sm:text-3xl text-ink-950">{stadium.name}</h2>
        <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-3">
          <Stat2 label="Capacidade" value={stadium.capacity ? stadium.capacity.toLocaleString('pt-BR') : '—'} />
          <Stat2 label="Fuso" value={stadium.timezone} />
          <Stat2 label="Coordenadas" value={stadium.coords || '—'} />
        </div>
        {w.extract && <p className="mt-4 text-sm leading-relaxed text-ink-700 border-t-2 border-ink-950/85 pt-3">{w.extract}</p>}
        <div className="mt-4 flex flex-wrap gap-4">
          <a href={maps} target="_blank" rel="noreferrer" className="text-xs font-bold uppercase tracking-wide text-flame-600 hover:text-flame-700">Ver no mapa →</a>
          {w.url && <a href={w.url} target="_blank" rel="noreferrer" className="text-xs font-bold uppercase tracking-wide text-flame-600 hover:text-flame-700">Wikipédia →</a>}
        </div>
      </div>
    </Modal>
  )
}

function Stat2({ label, value }) {
  return (
    <div className="bg-paper-200 px-3 py-2">
      <div className="kicker text-ink-500">{label}</div>
      <div className="text-ink-950 font-display text-lg tnum truncate">{value}</div>
    </div>
  )
}
