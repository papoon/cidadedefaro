import { describe, it, expect, beforeEach } from 'vitest'
import { FavoritesManager, renderFavoritesList, initDeclarativeFavorites, parseExport, categoryOf } from '../src/utils/favorites.js'
import { checkAvailability } from '../src/utils/favorites-availability.js'

describe('FavoritesManager', () => {
  beforeEach(() => localStorage.clear())

  it('adiciona, deteta e remove favoritos', () => {
    const fm = new FavoritesManager()
    expect(fm.addFavorite('a', 'page', 'Saúde', 'saude.html')).toBe(true)
    expect(fm.isFavorite('a')).toBe(true)
    expect(fm.removeFavorite('a')).toBe(true)
    expect(fm.isFavorite('a')).toBe(false)
    expect(fm.removeFavorite('a')).toBe(false)
  })

  it('não duplica o mesmo id', () => {
    const fm = new FavoritesManager()
    fm.addFavorite('a', 'page', 'A', 'a.html')
    expect(fm.addFavorite('a', 'page', 'A', 'a.html')).toBe(false)
    expect(fm.getAllFavorites()).toHaveLength(1)
  })

  it('persiste em localStorage entre instâncias', () => {
    new FavoritesManager().addFavorite('x', 'location', 'Sé', 'mapa.html')
    const again = new FavoritesManager()
    expect(again.isFavorite('x')).toBe(true)
    expect(again.getFavoritesByType('location')).toHaveLength(1)
    expect(again.getFavoritesByType('page')).toHaveLength(0)
  })

  it('recupera de JSON corrompido em localStorage', () => {
    localStorage.setItem('faroGuide_favorites', '{not json')
    expect(new FavoritesManager().getAllFavorites()).toEqual([])
  })

  it('importa só exportações válidas', () => {
    const fm = new FavoritesManager()
    expect(fm.importFavorites('{"a":1}')).toBe(false)
    expect(fm.importFavorites('lixo')).toBe(false)
    expect(fm.importFavorites(JSON.stringify([{ id: 'z', type: 'page' }]))).toEqual({ added: 1, skipped: 0, lists: 0 })
    expect(fm.isFavorite('z')).toBe(true)
    expect(fm.getFavorite('z').title).toBe('z')
  })

  it('ignora itens inválidos ou repetidos e ligações perigosas ao importar', () => {
    const parsed = parseExport(JSON.stringify([
      { id: 'ok', type: 'restaurant', title: 'A', url: 'restaurantes.html#ok' },
      { id: 'ok', type: 'restaurant', title: 'Repetido' },
      { id: '', type: 'page' },
      { id: 'x', type: 'Tipo Inválido!' },
      'texto',
      { id: 'js', type: 'page', title: 'Mau', url: 'javascript:alert(1)' }
    ]))
    expect(parsed.favorites.map((f) => f.id)).toEqual(['ok', 'js'])
    expect(parsed.skipped).toBe(4)
    expect(parsed.favorites[1].url).toBe('')
  })

  it('ao importar, só aceita ligações para páginas deste site', () => {
    const parsed = parseExport(JSON.stringify([
      { id: 'rel', type: 'page', title: 'Relativa', url: 'praias.html#barcos' },
      { id: 'mesma', type: 'page', title: 'Mesma origem', url: `${window.location.origin}/mapa.html?local=37.01,-7.93` },
      { id: 'fora', type: 'page', title: 'Site falso', url: 'https://faroformoso.example/login' },
      { id: 'proto', type: 'page', title: 'Sem esquema', url: '//faroformoso.example/login' },
      { id: 'data', type: 'page', title: 'Data', url: 'data:text/html,<script>alert(1)</script>' }
    ]))
    const url = Object.fromEntries(parsed.favorites.map((f) => [f.id, f.url]))
    expect(url.rel).toBe('praias.html#barcos')
    expect(url.mesma).toBe(`${window.location.origin}/mapa.html?local=37.01,-7.93`)
    expect(url.fora).toBe('')
    expect(url.proto).toBe('')
    expect(url.data).toBe('')
  })
  it('getAllFavorites devolve uma cópia', () => {
    const fm = new FavoritesManager()
    fm.addFavorite('a', 'page', 'A', 'a.html')
    fm.getAllFavorites().pop()
    expect(fm.getAllFavorites()).toHaveLength(1)
  })
})

