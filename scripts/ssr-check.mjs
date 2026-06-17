import { createServer } from 'vite'

const routes = [
  ['/', 'Toda a história'],
  ['/copa-2026', 'Copa do Mundo 2026'],
  ['/edicao/1930', 'Copa 1930'],
  ['/edicao/1950', 'Copa 1950'],
  ['/edicao/1970', 'Copa 1970'],
  ['/edicao/2026', 'andamento'],
  ['/edicoes', 'Todas as Copas'],
  ['/selecoes', 'disputaram'],
  ['/selecao/Brazil', 'Brasil'],
  ['/selecao/Germany', 'Alemanha'],
  ['/selecao/Russia', 'Rússia'],
  ['/selecao/DR Congo', 'RD Congo'],
  ['/jogadores', 'Artilheiros'],
  // H2H now loads the head-to-head data client-side (per-country intl file); SSR renders the shell
  ['/confronto/Brazil/Argentina', 'Confronto direto'],
  ['/confronto/Brazil/Canada', 'Confronto direto'],
  ['/recordes', 'goleadas'],
  ['/panorama', 'Panorama histórico'],
  ['/estadios', 'Palcos da história'],
  ['/estadio/estadio-azteca-mexico-city', 'Jogos disputados aqui'],
  ['/rota-invalida', 'fora de campo'],
]

const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' })
const { render } = await vite.ssrLoadModule('/src/ssr-entry.jsx')

let pass = 0, fail = 0
for (const [path, needle] of routes) {
  try {
    const html = render(path)
    const ok = html.includes(needle)
    if (ok) { pass++; console.log(`✓ ${path}  (${html.length}b)`) }
    else { fail++; console.log(`✗ ${path}  rendered but MISSING "${needle}" (${html.length}b)`) }
  } catch (e) {
    fail++
    console.log(`✗ ${path}  THREW: ${e.message}`)
  }
}
console.log(`\n${pass} ok, ${fail} fail`)
await vite.close()
process.exit(fail ? 1 : 0)
