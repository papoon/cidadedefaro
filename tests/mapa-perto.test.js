import { describe, it, expect, vi, afterEach } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

// Margem para a primeira execução, ainda sem módulos transformados em cache
const ESPERA = { timeout: 5000 }

const page = readFileSync(resolve(process.cwd(), 'mapa.html'), 'utf8')
const mainHtml = page.match(/<main[\s\S]*<\/main>/)[0]
const pt = JSON.parse(readFileSync(resolve(process.cwd(), 'assets/lang/pt.json'), 'utf8'))
const en = JSON.parse(readFileSync(resolve(process.cwd(), 'assets/lang/en.json'), 'utf8'))

// Leaflet mínimo com o que "perto de mim" usa
function fakeLeaflet() {
  const onMap = new Set()
  const layer = () => {
    const l = {
      children: [],
      options: {},
      handlers: {},
      on(ev, fn) { (l.handlers[ev] ||= []).push(fn); return l },
      fire(ev) { (l.handlers[ev] || []).forEach((fn) => fn()); return l },
      addTo(target) { (target === map ? onMap.add(l) : target.children.push(l)); return l },
      bindPopup(content) { l.popup = content; return l },
      openPopup() { l.opened = true; return l },
      setLatLng(ll) { l.latlng = ll; return l },
      setLatLngs(ll) { l.latlngs = ll; return l },
      setRadius(r) { l.radius = r; return l },
      clearLayers() { l.children = [] },
      eachLayer(fn) { l.children.forEach(fn) },
      hasLayer: (c) => l.children.includes(c),
      addLayer(c) { l.children.push(c); return l },
      removeLayer(c) { l.children = l.children.filter((x) => x !== c); return l }
    }
    return l
  }
  const map = {
    view: null,
    setView(ll, z) { map.view = { ll, z }; return map },
    getZoom: () => 16,
    getCenter: () => ({ lat: 37.03, lng: -7.95 }),
    closePopup() {},
    hasLayer: (l) => onMap.has(l),
    addLayer: (l) => onMap.add(l),
    removeLayer: (l) => onMap.delete(l)
  }
  const mk = (ll, opts = {}) => { const l = layer(); l.latlng = ll; Object.assign(l.options, opts); return l }
  const fake = {
    map,
    onMap,
    tiles: null,
    mapThrows: false,
    L: {
      map: () => { if (fake.mapThrows) throw new Error('sem mapa'); return map },
      tileLayer: () => (fake.tiles = layer()),
      marker: mk,
      circle: mk,
      polyline: (ll) => { const l = layer(); l.latlngs = ll; return l },
      layerGroup: () => layer(),
      divIcon: (o) => o
    }
  }
  return fake
}

// Utilizador junto à Sé de Faro
const AQUI = { latitude: 37.0136, longitude: -7.9351, accuracy: 12, heading: null, speed: 0 }
const overpassResponse = {
  elements: [
    { type: 'node', id: 1, lat: 37.0200, lon: -7.9351, tags: { amenity: 'atm', name: 'MB <img src=x onerror=alert(1)>' } },
    { type: 'node', id: 2, lat: 37.0140, lon: -7.9351, tags: { amenity: 'drinking_water' } },
    { type: 'way', id: 3, center: { lat: 37.0150, lon: -7.9300 }, tags: { leisure: 'garden', name: 'Jardim Manuel Bivar' } },
    {
      type: 'node', id: 4, lat: 37.0160, lon: -7.9351,
      tags: {
        amenity: 'pharmacy', name: 'Farmácia Teste',
        'addr:street': 'Rua de Santo António', 'addr:housenumber': '12', 'addr:postcode': '8000-283', 'addr:city': 'Faro',
        phone: '+351 289 000 001', website: 'www.farmaciateste.pt', email: 'geral@farmaciateste.pt',
        wheelchair: 'limited', opening_hours: 'Mo-Fr 09:00-19:00; Sa 09:00-13:00; Su off'
      }
    },
    { type: 'node', id: 5, lat: 37.0170, lon: -7.9351, tags: { amenity: 'bench' } }, // não é categoria: ignorado
    { type: 'node', id: 6, tags: { amenity: 'atm' } } // sem coordenadas: ignorado
  ]
}

// Ao abrir, o mapa pesquisa sozinho à volta do centro de Faro (ou do local do URL)
const INICIO = /centro de Faro|desta zona|Não foi possível/

