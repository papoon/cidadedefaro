// pages.mjs - The single list of HTML pages, shared by vite.config.js (build inputs),
// scripts/build-en.mjs (English versions) and scripts/check-site.mjs (consistency checks).

export const SITE_URL = 'https://faroformoso.pt';

export const htmlPages = [
  'index.html',
  '404.html',
  'ambiente.html',
  'chegar-a-faro.html',
  'demo-alertas.html',
  'favoritos.html',
  'frases-uteis.html',
  'historia-faro.html',
  'hoteis.html',
  'estudantes.html',
  'idosos.html',
  'lazer.html',
  'mapa.html',
  'mobilidade.html',
  'offline.html',
  'oque-fazer-hoje.html',
  'planeador.html',
  'politica-privacidade.html',
  'praias.html',
  'problemas-frequentes.html',
  'restaurantes.html',
  'saude.html',
  'saude-onde-ir-agora.html',
  'sobre-projeto.html',
  'sugestoes.html',
  'termos-condicoes.html',
  'declaracao-acessibilidade.html',
  'transportes.html',
  'viver-em-faro.html'
]

// Pages without an English version under /en/ (internal demo)
export const NO_EN = new Set(['demo-alertas.html'])

export const enPages = htmlPages.filter((page) => !NO_EN.has(page))