describe('listas personalizadas', () => {
  beforeEach(() => localStorage.clear())

  it('cria, muda o nome e apaga listas, sem nomes vazios nem repetidos', () => {
    const fm = new FavoritesManager()
    const list = fm.createList('  Fim de semana ')
    expect(list.name).toBe('Fim de semana')
    expect(fm.createList('fim de SEMANA')).toBeNull()
    expect(fm.createList('   ')).toBeNull()
    const other = fm.createList('Com crianças')
    expect(fm.renameList(other.id, 'Fim de semana')).toBe(false)
    expect(fm.renameList(other.id, 'Família')).toBe(true)
    expect(fm.getList(other.id).name).toBe('Família')
    expect(fm.deleteList(list.id)).toBe(true)
    expect(fm.getLists().map((l) => l.name)).toEqual(['Família'])
  })

  it('põe e tira favoritos das listas e persiste entre instâncias', () => {
    const fm = new FavoritesManager()
    fm.addFavorite('rest-1', 'restaurant', 'Café Aliança', 'restaurantes.html#rest-1')
    const list = fm.createList('Jantares')
    expect(fm.addToList(list.id, 'rest-1')).toBe(true)
    expect(fm.addToList(list.id, 'rest-1')).toBe(false)
    expect(fm.addToList(list.id, 'nao-existe')).toBe(false)
    const again = new FavoritesManager()
    expect(again.getListItems(list.id).map((f) => f.id)).toEqual(['rest-1'])
    expect(again.removeFromList(list.id, 'rest-1')).toBe(true)
    expect(again.isInList(list.id, 'rest-1')).toBe(false)
    expect(again.isFavorite('rest-1')).toBe(true)
  })

  it('remover um favorito tira-o de todas as listas', () => {
    const fm = new FavoritesManager()
    fm.addFavorite('a', 'page', 'A', 'a.html')
    const l1 = fm.createList('Um')
    const l2 = fm.createList('Dois')
    fm.addToList(l1.id, 'a')
    fm.addToList(l2.id, 'a')
    fm.removeFavorite('a')
    expect(fm.getList(l1.id).itemIds).toEqual([])
    expect(fm.getList(l2.id).itemIds).toEqual([])
  })

  it('exporta favoritos e listas e importa juntando ou substituindo', () => {
    const fm = new FavoritesManager()
    fm.addFavorite('a', 'page', 'A', 'a.html')
    fm.addFavorite('b', 'event', 'B', 'oque-fazer-hoje.html#b')
    const list = fm.createList('Planos')
    fm.addToList(list.id, 'b')
    const exported = fm.exportFavorites()
    const data = JSON.parse(exported)
    expect(data.version).toBe(2)
    expect(data.lists[0].itemIds).toEqual(['b'])

    localStorage.clear()
    const other = new FavoritesManager()
    other.addFavorite('a', 'page', 'A', 'a.html')
    other.addFavorite('c', 'hotel', 'C', 'hoteis.html#c')
    expect(other.importFavorites(exported, 'merge')).toEqual({ added: 1, skipped: 1, lists: 1 })
    expect(other.getAllFavorites().map((f) => f.id)).toEqual(['a', 'c', 'b'])
    expect(other.getListItems(list.id).map((f) => f.id)).toEqual(['b'])
    // Juntar outra vez não duplica a lista nem os itens
    other.importFavorites(exported, 'merge')
    expect(other.getLists()).toHaveLength(1)
    expect(other.getAllFavorites()).toHaveLength(3)

    expect(other.importFavorites(exported, 'replace')).toEqual({ added: 2, skipped: 0, lists: 1 })
    expect(other.getAllFavorites().map((f) => f.id)).toEqual(['a', 'b'])
  })
})

describe('categorias', () => {
  it('agrupa cada tipo na sua categoria', () => {
    expect(categoryOf('event')).toBe('event')
    expect(categoryOf('restaurant')).toBe('restaurant')
    expect(categoryOf('hotel')).toBe('hotel')
    expect(categoryOf('service')).toBe('service')
    expect(categoryOf('location')).toBe('location')
    expect(categoryOf('outro')).toBe('location')
  })
})