async function load({ search = '', mapThrows = false, favoritos = false, esperarInicio = true, fetchImpl = null } = {}) {
  vi.resetModules()
  document.body.innerHTML = mainHtml
  window.history.replaceState(null, '', `/mapa.html${search}`)
  const fake = fakeLeaflet()
  fake.mapThrows = mapThrows
  vi.doMock('../src/vendor/leaflet.js', () => ({ default: fake.L }))
  const fetchMock = vi.fn(fetchImpl || (async () => ({ ok: true, json: async () => overpassResponse })))
  vi.stubGlobal('fetch', fetchMock)
  const geo = { success: null, error: null, watchPosition: vi.fn(), clearWatch: vi.fn() }
  geo.watchPosition.mockImplementation((ok, err) => { geo.success = ok; geo.error = err; return 7 })
  Object.defineProperty(navigator, 'geolocation', { value: geo, configurable: true })
  if (favoritos) {
    localStorage.clear()
    await import('../src/utils/favorites.js')
  } else {
    delete window.createFavoriteButton
  }
  const mod = await import('../src/data/mapa.js')
  if (esperarInicio && !mapThrows) {
    await vi.waitFor(() => expect(document.getElementById('perto-status').textContent).toMatch(INICIO), ESPERA)
  }
  return { mod, fake, fetchMock, geo }
}

afterEach(() => vi.unstubAllGlobals())

describe('geometria', () => {
  it('distanciaMetros e rumo entre pontos de Faro', async () => {
    const { mod } = await load()
    const a = { lat: 37.0136, lng: -7.9351 }
    // 0,01° de latitude ≈ 1112 m para norte
    expect(mod.distanciaMetros(a, { lat: 37.0236, lng: -7.9351 })).toBeCloseTo(1112, -1)
    expect(mod.rumo(a, { lat: 37.0236, lng: -7.9351 })).toBeCloseTo(0, 5)
    expect(mod.rumo(a, { lat: 37.0136, lng: -7.9251 })).toBeCloseTo(90, 1)
    expect(mod.rumo(a, { lat: 37.0036, lng: -7.9351 })).toBeCloseTo(180, 5)
    expect(mod.rumo(a, { lat: 37.0136, lng: -7.9451 })).toBeCloseTo(270, 1)
    expect(mod.distanciaMetros(a, a)).toBe(0)
  })

  it('pontoCardeal em 8 setores, com limites e ângulos negativos', async () => {
    const { mod } = await load()
    expect(mod.pontoCardeal(0)).toBe('N')
    expect(mod.pontoCardeal(22)).toBe('N')
    expect(mod.pontoCardeal(23)).toBe('NE')
    expect(mod.pontoCardeal(135)).toBe('SE')
    expect(mod.pontoCardeal(225)).toBe('SW')
    expect(mod.pontoCardeal(350)).toBe('N')
    expect(mod.pontoCardeal(-90)).toBe('W')
  })

  it('formatarDistancia arredonda e usa a vírgula decimal certa', async () => {
    const { mod } = await load()
    expect(mod.formatarDistancia(2)).toBe('5 m')
    expect(mod.formatarDistancia(37)).toBe('35 m')
    expect(mod.formatarDistancia(184)).toBe('180 m')
    expect(mod.formatarDistancia(1234, 'pt')).toBe('1,2 km')
    expect(mod.formatarDistancia(1234, 'en')).toBe('1.2 km')
    expect(mod.formatarDistancia(NaN)).toBe('')
  })

  it('anguloSeta desconta a bússola e a rotação do ecrã', async () => {
    const { mod } = await load()
    expect(mod.anguloSeta(90, null)).toBe(90)          // sem bússola: relativo ao norte
    expect(mod.anguloSeta(90, 90)).toBe(0)             // virado para o destino
    expect(mod.anguloSeta(10, 350)).toBe(20)           // atravessa o norte
    expect(mod.anguloSeta(0, 0, 90)).toBe(270)         // ecrã na horizontal
    expect(mod.rodarSuave(350, 10)).toBe(370)          // roda +20°, não −340°
    expect(mod.rodarSuave(10, 350)).toBe(-10)
  })

  it('headingDeEvento lê iOS e Android e ignora orientação relativa', async () => {
    const { mod } = await load()
    expect(mod.headingDeEvento({ webkitCompassHeading: 45 })).toBe(45)
    expect(mod.headingDeEvento({ absolute: true, alpha: 90 })).toBe(270)
    expect(mod.headingDeEvento({ absolute: false, alpha: 90 })).toBeNull()
  })

  it('linkNavegacao conforme o dispositivo', async () => {
    const { mod } = await load()
    expect(mod.linkNavegacao(37, -7.9, 'iPhone')).toBe('https://maps.apple.com/?daddr=37,-7.9&dirflg=w')
    expect(mod.linkNavegacao(37, -7.9, 'Linux; Android 14')).toBe('geo:37,-7.9?q=37,-7.9')
    expect(mod.linkNavegacao('37', '-7.9', 'Windows')).toContain('google.com/maps/dir/?api=1&destination=37,-7.9')
  })
})

