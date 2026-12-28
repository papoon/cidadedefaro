import { readFileSync } from 'node:fs'
import { describe, it, expect, vi, afterEach } from 'vitest'
import { SearchManager, renderSearchResults, groupResults } from '../src/utils/search.js'
import { htmlPages } from '../scripts/pages.mjs'

const sm = new SearchManager()

describe('SearchManager.search', () => {
  it('devolve [] para pesquisas vazias', () => {
    expect(sm.search('')).toEqual([])
    expect(sm.search('   ')).toEqual([])
  })

  it('põe a página de Saúde em primeiro para "saúde"', () => {
    const [first] = sm.search('Saúde')
    expect(first.id).toBe('page-saude')
  })

  it('ordena por score decrescente', () => {
    const results = sm.search('faro')
    for (let i = 1; i < results.length; i++) {
      expect(results[i - 1].score).toBeGreaterThanOrEqual(results[i].score)
    }
  })

  it('não rebenta com caracteres especiais de regex', () => {
    expect(() => sm.search('(*[')).not.toThrow()
  })
})

describe('SearchManager.highlightMatch', () => {
  it('assinala o termo sem distinguir maiúsculas', () => {
    expect(sm.highlightMatch('Mapa de Faro', 'faro')).toEqual([
      { text: 'Mapa de ', match: false },
      { text: 'Faro', match: true }
    ])
  })

  it('ignora acentos e mantém o texto original', () => {
    expect(sm.highlightMatch('Centro de Saúde de Faro', 'saude')).toEqual([
      { text: 'Centro de ', match: false },
      { text: 'Saúde', match: true },
      { text: ' de Faro', match: false }
    ])
  })

  it('funciona com acentos decompostos (NFD)', () => {
    const title = 'Saúde já'.normalize('NFD')
    const parts = sm.highlightMatch(title, 'saude')
    expect(parts[0]).toEqual({ text: 'Saúde'.normalize('NFD'), match: true })
    expect(parts.map((p) => p.text).join('')).toBe(title)
  })
})

describe('SearchManager.getSuggestions', () => {
  it('devolve no máximo 5 sugestões', () => {
    expect(sm.getSuggestions('a').length).toBeLessThanOrEqual(5)
    expect(sm.getSuggestions('')).toEqual([])
  })
})

