# 🏆 Planeta Copa

Visualizador da história completa da Copa do Mundo (1930–2026): campeões, confrontos
diretos, artilheiros, chaveamentos, tabelas de grupos, trajetória de cada seleção e a
Copa de 2026 acontecendo agora.

Vite + React 19 + Tailwind v4. Sem backend — os dados são pré-processados em build e
embutidos no app.

## Comandos

```bash
npm install
npm run dev      # ambiente de desenvolvimento
npm run data     # regenera src/data/*.json a partir de data-src/
npm run build    # roda o pipeline de dados + build de produção (dist/)
npm run refresh  # repuxa os dados que mudam ao vivo (Copa 2026 + jogos internacionais) p/ data-src
npm run update   # refresh + build — deixa o app com os resultados mais recentes
npm run smoke    # render check (SSR) de todas as rotas — falha se alguma página quebrar
npm run preview  # serve o build de produção
```

### "Ao vivo"

O app é **estático** (dados assados no build), então não há tempo-real próprio. Para refletir
a Copa que está acontecendo, rode `npm run update` (repuxa os resultados/artilheiros atuais da
fonte e reconstrói). Para ficar automático durante o torneio, agende isso (cron / GitHub Action)
a cada poucos minutos + redeploy. Atualização minuto-a-minuto de verdade exigiria uma API paga
e um backend — fora do escopo offline.

## De onde vêm os dados

**Duas fontes**, ambas de domínio público / abertas:

1. **[openfootball/worldcup.json](https://github.com/openfootball/worldcup.json)** — só Copas do
   Mundo (placares, chaveamentos, grupos, elencos 2026). Cópia bruta em `data-src/<ano>/`.
2. **[martj42/international_results](https://github.com/martj42/international_results)** — **todos**
   os jogos de seleção desde 1872 (amistosos, eliminatórias, torneios continentais), com autores
   de gol e disputas de pênalti. Cópia bruta em `data-src/intl/` (3 CSVs).
3. **[jfjelstul/worldcup](https://github.com/jfjelstul/worldcup)** — base acadêmica com **todos os
   gols de todas as Copas 1930–2022** e seus autores. Usada para a artilharia das Copas ficar
   exata (1954–2010 não têm autor no openfootball). Cópia em `data-src/jfjelstul/`.

**Nações históricas são fundidas no sucessor moderno** (`SUCCESSOR` em `build-data.mjs`): Alemanha
Ocidental + Oriental → Alemanha; URSS → Rússia; Tchecoslováquia → Tchéquia; Iugoslávia + Sérvia e
Montenegro → Sérvia; Zaire → RD Congo; Índias Orientais Holandesas → Indonésia. Por isso a Alemanha
aparece com 4 títulos (1954/74/90 + 2014) e há 8 campeões distintos.

`scripts/build-data.mjs` cuida da fonte #1. `scripts/build-intl.mjs` cuida da #2: normaliza ~213
seleções reconhecidas (descartando times de fantasia/regionais), agrega retrospecto por país,
artilharia, confronto direto por competição e rankings. Gera datasets embutidos em `src/data/`
(`players`, `intlIndex`, `intlSummary`) e um arquivo pesado por seleção em `public/intl/<slug>.json`
(carregado sob demanda no cliente — não vai no bundle). `npm run data` roda os dois.

`scripts/build-data.mjs` lê as Copas, normaliza e gera `src/data/`:

- normaliza grafias de seleções (`Bosnia-Herzegovina` → `Bosnia & Herzegovina`, `USA` →
  `United States`, etc.) e nomes de fase inconsistentes (`Quarterfinals`/`Quarter-finals`…);
- monta o mapa de bandeiras via ISO (incl. seleções históricas como `West Germany`,
  `Soviet Union`, `Yugoslavia` — bandeiras servidas por flagcdn.com);
- apura pódio (lista curada oficial da FIFA) e a campanha de cada seleção por edição;
- agrega retrospecto por país, confrontos diretos e artilharia;
- transforma os arquivos de 2026 (times, grupos, elencos, estádios).

### Limitação conhecida dos dados

A artilharia das **Copas do Mundo** agora é **completa** (1930–2026): Fjelstul cobre 1930–2022 e o
openfootball cobre 2026 — Klose (16), Ronaldo (15), Müller (14), Fontaine (13) no topo, como deve ser.

Na base internacional, **placares e resultados são completos** (49 mil partidas), mas a planilha
de autores de gol cobre só parte dos jogos (sobretudo competições oficiais — amistosos e eras
antigas têm lacunas). Logo, os totais de artilheiros internacionais são **mínimos documentados**,
não definitivos (ex.: Messi aparece com menos gols do que tem na realidade). A interface avisa isso
em todo lugar que mostra artilharia internacional.

Nomes em português ficam em `src/lib/names.js`; a chave canônica (inglês) é o id/rota.