describe('categorias', () => {
  it('classificarElemento reconhece cada categoria', async () => {
    const { mod } = await load()
    const casos = {
      farmacias: { amenity: 'pharmacy' },
      hospitais: { amenity: 'hospital' },
      multibancos: { amenity: 'atm' },
      bancos: { amenity: 'bank' },
      supermercados: { shop: 'supermarket' },
      mercearias: { shop: 'greengrocer' },
      jardins: { leisure: 'park' },
      parques_infantis: { leisure: 'playground' },
      agua: { amenity: 'fountain' },
      wc: { amenity: 'toilets' },
      correios: { amenity: 'post_office' },
      paragens: { highway: 'bus_stop' }
    }
    expect(Object.keys(casos).sort()).toEqual(Object.keys(mod.SERVICOS_PERTO).sort())
    for (const [id, tags] of Object.entries(casos)) expect(mod.classificarElemento(tags)).toBe(id)
    expect(mod.classificarElemento({ shop: 'convenience_store' })).toBeNull() // regex ancorada
    expect(mod.classificarElemento({ amenity: 'bench' })).toBeNull()
    expect(mod.classificarElemento(undefined)).toBeNull()
    expect(mod.classificarElemento({ leisure: 'garden', access: 'private' })).toBeNull()
    expect(mod.classificarElemento({ leisure: 'garden', access: 'yes' })).toBe('jardins')
    expect(mod.classificarElemento({ leisure: 'garden' })).toBeNull() // quintal sem nome
    expect(mod.classificarElemento({ leisure: 'garden', name: 'Jardim Manuel Bivar' })).toBe('jardins')
  })

  it('aproximarCoordenada e construirQueryPerto arredondam a 3 casas (~100 m)', async () => {
    const { mod } = await load()
    expect(mod.aproximarCoordenada(37.013649)).toBe(37.014)
    expect(mod.aproximarCoordenada('-7.935149')).toBe(-7.935)
    expect(mod.aproximarCoordenada(37)).toBe(37)
    const q = mod.construirQueryPerto(37.013649, -7.935149, 1500)
    expect(q).toContain('(around:1500,37.014,-7.935);')
    expect(q).not.toMatch(/37\.0136|7\.9351/)
  })

  it('construirQueryPerto junta todos os seletores com o raio', async () => {
    const { mod } = await load()
    const q = mod.construirQueryPerto(37.01, -7.93, 800, undefined, 10)
    expect(q).toContain('[out:json][timeout:10]')
    for (const cfg of Object.values(mod.SERVICOS_PERTO)) {
      for (const f of cfg.filtros) expect(q).toContain(`nwr${f}(around:800,37.01,-7.93);`)
    }
    expect(q).toContain('out center tags;')
    expect(() => mod.construirQueryPerto(0, 0, 1, ['xpto'])).toThrow()
  })

  it('cada categoria tem checkbox em mapa.html e traduções PT/EN distintas', async () => {
    const { mod } = await load()
    for (const id of Object.keys(mod.SERVICOS_PERTO)) {
      const box = document.getElementById(`filtro-${id}`)
      expect(box, id).not.toBeNull()
      expect(box.checked).toBe(mod.SERVICOS_PERTO[id].padrao)
      expect(pt.map[`cat_${id}`]).toBeTruthy()
      expect(en.map[`cat_${id}`]).toBeTruthy()
    }
    for (const p of ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']) {
      expect(pt.map[`dir_${p}`]).not.toBe(en.map[`dir_${p}`])
    }
  })
})

describe('pedirOverpass', () => {
  it('repete quando o servidor está cheio e desiste nos outros erros', async () => {
    const { mod, fetchMock } = await load()
    fetchMock.mockClear() // ignora a pesquisa feita ao abrir
    fetchMock
      .mockResolvedValueOnce({ ok: false, status: 502 })
      .mockResolvedValueOnce({ ok: false, status: 429 })
      .mockResolvedValueOnce({ ok: true, json: async () => ({ elements: [] }) })
    await expect(mod.pedirOverpass('q', [0, 0])).resolves.toEqual({ elements: [] })
    expect(fetchMock).toHaveBeenCalledTimes(3)

    fetchMock.mockReset()
    fetchMock.mockResolvedValue({ ok: false, status: 504 })
    await expect(mod.pedirOverpass('q', [0, 0])).rejects.toThrow('504')
    expect(fetchMock).toHaveBeenCalledTimes(3)

    fetchMock.mockReset()
    fetchMock.mockResolvedValue({ ok: false, status: 400 })
    await expect(mod.pedirOverpass('q', [0, 0])).rejects.toThrow('400')
    expect(fetchMock).toHaveBeenCalledOnce()
  })
})

