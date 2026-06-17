import { useState, useRef, useEffect } from 'react'
import { Star } from 'lucide-react'
import { Flag } from './ui'
import { countries } from '../lib/data'
import { ptName, matchesQuery } from '../lib/names'

export function CountryPicker({ value, onChange, placeholder = 'Buscar seleção…', exclude }) {
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const ref = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [])
  useEffect(() => { if (open) inputRef.current?.focus() }, [open])

  const list = countries
    .filter((c) => c.name !== exclude && (q ? matchesQuery(c.name, q) : true))
    .sort((a, b) => ptName(a.name).localeCompare(ptName(b.name)))
    .slice(0, 60)

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center gap-2.5 px-3.5 py-3 glass glass-hover text-left"
      >
        {value ? (
          <>
            <Flag name={value} size={22} />
            <span className="font-bold truncate text-ink-950">{ptName(value)}</span>
          </>
        ) : (
          <span className="text-ink-500">{placeholder}</span>
        )}
        <svg className="ml-auto w-4 h-4 text-ink-500 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m6 9 6 6 6-6" /></svg>
      </button>

      {open && (
        <div className="absolute z-30 mt-2 w-full bg-paper-50 border-2 border-ink-950 shadow-[5px_5px_0_0_var(--color-ink-950)] overflow-hidden">
          <div className="p-2 border-b-2 border-ink-950">
            <input
              ref={inputRef}
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Digite o país…"
              className="w-full bg-paper-100 px-3 py-2 text-sm outline-none border border-ink-950/15 focus:border-flame-500 placeholder:text-ink-400 text-ink-950"
            />
          </div>
          <div className="max-h-72 overflow-y-auto py-1">
            {list.length === 0 && <div className="px-3 py-4 text-sm text-ink-500 text-center">Nada encontrado</div>}
            {list.map((c) => (
              <button
                key={c.name}
                onClick={() => { onChange(c.name); setOpen(false); setQ('') }}
                className="w-full flex items-center gap-2.5 px-3 py-2 hover:bg-paper-200 text-left text-sm"
              >
                <Flag name={c.name} size={18} />
                <span className="truncate text-ink-800">{ptName(c.name)}</span>
                {c.titlesCount > 0 && (
                  <span className="ml-auto inline-flex items-center gap-0.5 text-gold-600">
                    {Array.from({ length: Math.min(c.titlesCount, 5) }).map((_, i) => <Star key={i} size={11} fill="currentColor" strokeWidth={0} />)}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
