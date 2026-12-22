import { describe, it, expect, vi, afterEach } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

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
    closePopup() {},
    hasLayer: (l) => onMap.has(l),
    addLayer: (l) => onMap.add(l),
    removeLayer: (l) => onMap.delete(l)
  }
  const mk = (ll, opts = {}) => { const l = layer(); l.latlng = ll; Object.assign(l.options, opts); return l }
  return {
    map,
    onMap,
    L: {
      map: () => map,
      tileLayer: () => layer(),
      marker: mk,
      circle: mk,
      polyline: (ll) => { const l = layer(); l.latlngs = ll; return l },
      layerGroup: () => layer(),
      divIcon: (o) => o
    }
  }
}

// Utilizador junto à Sé de Faro
const AQUI = { latitude: 37.0136, longitude: -7.9351, accuracy: 12, heading: null, speed: 0 }
const overpassResponse = {
  elements: [
    { type: 'node', id: 1, lat: 37.0200, lon: -7.9351, tags: { amenity: 'atm', name: 'MB <img src=x onerror=alert(1)>' } },
    { type: 'node', id: 2, lat: 37.0140, lon: -7.9351, tags: { amenity: 'drinking_water' } },
    { type: 'way', id: 3, center: { lat: 37.0150, lon: -7.9300 }, tags: { leisure: 'garden', name: 'Jardim Manuel Bivar' } },
    { type: 'node', id: 4, lat: 37.0160, lon: -7.9351, tags: { amenity: 'pharmacy', name: 'Farmácia Teste' } },
    { type: 'node', id: 5, lat: 37.0170, lon: -7.9351, tags: { amenity: 'bench' } }, // não é categoria: ignorado
    { type: 'node', id: 6, tags: { amenity: 'atm' } } // sem coordenadas: ignorado
  ]
}

async function load() {
  vi.resetModules()
  document.body.innerHTML = mainHtml
  window.history.replaceState(null, '', '/mapa.html')
  const fake = fakeLeaflet()
  vi.doMock('../src/vendor/leaflet.js', () => ({ default: fake.L }))
  const fetchMock = vi.fn(async () => ({ ok: true, json: async () => overpassResponse }))
  vi.stubGlobal('fetch', fetchMock)
  const geo = { success: null, error: null, watchPosition: vi.fn(), clearWatch: vi.fn() }
  geo.watchPosition.mockImplementation((ok, err) => { geo.success = ok; geo.error = err; return 7 })
  Object.defineProperty(navigator, 'geolocation', { value: geo, configurable: true })
  const mod = await import('../src/data/mapa.js')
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
    await vi.waitFor(() => expect(document.getElementById('perto-status').textContent).toMatch(/4 locais encontrados/))
    return ctx
  }

  it('pesquisa uma vez, mostra a lista por distância só com as categorias escolhidas', async () => {
    const { fetchMock, fake } = await comPosicao()
    expect(fetchMock).toHaveBeenCalledOnce()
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
    expect(fetchMock).toHaveBeenCalledOnce()
    geo.success({ coords: { ...AQUI, latitude: AQUI.latitude + 0.01 } }) // ~1,1 km
    await vi.waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2))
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
    await vi.waitFor(() => expect(btn.hidden).toBe(true))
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
    await vi.waitFor(() => expect(document.getElementById('perto-status').textContent).toMatch(/Não foi possível carregar/))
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