describe('perto de mim', () => {
  async function comPosicao() {
    const ctx = await load()
    document.getElementById('btn-localizacao').click()
    expect(ctx.geo.watchPosition).toHaveBeenCalledOnce()
    ctx.geo.success({ coords: AQUI })
    await vi.waitFor(() => expect(document.getElementById('perto-status').textContent).toMatch(/4 locais encontrados/), ESPERA)
    return ctx
  }

  it('pesquisa à volta da pessoa, mostra a lista por distância só com as categorias escolhidas', async () => {
    const { fetchMock, fake } = await comPosicao()
    expect(fetchMock).toHaveBeenCalledTimes(2) // centro de Faro ao abrir + à volta da pessoa
    const corpo = decodeURIComponent(fetchMock.mock.calls[1][1].body)
    expect(corpo).toContain('around:1500,37.014,-7.935') // aproximada a ~100 m
    expect(corpo).not.toContain('37.0136') // a posição exata não sai do navegador
    expect(document.getElementById('perto-lista-titulo').textContent).toBe('Mais perto de si')
    expect(fake.map.view.z).toBe(16)
    expect(document.getElementById('filtros-servicos').hidden).toBe(false)

    const nomes = () => [...document.querySelectorAll('#lista-perto strong')].map((s) => s.textContent)
    // água e jardim estão desmarcados por omissão
    expect(nomes()).toEqual(['Farmácia Teste', 'MB <img src=x onerror=alert(1)>'])
    expect(document.querySelector('#lista-perto img')).toBeNull() // nome do OSM tratado como texto

    const agua = document.getElementById('filtro-agua')
    agua.checked = true
    agua.dispatchEvent(new Event('change'))
    expect(nomes()[0]).toBe('Água / chafariz') // sem nome: nome da categoria, e é o mais perto
    expect(document.querySelector('#lista-perto .lista-perto-meta').textContent).toBe('45 m a norte')
    expect(document.getElementById('servicos-count-status').textContent).toBe('3 locais visíveis no mapa')
  })

  it('só volta a pesquisar quando a pessoa se afasta', async () => {
    const { fetchMock, geo } = await comPosicao()
    geo.success({ coords: { ...AQUI, latitude: AQUI.latitude + 0.001 } }) // ~110 m
    expect(fetchMock).toHaveBeenCalledTimes(2)
    geo.success({ coords: { ...AQUI, latitude: AQUI.latitude + 0.01 } }) // ~1,1 km
    await vi.waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(3), ESPERA)
  })

  it('escolher um local abre o painel com distância, seta e link', async () => {
    const { fake } = await comPosicao()
    document.querySelector('#lista-perto .lista-perto-item').click()
    const painel = document.getElementById('destino-painel')
    expect(painel.hidden).toBe(false)
    expect(document.getElementById('destino-nome').textContent).toBe('Farmácia Teste')
    expect(document.getElementById('destino-distancia').textContent).toMatch(/^2\d0 m a norte$/)
    expect(document.getElementById('destino-seta').style.getPropertyValue('--angle')).toBe('0deg')
    expect(document.getElementById('destino-bussola-estado').textContent).toMatch(/Sem bússola/)
    expect(document.getElementById('destino-status').textContent).toMatch(/^Destino: Farmácia Teste/)
    expect(document.getElementById('destino-link').getAttribute('href')).toContain('destination=37.016,-7.9351')
    const linha = [...fake.onMap].find((l) => l.latlngs)
    expect(linha).toBeTruthy()

    // aproxima-se: anuncia a chegada
    const { geo } = { geo: navigator.geolocation }
    geo.success({ coords: { ...AQUI, latitude: 37.01599 } })
    expect(document.getElementById('destino-distancia').textContent).toBe('Chegou!')
    expect(document.getElementById('destino-status').textContent).toBe('Chegou a Farmácia Teste.')

    document.getElementById('btn-destino-fechar').click()
    expect(painel.hidden).toBe(true)
    expect(fake.onMap.has(linha)).toBe(false)
  })

  it('a bússola roda a seta conforme a direção do telemóvel', async () => {
    await comPosicao()
    const ouvintes = {}
    vi.stubGlobal('DeviceOrientationEvent', class {})
    const add = vi.spyOn(window, 'addEventListener').mockImplementation((tipo, fn) => { ouvintes[tipo] = fn })
    document.querySelector('#lista-perto .lista-perto-item').click()
    const btn = document.getElementById('btn-bussola')
    expect(btn.hidden).toBe(false)
    btn.click()
    await vi.waitFor(() => expect(btn.hidden).toBe(true), ESPERA)
    const ouvir = ouvintes.deviceorientationabsolute || ouvintes.deviceorientation
    ouvir({ webkitCompassHeading: 90 }) // virado para este; destino a norte
    expect(document.getElementById('destino-seta').style.getPropertyValue('--angle')).toBe('-90deg')
    expect(document.getElementById('destino-bussola-estado').textContent).toMatch(/Bússola ativa/)
    add.mockRestore()
  })

  it('permissão negada: mensagem no ecrã (não alert) e para de seguir', async () => {
    const { geo } = await load()
    const alertSpy = vi.fn()
    vi.stubGlobal('alert', alertSpy)
    document.getElementById('btn-localizacao').click()
    geo.error({ code: 1 })
    expect(document.getElementById('perto-status').textContent).toMatch(/Permissão de localização negada/)
    expect(geo.clearWatch).toHaveBeenCalledWith(7)
    expect(document.getElementById('btn-localizacao').disabled).toBe(false)
    expect(alertSpy).not.toHaveBeenCalled()
  })

  it('erro do Overpass: mensagem e mantém a posição', async () => {
    const { mod, geo, fetchMock } = await load()
    mod.ESPERAS_REPETIR_MS.splice(0)
    fetchMock.mockImplementation(async () => ({ ok: false, status: 504 }))
    document.getElementById('btn-localizacao').click()
    geo.success({ coords: AQUI })
    await vi.waitFor(() => expect(document.getElementById('perto-status').textContent).toMatch(/Não foi possível carregar/), ESPERA)
    expect(geo.clearWatch).not.toHaveBeenCalled()
  })

  it('parar desliga o GPS', async () => {
    const { geo } = await comPosicao()
    const parar = document.getElementById('btn-parar')
    expect(parar.hidden).toBe(false)
    parar.click()
    expect(geo.clearWatch).toHaveBeenCalledWith(7)
    expect(parar.hidden).toBe(true)
    expect(document.getElementById('btn-localizacao').textContent).toBe('Retomar localização')
  })
})

