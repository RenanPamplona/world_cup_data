import { Routes, Route, NavLink, Link, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import { Trophy, Search } from 'lucide-react'
import Home from './pages/Home.jsx'
import Editions from './pages/Editions.jsx'
import Edition from './pages/Edition.jsx'
import Countries from './pages/Countries.jsx'
import Country from './pages/Country.jsx'
import Players from './pages/Players.jsx'
import H2H from './pages/H2H.jsx'
import Records from './pages/Records.jsx'
import Panorama from './pages/Panorama.jsx'
import Stadiums from './pages/Stadiums.jsx'
import Stadium from './pages/Stadium.jsx'
import Cup2026 from './pages/Cup2026.jsx'
import NotFound from './pages/NotFound.jsx'
import { SearchPalette } from './components/search.jsx'
import { searchIndex } from './lib/data'

const NAV = [
  { to: '/', label: 'Início', end: true },
  { to: '/copa-2026', label: 'Copa 2026' },
  { to: '/panorama', label: 'Panorama' },
  { to: '/edicoes', label: 'Edições' },
  { to: '/selecoes', label: 'Seleções' },
  { to: '/jogadores', label: 'Jogadores' },
  { to: '/confronto', label: 'Confronto' },
  { to: '/estadios', label: 'Estádios' },
  { to: '/recordes', label: 'Recordes' },
]

const openSearch = () => { if (typeof window !== 'undefined') window.dispatchEvent(new Event('palette:open')) }

function ScrollTop() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return null
}

function NavBar() {
  return (
    <header className="sticky top-0 z-40 border-b-2 border-ink-950 bg-paper-100/92 backdrop-blur-md">
      <div className="mx-auto max-w-6xl px-4 h-16 flex items-center gap-4">
        <Link to="/" className="flex items-center gap-2 shrink-0">
          <Trophy size={24} strokeWidth={2.5} className="text-flame-600" />
          <span className="font-display text-2xl tracking-tight uppercase text-ink-950">
            Planeta<span className="text-flame-600">Copa</span>
          </span>
        </Link>
        <nav className="ml-auto flex items-center gap-1 overflow-x-auto no-scrollbar">
          {NAV.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.end}
              className={({ isActive }) =>
                `px-3 py-1.5 text-sm font-bold uppercase tracking-wide whitespace-nowrap transition-colors ${
                  isActive ? 'bg-ink-950 text-paper-50' : 'text-ink-700 hover:text-ink-950 hover:bg-paper-200'
                }`
              }
            >
              {n.label}
            </NavLink>
          ))}
        </nav>
        <button
          onClick={openSearch}
          aria-label="Buscar"
          className="shrink-0 ml-1 inline-flex items-center gap-2 px-2.5 py-1.5 border-2 border-ink-950 bg-paper-50 hover:bg-paper-200 transition-colors text-ink-700"
        >
          <Search size={16} strokeWidth={2.5} />
          <kbd className="hidden sm:inline kicker text-ink-500">⌘K</kbd>
        </button>
      </div>
    </header>
  )
}

function Footer() {
  const sources = [
    { label: 'openfootball/worldcup.json', href: 'https://github.com/openfootball/worldcup.json', use: 'Copas do Mundo · jogos da Copa 2026' },
    { label: 'martj42/international_results', href: 'https://github.com/martj42/international_results', use: 'todos os jogos de seleção desde 1872' },
    { label: 'jfjelstul/worldcup', href: 'https://github.com/jfjelstul/worldcup', use: 'artilheiros de cada Copa (1930–2022)' },
    { label: 'Wikipedia / Wikimedia', href: 'https://www.wikipedia.org', use: 'fotos e biografias de jogadores e estádios' },
    { label: 'flagcdn.com', href: 'https://flagcdn.com', use: 'bandeiras das seleções' },
  ]
  return (
    <footer className="border-t-2 border-ink-950 mt-16">
      <div className="mx-auto max-w-6xl px-4 py-8">
        <div className="flex flex-col sm:flex-row gap-3 sm:items-baseline justify-between">
          <div className="text-sm text-ink-600">
            <span className="text-ink-950 font-display text-lg uppercase tracking-wide">Planeta Copa</span> · 1930–2026
          </div>
          <div className="kicker text-ink-500">Fontes de dados</div>
        </div>
        <hr className="my-3 border-ink-950/15" />
        <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-1.5 text-xs text-ink-600">
          {sources.map((s) => (
            <li key={s.label} className="flex flex-col">
              <a href={s.href} target="_blank" rel="noreferrer" className="text-flame-600 hover:text-flame-700 font-semibold">{s.label}</a>
              <span className="text-ink-500">{s.use}</span>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-[11px] text-ink-400 leading-relaxed max-w-3xl">
          Todas as fontes são de domínio público ou abertas. Placares e resultados são completos;
          a artilharia internacional (amistosos/eliminatórias) cobre só os gols com autor registrado
          na base, então totais de eras antigas são parciais.
        </p>
      </div>
    </footer>
  )
}

export default function App() {
  return (
    <div className="min-h-screen flex flex-col">
      <ScrollTop />
      <NavBar />
      <SearchPalette items={searchIndex()} />
      <main className="flex-1 mx-auto max-w-6xl w-full px-4 py-6 sm:py-8">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/copa-2026" element={<Cup2026 />} />
          <Route path="/panorama" element={<Panorama />} />
          <Route path="/edicoes" element={<Editions />} />
          <Route path="/edicao/:year" element={<Edition />} />
          <Route path="/selecoes" element={<Countries />} />
          <Route path="/selecao/:name" element={<Country />} />
          <Route path="/jogadores" element={<Players />} />
          <Route path="/confronto" element={<H2H />} />
          <Route path="/confronto/:a/:b" element={<H2H />} />
          <Route path="/estadios" element={<Stadiums />} />
          <Route path="/estadio/:slug" element={<Stadium />} />
          <Route path="/recordes" element={<Records />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}
