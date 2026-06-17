import { useMemo, useState } from 'react'
import { geoNaturalEarth1, geoPath } from 'd3-geo'
import { feature } from 'topojson-client'
import topo from 'world-atlas/countries-110m.json'

/* ---------------------------------------------------------------------------
   ChampionsMap — almanac world map shading World Cup champions by titles.

   Props:
     data: Array<{ name, ptName, geoName, titles, years }>
       name    : canonical English name ("Brazil", "England")
       ptName  : Portuguese label for the tooltip ("Brasil")
       geoName : country name as found in world-atlas properties.name
                 (caller may pass it; we fall back to an internal override)
       titles  : integer title count
       years   : array of championship years
     onSelect(name): optional callback fired when a champion is clicked.
--------------------------------------------------------------------------- */

const VIEW_W = 980
const VIEW_H = 500

/* Champion English-name -> world-atlas properties.name. Used as a fallback
   when the caller doesn't provide geoName. England maps to the United Kingdom
   (the 110m atlas has no separate England geometry); West Germany folds into
   Germany. */
const GEO_OVERRIDE = {
  Brazil: 'Brazil',
  Germany: 'Germany',
  'West Germany': 'Germany',
  Italy: 'Italy',
  Argentina: 'Argentina',
  France: 'France',
  Uruguay: 'Uruguay',
  England: 'United Kingdom',
  Spain: 'Spain',
}

/* titles -> gold fill (deeper = more titles) */
function goldFor(titles) {
  if (titles >= 5) return '#8a6810'
  if (titles === 4) return '#ad8210'
  if (titles === 3) return '#c99a14'
  if (titles === 2) return '#e0b324'
  return '#f6ecc7'
}

const PAPER_200 = '#ece5d4'
const INK_950 = '#14110b'

const LEGEND = [
  { titles: 1, label: '1' },
  { titles: 2, label: '2' },
  { titles: 3, label: '3' },
  { titles: 4, label: '4' },
  { titles: 5, label: '5+' },
]

export function ChampionsMap({ data = [], onSelect }) {
  const [hover, setHover] = useState(null) // { champ, x, y }

  // Decode topojson + fit projection once (pure compute, SSR-safe).
  const features = useMemo(
    () => feature(topo, topo.objects.countries).features,
    [],
  )

  const pathFor = useMemo(() => {
    const projection = geoNaturalEarth1().fitSize([VIEW_W, VIEW_H], {
      type: 'FeatureCollection',
      features,
    })
    return geoPath(projection)
  }, [features])

  // Map world-atlas geoName -> champion record.
  const champByGeo = useMemo(() => {
    const m = new Map()
    for (const c of data) {
      const geo = c.geoName || GEO_OVERRIDE[c.name] || c.name
      const prev = m.get(geo)
      // If two champions resolve to the same geometry (e.g. England + UK),
      // keep the one with more titles.
      if (!prev || (c.titles || 0) > (prev.titles || 0)) m.set(geo, c)
    }
    return m
  }, [data])

  return (
    <div className="relative w-full">
      <svg
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        className="w-full h-auto"
        role="img"
        aria-label="Mapa-múndi dos campeões da Copa do Mundo"
      >
        {features.map((f) => {
          const geoName = f.properties?.name
          const champ = geoName ? champByGeo.get(geoName) : undefined
          const isHover = hover && champ && hover.champ === champ
          const fill = champ ? goldFor(champ.titles) : PAPER_200
          return (
            <path
              key={f.id || geoName}
              d={pathFor(f) || undefined}
              fill={fill}
              stroke={INK_950}
              strokeWidth={isHover ? 1 : 0.4}
              style={{
                cursor: champ ? 'pointer' : 'default',
                transition: 'stroke-width 0.12s ease',
              }}
              onMouseEnter={
                champ
                  ? (e) => setHover({ champ, x: e.clientX, y: e.clientY })
                  : undefined
              }
              onMouseMove={
                champ
                  ? (e) =>
                      setHover((h) =>
                        h && h.champ === champ
                          ? { champ, x: e.clientX, y: e.clientY }
                          : h,
                      )
                  : undefined
              }
              onMouseLeave={champ ? () => setHover(null) : undefined}
              onClick={
                champ ? () => onSelect && onSelect(champ.name) : undefined
              }
            />
          )
        })}
      </svg>

      {/* Legend — gold ramp (sharp swatches, newsprint) */}
      <div className="glass absolute left-3 bottom-3 px-3 py-2">
        <div className="kicker text-ink-600 mb-1.5">Títulos</div>
        <div className="flex items-center gap-1.5">
          {LEGEND.map((l) => (
            <div key={l.titles} className="flex flex-col items-center gap-1">
              <span
                className="block w-5 h-3.5 ring-1 ring-ink-950/25"
                style={{ background: goldFor(l.titles) }}
                aria-hidden
              />
              <span className="tnum text-[10px] text-ink-600 leading-none">
                {l.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Tooltip — follows the cursor (fixed, viewport coords) */}
      {hover && (
        <div
          className="glass pointer-events-none fixed z-50 px-3 py-2 max-w-[220px]"
          style={{
            left: Math.min(hover.x + 14, (typeof window !== 'undefined' ? window.innerWidth : VIEW_W) - 230),
            top: hover.y + 14,
          }}
        >
          <div className="font-display uppercase tracking-wide text-base leading-none text-ink-950">
            {hover.champ.ptName || hover.champ.name}
          </div>
          <div className="mt-1 text-xs font-bold uppercase tracking-wider text-gold-700">
            <span className="tnum">{hover.champ.titles}</span>× campeão
          </div>
          {hover.champ.years?.length ? (
            <div className="tnum mt-1 text-[11px] text-ink-600 leading-snug">
              {hover.champ.years.join(' · ')}
            </div>
          ) : null}
        </div>
      )}
    </div>
  )
}

export default ChampionsMap