// ---------- US04: mapa sem localização, pesquisa, ficha, favoritos, falhas ----------
const source = readFileSync(resolve(process.cwd(), 'src/data/mapa.js'), 'utf8')

function grupoServicos(fake) {
  return [...fake.onMap].find((l) => l.children?.some((c) => c.options.serviceTipo))
}
function marcadorDe(fake, tipo) {
  return grupoServicos(fake).children.find((c) => c.options.serviceTipo === tipo)
}
const nomesLista = () => [...document.querySelectorAll('#lista-perto strong')].map((s) => s.textContent)
function pesquisar(texto) {
  const input = document.getElementById('pesquisa-locais')
  input.value = texto
  input.dispatchEvent(new Event('input'))
}

describe('ficha: funções puras', () => {
  it('formatarMorada junta rua, número, código postal e localidade', async () => {
    const { mod } = await load()
    expect(mod.formatarMorada({ 'addr:street': 'Rua X', 'addr:housenumber': '3', 'addr:postcode': '8000-100', 'addr:city': 'Faro' }))
      .toBe('Rua X, 3, 8000-100 Faro')
    expect(mod.formatarMorada({ 'addr:housenumber': '3' })).toBe('') // número sem rua não serve
    expect(mod.formatarMorada({ 'addr:place': 'Ilha da Culatra' })).toBe('Ilha da Culatra')
    expect(mod.formatarMorada({})).toBe('')
  })

  it('contactosDe aceita só links seguros', async () => {
    const { mod } = await load()
    const c = mod.contactosDe({ phone: '+351 289 000 001; 289 000 002; abc', website: 'https://exemplo.pt/x', email: 'a@b.pt' })
    expect(c.telefones.map((t) => t.href)).toEqual(['tel:+351289000001', 'tel:289000002'])
    expect(c.site).toEqual({ href: 'https://exemplo.pt/x', texto: 'exemplo.pt' })
    expect(c.email).toEqual({ href: 'mailto:a@b.pt', texto: 'a@b.pt' })
    expect(mod.contactosDe({ website: 'javascript:alert(1)' }).site).toBeNull()
    expect(mod.contactosDe({ 'contact:website': 'www.x.pt' }).site.href).toBe('https://www.x.pt/')
    expect(mod.contactosDe({ email: 'não é email' }).email).toBeNull()
    // um email do OSM não pode acrescentar destinatários nem texto ao mailto:
    expect(mod.contactosDe({ email: 'farmacia@exemplo.pt?bcc=atacante%40mal.com&body=Ligue%20para' }).email).toBeNull()
    expect(mod.contactosDe({ email: 'a@b.pt&cc=c' }).email).toBeNull()
    expect(mod.contactosDe({ 'contact:email': 'a%40x@b.pt' }).email).toBeNull()
  })

  it('acessibilidadeDe lê a tag wheelchair', async () => {
    const { mod } = await load()
    expect(mod.acessibilidadeDe({ wheelchair: 'designated' })).toBe('yes')
    expect(mod.acessibilidadeDe({ wheelchair: 'limited' })).toBe('limited')
    expect(mod.acessibilidadeDe({ wheelchair: 'no' })).toBe('no')
    expect(mod.acessibilidadeDe({})).toBeNull()
  })

  it('formatarHorario traduz os dias do formato OSM', async () => {
    const { mod } = await load()
    expect(mod.formatarHorario('Mo-Fr 09:00-19:00; Sa 09:00-13:00; Su,PH off'))
      .toEqual(['Seg–Sex 09:00–19:00', 'Sáb 09:00–13:00', 'Dom,feriados fechado'])
    expect(mod.formatarHorario('24/7')).toEqual(['Aberto todos os dias, 24 horas'])
    expect(mod.formatarHorario('Mo 10:00-12:00', { ...mod.HORARIO_PT, Mo: 'Mon' })).toEqual(['Mon 10:00–12:00'])
    expect(mod.formatarHorario('')).toEqual([])
  })

  it('pesquisa ignora acentos e maiúsculas e exige todas as palavras', async () => {
    const { mod } = await load()
    expect(mod.correspondeTermos('Farmácia Teste', mod.termosPesquisa('  FARMACIA tes '))).toBe(true)
    expect(mod.correspondeTermos('Farmácia Teste', mod.termosPesquisa('farmacia sé'))).toBe(false)
  })

  it('urlLocal e localDoUrl fazem ida e volta e rejeitam valores inválidos', async () => {
    const { mod } = await load()
    const url = mod.urlLocal({ lat: 37.016, lng: -7.9351, nome: 'Farmácia & Cª', id: 'node/4', tipo: 'farmacias' })
    expect(url.startsWith('mapa.html?local=37.016000%2C-7.935100')).toBe(true)
    expect(mod.localDoUrl(url.slice(url.indexOf('?'))))
      .toEqual({ lat: 37.016, lng: -7.9351, nome: 'Farmácia & Cª', id: 'node/4', tipo: 'farmacias' })
    expect(mod.localDoUrl('?local=95,1')).toBeNull()
    expect(mod.localDoUrl('?local=abc')).toBeNull()
    expect(mod.localDoUrl('')).toBeNull()
    expect(mod.localDoUrl('?local=37,-7&id=x&cat=__proto__')).toMatchObject({ id: null, tipo: null })
  })

  it('todas as chaves map.* usadas em mapa.js existem em PT e EN', () => {
    const chaves = [...new Set([...source.matchAll(/t\('map\.([A-Za-z0-9_]+)'/g)].map((m) => m[1]))]
    expect(chaves.length).toBeGreaterThan(40)
    const ohs = Object.keys(pt.map).filter((k) => k.startsWith('oh_'))
    expect(ohs.length).toBe(13)
    for (const k of [...chaves, ...ohs]) {
      expect(pt.map[k], `pt map.${k}`).toBeTruthy()
      expect(en.map[k], `en map.${k}`).toBeTruthy()
    }
  })
})

describe('sem localização', () => {
  it('ao abrir mostra serviços à volta do centro de Faro sem pedir a localização', async () => {
    const { fetchMock, geo } = await load()
    expect(geo.watchPosition).not.toHaveBeenCalled()
    expect(fetchMock).toHaveBeenCalledOnce()
    expect(decodeURIComponent(fetchMock.mock.calls[0][1].body)).toContain('around:1500,37.019,-7.932')
    expect(document.getElementById('filtros-servicos').hidden).toBe(false)
    expect(document.getElementById('perto-lista-secao').hidden).toBe(false)
    expect(document.getElementById('perto-lista-titulo').textContent).toBe('Perto do centro de Faro')
    expect(nomesLista().sort()).toEqual(['Farmácia Teste', 'MB <img src=x onerror=alert(1)>'])
    expect(document.getElementById('btn-atualizar').hidden).toBe(false)
  })

  it('«Procurar nesta zona» pesquisa à volta do centro do mapa', async () => {
    const { fetchMock } = await load()
    const btn = document.getElementById('btn-atualizar')
    expect(btn.textContent).toBe('Procurar nesta zona')
    btn.click()
    await vi.waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2), ESPERA)
    expect(decodeURIComponent(fetchMock.mock.calls[1][1].body)).toContain('around:1500,37.03,-7.95')
    await vi.waitFor(() => expect(document.getElementById('perto-lista-titulo').textContent).toBe('Perto da zona pesquisada'), ESPERA)
  })

  it('falha do Overpass ao abrir: mensagem para tentar noutra zona', async () => {
    await load({ fetchImpl: async () => ({ ok: false, status: 400 }) })
    expect(document.getElementById('perto-status').textContent).toMatch(/Não foi possível carregar os locais desta zona/)
  })
})