describe('página de favoritos', () => {
  it('mostra páginas, restaurantes e hotéis guardados', () => {
    localStorage.clear()
    window.favoritesManager.loadFavorites()
    window.favoritesManager.favorites = []
    window.favoritesManager.addFavorite('p', 'page', 'Praias', 'praias.html')
    window.favoritesManager.addFavorite('rest-1', 'restaurant', 'Café Aliança', 'restaurantes.html#rest-1')
    window.favoritesManager.addFavorite('hotel-5', 'hotel', 'Hotel Mónaco', 'hoteis.html#hotel-5')
    const box = document.createElement('div')
    renderFavoritesList(box)
    expect([...box.querySelectorAll('.favorite-title')].map((a) => a.textContent)).toEqual(['Praias', 'Café Aliança', 'Hotel Mónaco'])
  })

  it('agrupa por categoria e assinala itens indisponíveis', () => {
    localStorage.clear()
    const fm = window.favoritesManager
    fm.favorites = []
    fm.lists = []
    fm.addFavorite('event:atividade-cinema', 'event', 'Cinema', 'oque-fazer-hoje.html#atividade-cinema')
    fm.addFavorite('hotel-9', 'hotel', 'Hotel Fechado', 'hoteis.html#hotel-9')
    const box = document.createElement('div')
    renderFavoritesList(box, null, { availability: new Map([['hotel-9', 'unavailable'], ['event:atividade-cinema', 'available']]) })
    expect([...box.querySelectorAll('.favorites-group')].map((g) => g.dataset.category)).toEqual(['event', 'hotel'])
    const hotel = box.querySelector('[data-id="hotel-9"]')
    expect(hotel.classList.contains('is-unavailable')).toBe(true)
    expect(hotel.querySelector('.favorite-unavailable')).toBeTruthy()
    expect(box.querySelector('[data-id="event:atividade-cinema"] .favorite-unavailable')).toBeNull()
  })

  it('numa lista, o botão retira da lista sem apagar o favorito', () => {
    localStorage.clear()
    const fm = window.favoritesManager
    fm.favorites = []
    fm.lists = []
    fm.addFavorite('a', 'page', 'A', 'a.html')
    const list = fm.createList('L')
    fm.addToList(list.id, 'a')
    const box = document.createElement('div')
    renderFavoritesList(box, null, { listId: list.id, items: fm.getListItems(list.id) })
    box.querySelector('.btn-remove-favorite').click()
    expect(fm.isInList(list.id, 'a')).toBe(false)
    expect(fm.isFavorite('a')).toBe(true)
  })

  it('mostra a caixa Listas só quando há listas', () => {
    localStorage.clear()
    const fm = window.favoritesManager
    fm.favorites = []
    fm.lists = []
    fm.addFavorite('a', 'page', 'A', 'a.html')
    const box = document.createElement('div')
    renderFavoritesList(box)
    expect(box.querySelector('.favorite-lists')).toBeNull()
    const list = fm.createList('L')
    renderFavoritesList(box)
    const checkbox = box.querySelector('.favorite-lists input[type="checkbox"]')
    checkbox.checked = true
    checkbox.dispatchEvent(new Event('change'))
    expect(fm.isInList(list.id, 'a')).toBe(true)
  })

  it('expõe em window o que o script de favoritos.html usa', () => {
    for (const name of ['renderFavoritesList', 'showNotification', 'favoritesManager']) {
      expect(window[name], name).toBeTruthy()
    }
  })
})

describe('botões declarativos (data-favorite)', () => {
  it('acrescenta um botão ⭐ que guarda o cartão com a chave de tradução do título', () => {
    localStorage.clear()
    window.favoritesManager.favorites = []
    document.body.innerHTML = `
      <div class="activity-card" id="atividade-cinema" data-favorite="event">
        <h3 class="activity-title" data-i18n="oque_fazer_hoje.cinema">Cinema</h3>
      </div>`
    initDeclarativeFavorites()
    initDeclarativeFavorites() // não duplica
    const buttons = document.querySelectorAll('.card-favorite')
    expect(buttons).toHaveLength(1)
    buttons[0].click()
    const fav = window.favoritesManager.getFavorite('event:atividade-cinema')
    expect(fav).toMatchObject({ type: 'event', title: 'Cinema', metadata: { i18nKey: 'oque_fazer_hoje.cinema' } })
    expect(fav.url).toMatch(/#atividade-cinema$/)
    expect(buttons[0].getAttribute('aria-pressed')).toBe('true')
  })
})

describe('checkAvailability', () => {
  const respond = (body, status = 200, url = '') => ({
    ok: status >= 200 && status < 300,
    status,
    url,
    json: async () => body,
    text: async () => body
  })

  it('confirma itens nos dados e nas páginas, e só marca indisponível quando tem a certeza', async () => {
    const base = 'https://faroformoso.pt/favoritos.html'
    const fetchImpl = async (url) => {
      if (url.endsWith('restaurantes.json')) return respond([{ id: 'rest-1' }])
      if (url.endsWith('hoteis.json')) throw new Error('offline')
      if (url.endsWith('/oque-fazer-hoje.html')) return respond('<div id="atividade-cinema"></div>', 200, url)
      if (url.endsWith('/saude.html')) return respond('<p>offline</p>', 200, 'https://faroformoso.pt/offline.html')
      return respond('', 404, url)
    }
    const favorites = [
      { id: 'rest-1', type: 'restaurant', url: 'restaurantes.html#rest-1' },
      { id: 'rest-99', type: 'restaurant', url: 'restaurantes.html#rest-99' },
      { id: 'hotel-1', type: 'hotel', url: 'hoteis.html#hotel-1' },
      { id: 'event:atividade-cinema', type: 'event', url: 'oque-fazer-hoje.html#atividade-cinema' },
      { id: 'event:atividade-antiga', type: 'event', url: 'oque-fazer-hoje.html#atividade-antiga' },
      { id: 'page-apagada', type: 'page', url: 'apagada.html' },
      { id: 'service:hospital-faro', type: 'service', url: 'saude.html#hospital-faro' },
      { id: 'mapa:node/1', type: 'location', url: 'mapa.html?local=1,1' },
      { id: 'roteiro:x', type: 'roteiro', url: 'planeador.html?x' }
    ]
    const result = await checkAvailability(favorites, { fetchImpl, baseUrl: base })
    expect(Object.fromEntries(result)).toEqual({
      'rest-1': 'available',
      'rest-99': 'unavailable',
      'hotel-1': 'unknown',
      'event:atividade-cinema': 'available',
      'event:atividade-antiga': 'unavailable',
      'page-apagada': 'unavailable',
      'service:hospital-faro': 'unknown',
      'mapa:node/1': 'unknown',
      'roteiro:x': 'unknown'
    })
  })
})
