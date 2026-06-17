import { useEffect, useMemo, useRef, useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Users, User, CalendarDays, Swords, CornerDownLeft } from 'lucide-react'

/* ---------------- type metadata (label + icon, in display order) ---------------- */
const GROUPS = [
  { type: 'selecao', label: 'Seleções', Icon: Users },
  { type: 'jogador', label: 'Jogadores', Icon: User },
  { type: 'edicao', label: 'Edições', Icon: CalendarDays },
  { type: 'confronto', label: 'Confrontos', Icon: Swords },
]
const ICON_OF = GROUPS.reduce((acc, g) => ({ ...acc, [g.type]: g.Icon }), {})

const MAX_RESULTS = 30
const DEFAULT_COUNT = 8

/* diacritic + case insensitive normalize */
function norm(s) {
  return String(s || '')
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
}

/* ---------------- global command palette ---------------- */
export function SearchPalette({ items = [] }) {
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const inputRef = useRef(null)
  const listRef = useRef(null)

  /* document-level Cmd/Ctrl+K listener — registered once, browser-only */
  useEffect(() => {
    function onKey(e) {
      if ((e.metaKey || e.ctrlKey) && (e.key === 'k' || e.key === 'K')) {
        e.preventDefault()
        setOpen((v) => !v)
      } else if (e.key === 'Escape') {
        setOpen(false)
      }
    }
    function onTrigger() { setOpen(true) }
    window.addEventListener('keydown', onKey)
    window.addEventListener('palette:open', onTrigger)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('palette:open', onTrigger)
    }
  }, [])

  /* focus input when opening (no setState — keeps the effect a pure side-effect) */
  useEffect(() => {
    if (open) {
      const id = requestAnimationFrame(() => inputRef.current?.focus())
      return () => cancelAnimationFrame(id)
    }
  }, [open])

  /* filtered, flat list (capped) */
  const results = useMemo(() => {
    const q = norm(query.trim())
    let list
    if (!q) {
      list = items.slice(0, DEFAULT_COUNT)
    } else {
      list = items.filter((it) => norm(it.label).includes(q) || norm(it.sub).includes(q))
    }
    return list.slice(0, MAX_RESULTS)
  }, [items, query])

  /* group the flat list, preserving a stable flat index for keyboard nav */
  const groups = useMemo(() => {
    let flat = 0
    return GROUPS.map((g) => {
      const rows = results
        .filter((it) => it.type === g.type)
        .map((it) => ({ item: it, index: flat++ }))
      return { ...g, rows }
    }).filter((g) => g.rows.length > 0)
  }, [results])

  /* clamp the highlight to the current result count (derived, no effect) */
  const activeIndex = results.length ? Math.min(active, results.length - 1) : 0

  const close = useCallback(() => {
    setOpen(false)
    setQuery('')
    setActive(0)
  }, [])

  const select = useCallback(
    (item) => {
      if (!item) return
      close()
      navigate(item.to)
    },
    [close, navigate]
  )

  function onInputKey(e) {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive(results.length ? (activeIndex + 1) % results.length : 0)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive(results.length ? (activeIndex - 1 + results.length) % results.length : 0)
    } else if (e.key === 'Enter') {
      e.preventDefault()
      select(results[activeIndex])
    } else if (e.key === 'Escape') {
      e.preventDefault()
      close()
    }
  }

  /* scroll the highlighted row into view */
  useEffect(() => {
    if (!open) return
    const el = listRef.current?.querySelector(`[data-idx="${activeIndex}"]`)
    el?.scrollIntoView({ block: 'nearest' })
  }, [activeIndex, open, results])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center px-4 pt-[12vh] fade-in"
      style={{ background: 'rgba(20,17,11,0.5)' }}
      onMouseDown={close}
      role="presentation"
    >
      <div
        className="glass w-full max-w-[640px] rounded-none flex flex-col overflow-hidden"
        onMouseDown={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Busca"
      >
        {/* input row */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-ink-950/16">
          <Search size={18} strokeWidth={2.5} className="text-ink-500 shrink-0" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onInputKey}
            placeholder="Buscar seleções, jogadores, edições…"
            className="flex-1 bg-transparent outline-none text-ink-950 placeholder:text-ink-400 text-base font-medium"
            spellCheck={false}
            autoComplete="off"
          />
          <kbd className="kicker text-ink-500 border border-ink-950/20 px-1.5 py-0.5 bg-paper-100 shrink-0">⌘K</kbd>
        </div>

        {/* results */}
        <div ref={listRef} className="overflow-y-auto no-scrollbar" style={{ maxHeight: '60vh' }}>
          {results.length === 0 ? (
            <div className="px-4 py-10 text-center">
              <Search size={28} strokeWidth={1.75} className="mx-auto text-ink-400" />
              <p className="text-sm text-ink-500 mt-2">Nenhum resultado para “{query}”.</p>
            </div>
          ) : (
            groups.map((g) => (
              <div key={g.type} className="py-1">
                <div className="kicker text-flame-600 px-4 pt-2 pb-1">{g.label}</div>
                {g.rows.map(({ item, index }) => {
                  const isActive = index === activeIndex
                  const Icon = ICON_OF[item.type] || Search
                  return (
                    <button
                      key={`${item.type}-${item.to}-${index}`}
                      data-idx={index}
                      type="button"
                      onMouseEnter={() => setActive(index)}
                      onClick={() => select(item)}
                      className={`w-full text-left flex items-center gap-3 px-4 py-2.5 transition-colors ${
                        isActive ? 'bg-ink-950 text-paper-50' : 'text-ink-950 hover:bg-paper-100'
                      }`}
                    >
                      {item.iso ? (
                        <img
                          src={`https://flagcdn.com/${item.iso}.svg`}
                          alt=""
                          width={22}
                          height={16}
                          loading="lazy"
                          style={{ width: 22, height: 16 }}
                          className="inline-block shrink-0 object-cover ring-1 ring-ink-950/25"
                        />
                      ) : (
                        <span className={`shrink-0 ${isActive ? 'text-paper-50' : 'text-ink-500'}`}>
                          <Icon size={18} strokeWidth={2.5} />
                        </span>
                      )}
                      <span className="min-w-0 flex-1">
                        <span className="block font-medium truncate">{item.label}</span>
                        {item.sub && (
                          <span className={`block text-xs truncate ${isActive ? 'text-paper-200' : 'text-ink-500'}`}>
                            {item.sub}
                          </span>
                        )}
                      </span>
                      {isActive && <CornerDownLeft size={15} strokeWidth={2.5} className="shrink-0 text-paper-200" />}
                    </button>
                  )
                })}
              </div>
            ))
          )}
        </div>

        {/* footer hint */}
        <div className="flex items-center justify-between gap-3 px-4 py-2 border-t border-ink-950/16 bg-paper-100">
          <span className="kicker text-ink-500">O Almanaque · Busca</span>
          <span className="text-[11px] text-ink-500 tracking-wide">↑↓ navegar · ↵ abrir · esc fechar</span>
        </div>
      </div>
    </div>
  )
}