describe('pesquisa de locais', () => {
  it('filtra lista e marcadores, incluindo categorias desmarcadas', async () => {
    const { fake } = await load()
    pesquisar('farmacia')
    expect(nomesLista()).toEqual(['Farmácia Teste'])
    expect(document.getElementById('perto-lista-titulo').textContent).toBe('Resultados para «farmacia»')
    expect(grupoServicos(fake).children.map((c) => c.options.serviceTipo)).toEqual(['farmacias'])

    pesquisar('santo antónio') // pela rua
    expect(nomesLista()).toEqual(['Farmácia Teste'])

    pesquisar('Bivar') // jardins estão desmarcados, mas a pesquisa procura em tudo
    expect(nomesLista()).toEqual(['Jardim Manuel Bivar'])
    expect(document.getElementById('servicos-count-status').textContent).toBe('1 local visível no mapa')

    pesquisar('zzz')
    expect(nomesLista()).toEqual([])
    const vazio = document.getElementById('lista-perto-vazia')
    expect(vazio.hidden).toBe(false)
    expect(vazio.textContent).toMatch(/«zzz»/)

    pesquisar('')
    expect(nomesLista().sort()).toEqual(['Farmácia Teste', 'MB <img src=x onerror=alert(1)>'])
    expect(document.getElementById('perto-lista-titulo').textContent).toBe('Perto do centro de Faro')
  })
})

