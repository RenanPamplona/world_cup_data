import { Flag } from './ui'
import { Link } from 'react-router-dom'
import { isRealCountry } from '../lib/data'
import { ptName } from '../lib/names'

export function GroupTable({ group, qualify = 2 }) {
  return (
    <div className="glass overflow-hidden">
      <div className="px-4 py-2.5 bg-ink-950 flex items-center justify-between">
        <span className="font-display text-base uppercase tracking-wide text-paper-50">{group.name}</span>
      </div>
      <table className="w-full text-sm">
        <thead>
          <tr className="kicker text-ink-500">
            <th className="text-left py-2 pl-4 pr-2">#</th>
            <th className="text-left py-2">Seleção</th>
            <th className="text-center px-1.5 w-8">P</th>
            <th className="text-center px-1.5 w-8 hidden sm:table-cell">V</th>
            <th className="text-center px-1.5 w-8 hidden sm:table-cell">E</th>
            <th className="text-center px-1.5 w-8 hidden sm:table-cell">D</th>
            <th className="text-center px-1.5 w-10">SG</th>
            <th className="text-center px-1.5 pr-4 w-8 text-flame-600">Pts</th>
          </tr>
        </thead>
        <tbody>
          {group.rows.map((r, i) => {
            const gd = r.GF - r.GA
            const qual = i < qualify
            return (
              <tr key={r.name} className="border-t border-ink-950/10">
                <td className="py-2 pl-4 pr-2">
                  <span className={`inline-flex items-center justify-center w-5 h-5 text-[11px] font-bold ${qual ? 'bg-pitch-500 text-paper-50' : 'text-ink-400'}`}>{i + 1}</span>
                </td>
                <td className="py-2">
                  {isRealCountry(r.name) ? (
                    <Link to={`/selecao/${encodeURIComponent(r.name)}`} className="inline-flex items-center gap-2 hover:text-flame-600 transition-colors font-medium">
                      <Flag name={r.name} size={16} /><span className="truncate">{ptName(r.name)}</span>
                    </Link>
                  ) : <span className="text-ink-500">{r.name}</span>}
                </td>
                <td className="text-center tnum text-ink-700">{r.P}</td>
                <td className="text-center tnum text-ink-700 hidden sm:table-cell">{r.W}</td>
                <td className="text-center tnum text-ink-700 hidden sm:table-cell">{r.D}</td>
                <td className="text-center tnum text-ink-700 hidden sm:table-cell">{r.L}</td>
                <td className={`text-center tnum font-semibold ${gd > 0 ? 'text-pitch-600' : gd < 0 ? 'text-flame-600' : 'text-ink-500'}`}>{gd > 0 ? '+' : ''}{gd}</td>
                <td className="text-center tnum font-bold text-ink-950 pr-4">{r.Pts}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