describe('índice de pesquisa', () => {
  // Páginas que, de propósito, não aparecem na pesquisa: legais, offline e demo
  const NOT_IN_SEARCH = new Set([
    'politica-privacidade.html',
    'termos-condicoes.html',
    'declaracao-acessibilidade.html',
    '404.html', // a página de endereço inexistente não é um destino
    'offline.html',
    'demo-alertas.html'
  ])
  const indexedPages = sm.searchIndex.filter((i) => i.type === 'page').map((i) => i.url)

  it.each(htmlPages.filter((p) => !NOT_IN_SEARCH.has(p)))('%s está no índice', (page) => {
    expect(indexedPages).toContain(page)
  })

  it('só aponta para páginas que existem', () => {
    for (const item of sm.searchIndex) {
      expect(htmlPages, item.id).toContain(item.url.split(/[?#]/)[0])
    }
  })

  it('os links para secções de páginas apontam para ids existentes', () => {
    for (const { id, url } of sm.searchIndex) {
      const [page, hash] = url.split('#')
      if (!hash) continue
      expect(readFileSync(page, 'utf8'), id).toContain(`id="${hash}"`)
    }
  })

  it('todas as entradas têm título, descrição e palavras-chave em inglês', () => {
    for (const item of sm.searchIndex) {
      expect(item.en?.title, item.id).toBeTruthy()
      expect(item.en?.description, item.id).toBeTruthy()
      expect(item.en?.keywords?.length, item.id).toBeGreaterThan(0)
    }
  })
})

describe('acentos e línguas', () => {
  it.each([
    ['saude', 'page-saude'],
    ['idosos', 'page-idosos'],
    ['restaurantes', 'page-restaurantes'],
    ['hoteis', 'page-hoteis'],
    ['historia', 'page-historia'],
    ['onde ir agora', 'page-saude-agora'],
    ['health', 'page-saude'],
    ['hotels', 'page-hoteis'],
    ['elderly', 'page-idosos']
  ])('"%s" encontra %s em primeiro', (query, id) => {
    expect(sm.search(query)[0].id).toBe(id)
  })

  it('com e sem acento dá os mesmos resultados', () => {
    expect(sm.search('saude')).toEqual(sm.search('saúde'))
  })

  it('mostra o título na língua pedida, seja qual for a língua do termo', () => {
    expect(sm.search('saude', 'en')[0].title).toBe('Health')
    expect(sm.search('health', 'pt')[0].title).toBe('Saúde')
  })
})

describe('renderSearchResults', () => {
  it('destaca o termo e não interpreta HTML vindo dos dados', () => {
    const local = new SearchManager()
    local.addToIndex({ id: 'x', type: 'page', title: 'Zzz <img src=x>', description: '<b>d</b>', url: 'x.html' })
    const box = document.createElement('div')
    renderSearchResults(local.search('zzz'), box)
    expect(box.querySelector('mark').textContent).toBe('Zzz')
    expect(box.querySelector('img, b')).toBeNull()
    expect(box.querySelector('.result-title').textContent).toBe('Zzz <img src=x>')
  })
})

describe('farmácias, restaurantes e hotéis', () => {
  const readJson = (url) => JSON.parse(readFileSync(new URL(url).pathname.replace(/^\//, ''), 'utf8'))
  const online = () => vi.fn(async (url) => ({ ok: true, json: async () => readJson(url) }))
  const offline = () => vi.fn(async () => { throw new TypeError('Failed to fetch') })

  afterEach(() => vi.unstubAllGlobals())

  async function loaded() {
    vi.stubGlobal('fetch', online())
    const local = new SearchManager()
    await local.loadPlaces()
    return local
  }

  it('não pede dados antes de a pesquisa ser aberta, e pede cada lista só uma vez', async () => {
    const fetchMock = online()
    vi.stubGlobal('fetch', fetchMock)
    const local = new SearchManager()
    expect(fetchMock).not.toHaveBeenCalled()
    await Promise.all([local.loadPlaces(), local.loadPlaces()])
    await local.loadPlaces()
    expect(fetchMock).toHaveBeenCalledTimes(3)
  })

  it('"Almeida" traz primeiro a Farmácia Almeida e só depois os locais com Almeida na morada', async () => {
    const local = await loaded()
    const results = local.search('Almeida')
    expect(results[0].title).toBe('Farmácia Almeida')
    expect(results[0].url).toBe('saude.html#farm-02')
    expect(results[0].description).toContain('Estrada Senhora da Saúde')
    const byAddress = results.slice(1)
    for (const r of byAddress) {
      expect(r.address.toLowerCase(), r.title).toContain('almeida')
      expect(r.score, r.title).toBeLessThan(results[0].score)
    }
  })

  it('pesquisa pela morada, sem acentos, e destaca-a na descrição', async () => {
    const local = await loaded()
    const place = local.searchIndex.find((i) => i.type === 'location' && /rua/i.test(i.address))
    const street = place.address.split(',')[0]
    const plain = street.normalize('NFD').replace(/\p{M}/gu, '').toUpperCase()
    const result = local.search(plain).find((r) => r.id === place.id)
    expect(result, street).toBeTruthy()
    expect(result.descriptionHighlight.some((p) => p.match)).toBe(true)
  })

  it('cada local fica na sua categoria', async () => {
    const local = await loaded()
    expect(new Set(local.searchIndex.filter((i) => i.url.startsWith('saude.html#farm')).map((i) => i.category))).toEqual(new Set(['pharmacy']))
    expect(new Set(local.searchIndex.filter((i) => i.url.startsWith('restaurantes.html#')).map((i) => i.category))).toEqual(new Set(['restaurant']))
    expect(new Set(local.searchIndex.filter((i) => i.url.startsWith('hoteis.html#')).map((i) => i.category))).toEqual(new Set(['lodging']))
  })

  it.each([
    ['monaco', 'hoteis.html#hotel-5'],
    ['alianca', 'restaurantes.html#rest-1']
  ])('"%s" encontra %s', async (query, url) => {
    expect((await loaded()).search(query)[0].url).toBe(url)
  })

  it.each(['farmacia', 'pharmacy', 'restaurante', 'restaurant', 'hotel', 'cafe'])(
    'em termos gerais ("%s") a página vem antes dos locais', async (query) => {
      expect((await loaded()).search(query)[0].type).toBe('page')
    })

  it('todos os tipos dos JSON têm tradução', async () => {
    const places = (await loaded()).searchIndex.filter((i) => i.type === 'location')
    expect(places.length).toBeGreaterThan(40)
    const same = places.filter((p) => p.detail === p.en.detail).map((p) => p.detail.split(' · ')[0])
    expect([...new Set(same)].sort()).toEqual(['Café', 'Hostel', 'Hotel'])
  })

  it('sem rede, as páginas continuam pesquisáveis e os dados são pedidos de novo depois', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    vi.stubGlobal('fetch', offline())
    const local = new SearchManager()
    await local.loadPlaces()
    expect(local.search('saude')[0].id).toBe('page-saude')
    expect(local.search('Almeida')).toEqual([])

    vi.stubGlobal('fetch', online())
    await local.loadPlaces()
    expect(local.search('Almeida')[0].title).toBe('Farmácia Almeida')
  })
})

describe('agrupamento, filtros e sugestões', () => {
  const entry = (id, category, title, extra = {}) => ({
    id, type: category === 'page' || category === 'service' ? category : 'location', category,
    title, description: `${title} desc`, url: `${id}.html`, keywords: [], ...extra
  })

  function sample() {
    const local = new SearchManager()
    local.searchIndex = [
      entry('p1', 'page', 'Zeta página'),
      entry('r1', 'restaurant', 'Zeta Tasca'),
      entry('r2', 'restaurant', 'Outra', { address: 'Rua Zeta, 1' }),
      entry('h1', 'lodging', 'Zeta')
    ]
    return local
  }

  it('groupResults agrupa por categoria, com o grupo do melhor resultado primeiro', () => {
    const groups = groupResults(sample().search('zeta'))
    expect(groups[0].category).toBe('lodging') // título igual ao termo
    expect(groups.map((g) => g.category).sort()).toEqual(['lodging', 'page', 'restaurant'])
    const rest = groups.find((g) => g.category === 'restaurant').results.map((r) => r.id)
    expect(rest).toEqual(['r1', 'r2']) // nome antes de morada
  })

  it('mostra um título por grupo e filtros com o número de resultados', () => {
    const box = document.createElement('div')
    renderSearchResults(sample().search('zeta'), box)
    expect([...box.querySelectorAll('.search-group-title')].map((h) => h.textContent)).toEqual(['Onde ficar', 'Páginas', 'Onde comer'])
    const filters = [...box.querySelectorAll('.search-filter')]
    expect(filters.map((f) => f.textContent)).toEqual(['Todos (4)', 'Onde ficar (1)', 'Páginas (1)', 'Onde comer (2)'])
    expect(filters[0].getAttribute('aria-pressed')).toBe('true')
    expect(box.querySelectorAll('[role="option"]')).toHaveLength(4)
    expect(box.querySelector('[role="listbox"]').id).toBe('search-results-listbox')
  })

  it('o filtro mostra só essa categoria e chama onFilter ao clicar', () => {
    const box = document.createElement('div')
    const status = document.createElement('div')
    const onFilter = vi.fn()
    const applied = renderSearchResults(sample().search('zeta'), box, status, { filter: 'restaurant', onFilter })
    expect(applied).toBe('restaurant')
    expect([...box.querySelectorAll('[role="option"]')].map((o) => o.dataset.url)).toEqual(['r1.html', 'r2.html'])
    expect(status.textContent).toBe('2 resultados encontrados')
    box.querySelector('.search-filter[data-filter="all"]').click()
    expect(onFilter).toHaveBeenCalledWith('all')
  })

  it('um filtro sem resultados no novo termo volta a "Todos"', () => {
    const box = document.createElement('div')
    expect(renderSearchResults(sample().search('zeta'), box, null, { filter: 'pharmacy' })).toBe('all')
  })

  it('com uma só categoria não mostra filtros', () => {
    const box = document.createElement('div')
    renderSearchResults(sample().search('tasca'), box)
    expect(box.querySelector('.search-filters')).toBeNull()
  })

  it('sem resultados mostra a mensagem e pesquisas para experimentar', () => {
    const box = document.createElement('div')
    const onSuggestion = vi.fn()
    renderSearchResults([], box, null, { popular: ['Praias', 'Urgências'], onSuggestion })
    expect(box.querySelector('.search-no-results').textContent).toContain('Nenhum resultado')
    const buttons = [...box.querySelectorAll('.search-suggestion')]
    expect(buttons.map((b) => b.textContent)).toEqual(['Praias', 'Urgências'])
    buttons[0].click()
    expect(onSuggestion).toHaveBeenCalledWith('Praias')
  })

  it('getSuggestions encontra palavras no meio do texto, sem repetir o termo', () => {
    const suggestions = sm.getSuggestions('urgen')
    expect(suggestions.length).toBeGreaterThan(0)
    expect(suggestions.every((s) => /(^|[\s\-:,·])urg[eê]n/i.test(s.normalize('NFD').replace(/\p{M}/gu, '')))).toBe(true)
    expect(sm.getSuggestions('mapa').map((s) => s.toLowerCase())).not.toContain('mapa')
    expect(sm.getSuggestions('hosp', 'en').length).toBeGreaterThan(0)
  })

  it.each(['pt', 'en'])('todas as pesquisas frequentes (%s) têm resultados', (lang) => {
    for (const term of sm.getPopularSearches(lang)) {
      expect(sm.search(term, lang).length, term).toBeGreaterThan(0)
    }
  })
})