describe('ficha do local', () => {
  it('mostra categoria, morada, contactos, acessibilidade, horário com aviso e navegação', async () => {
    const { fake } = await load()
    const ficha = marcadorDe(fake, 'farmacias').popup()
    expect(ficha.querySelector('.map-ficha-cat').textContent).toBe('Farmácia')
    expect(ficha.querySelector('strong').textContent).toBe('Farmácia Teste')
    expect(ficha.querySelector('.map-ficha-dist').textContent).toMatch(/^A \d+ m do centro de Faro$/)
    expect(ficha.querySelector('.map-ficha-morada').textContent).toBe('Rua de Santo António, 12, 8000-283 Faro')
    expect(ficha.querySelector('a[href^="tel:"]').getAttribute('href')).toBe('tel:+351289000001')
    const site = ficha.querySelector('a[href^="https://www.farmaciateste"]')
    expect(site.textContent).toBe('farmaciateste.pt')
    expect(site.rel).toBe('noopener noreferrer')
    expect(ficha.querySelector('a[href^="mailto:"]').textContent).toBe('geral@farmaciateste.pt')
    expect(ficha.querySelector('.map-ficha-acess').textContent).toBe('Acesso parcial em cadeira de rodas')
    expect([...ficha.querySelectorAll('.map-ficha-horario li')].map((l) => l.textContent))
      .toEqual(['Seg–Sex 09:00–19:00', 'Sáb 09:00–13:00', 'Dom fechado'])
    expect(ficha.querySelector('.map-ficha-nota').textContent).toMatch(/OpenStreetMap, não verificado/)
    expect(ficha.querySelector('.map-ficha-link').getAttribute('href')).toContain('destination=37.016,-7.9351')
  })

  it('sem nome nem dados extra: categoria como título, sem blocos vazios', async () => {
    const { fake } = await load()
    const agua = document.getElementById('filtro-agua')
    agua.checked = true
    agua.dispatchEvent(new Event('change'))
    const ficha = marcadorDe(fake, 'agua').popup()
    expect(ficha.querySelector('strong').textContent).toBe('Água / chafariz')
    expect(ficha.querySelector('.map-ficha-morada, .map-ficha-contactos, .map-ficha-acess, .map-ficha-horario')).toBeNull()
  })

  it('com localização, a distância é a partir da pessoa', async () => {
    const { fake, geo } = await load()
    document.getElementById('btn-localizacao').click()
    geo.success({ coords: AQUI })
    await vi.waitFor(() => expect(document.getElementById('perto-status').textContent).toMatch(/locais encontrados num raio/), ESPERA)
    expect(marcadorDe(fake, 'farmacias').popup().querySelector('.map-ficha-dist').textContent).toMatch(/^A 2\d0 m de si$/)
  })

  it('o botão de favorito guarda o local com uma ligação de volta ao mapa', async () => {
    const { fake } = await load({ favoritos: true })
    const fav = marcadorDe(fake, 'farmacias').popup().querySelector('.btn-favorite')
    expect(fav.getAttribute('aria-pressed')).toBe('false')
    fav.click()
    expect(fav.getAttribute('aria-pressed')).toBe('true')
    const guardado = window.favoritesManager.getAllFavorites().find((f) => f.id === 'mapa:node/4')
    expect(guardado).toMatchObject({ type: 'location', title: 'Farmácia Teste' })
    expect(guardado.url).toBe('mapa.html?local=37.016000%2C-7.935100&nome=Farm%C3%A1cia+Teste&id=node%2F4&cat=farmacias')
    // a ficha volta a abrir já marcada
    expect(marcadorDe(fake, 'farmacias').popup().querySelector('.btn-favorite').getAttribute('aria-pressed')).toBe('true')
  })
})

describe('ligação a um local (favoritos)', () => {
  it('centra no local, pesquisa à volta e troca o marcador provisório pelo verdadeiro', async () => {
    const { fake, fetchMock } = await load({ search: '?local=37.016000,-7.935100&nome=Farm%C3%A1cia+Teste&id=node%2F4&cat=farmacias' })
    expect(fake.map.view).toEqual({ ll: [37.016, -7.9351], z: 17 })
    expect(decodeURIComponent(fetchMock.mock.calls[0][1].body)).toContain('around:1500,37.016,-7.935')
    const provisorios = [...fake.onMap].filter((l) => String(l.options.icon?.html).includes('i-star'))
    expect(provisorios).toEqual([])
    const real = marcadorDe(fake, 'farmacias')
    expect(real.opened).toBe(true)
    expect(real.popup().querySelector('.map-ficha-dist')).toBeNull() // é o próprio ponto de referência
    // nome do OpenStreetMap (não o do URL), entre aspas
    expect(document.getElementById('perto-lista-titulo').textContent).toBe('Perto de «Farmácia Teste»')
  })

  it('local que já não existe nos dados: fica o marcador provisório com o nome', async () => {
    const { fake } = await load({ search: '?local=37.01,-7.93&nome=Antigo&id=node%2F999' })
    const provisorio = [...fake.onMap].find((l) => String(l.options.icon?.html).includes('i-star'))
    expect(provisorio).toBeTruthy()
    expect(provisorio.popup().querySelector('strong').textContent).toBe('Antigo')
  })

  it('nome e categoria escritos no URL ficam marcados como não verificados', async () => {
    // Qualquer pessoa pode criar esta ligação: o nome não pode parecer um dado do mapa
    const nome = encodeURIComponent('Farmácia de Serviço – ligue 900 000 000')
    const { fake } = await load({ search: `?local=37.01,-7.93&nome=${nome}&cat=farmacias` })
    const ficha = [...fake.onMap].find((l) => String(l.options.icon?.html).includes('i-star')).popup()
    // a única linha de categoria é o aviso (não «Farmácia», que viria do URL como se fosse do mapa)
    expect([...ficha.querySelectorAll('.map-ficha-cat')].map((e) => e.textContent)).toEqual(['Local indicado na ligação (nome não verificado)'])
    expect(ficha.querySelector('.map-ficha-nome').textContent).toBe('Farmácia de Serviço – ligue 900 000 000')
    expect(document.getElementById('perto-lista-titulo').textContent).toBe('Perto de «Farmácia de Serviço – ligue 900 000 000»')
  })

  it('sem nome no URL, a categoria não serve de título: «Local guardado»', async () => {
    const { fake } = await load({ search: '?local=37.01,-7.93&cat=farmacias' })
    const ficha = [...fake.onMap].find((l) => String(l.options.icon?.html).includes('i-star')).popup()
    expect(ficha.querySelector('.map-ficha-nome').textContent).toBe('Local guardado')
    expect(ficha.querySelector('.map-ficha-cat').textContent).toBe('Local indicado na ligação (nome não verificado)')
  })
})

describe('falhas do mapa', () => {
  it('Leaflet não arranca: mensagem visível e controlos escondidos', async () => {
    const { fetchMock } = await load({ mapThrows: true })
    const erro = document.getElementById('mapa-erro')
    expect(erro.hidden).toBe(false)
    expect(erro.textContent).toMatch(/Não foi possível mostrar o mapa/)
    expect(document.getElementById('servicos-controls').hidden).toBe(true)
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('tiles que falham: aviso; quando voltam a carregar, some', async () => {
    const { fake } = await load()
    const erro = document.getElementById('mapa-erro')
    fake.tiles.fire('loading').fire('tileerror').fire('load')
    expect(erro.hidden).toBe(false)
    expect(erro.textContent).toMatch(/mapa de fundo não carregou/)
    fake.tiles.fire('loading').fire('load')
    expect(erro.hidden).toBe(true)
  })

  it('sem rede: aviso até a ligação voltar', async () => {
    await load()
    const erro = document.getElementById('mapa-erro')
    window.dispatchEvent(new Event('offline'))
    expect(erro.textContent).toMatch(/sem ligação/)
    window.dispatchEvent(new Event('online'))
    expect(erro.hidden).toBe(true)
  })
})
