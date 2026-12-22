import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

// Margem para a primeira execução, ainda sem módulos transformados em cache
const ESPERA = { timeout: 5000 }

const root = process.cwd()
const page = readFileSync(resolve(root, 'planeador.html'), 'utf8')
const mainHtml = page.match(/<main[\s\S]*<\/main>/)[0]
const dados = JSON.parse(readFileSync(resolve(root, 'assets/data/atividades.json'), 'utf8'))
const pt = JSON.parse(readFileSync(resolve(root, 'assets/lang/pt.json'), 'utf8'))
const en = JSON.parse(readFileSync(resolve(root, 'assets/lang/en.json'), 'utf8'))
const source = readFileSync(resolve(root, 'src/ui/planeador.js'), 'utf8')

const HOJE = new Date('2026-12-22T10:00:00Z') // terça-feira, inverno (sem barcos públicos)
const VERAO = new Date('2026-07-15T10:00:00Z') // quarta-feira, época dos barcos
const atividades = dados.activities
const porId = (id) => atividades.find((a) => a.id === id)
const ids = (lista) => lista.map((a) => a.id)

async function mod() {
  vi.resetModules()
  vi.doMock('../src/data/avisos-ipma.js', () => ({ getIpmaWarnings: async () => ({ warnings: [] }) }))
  return import('../src/ui/planeador.js')
}

const base = (m, extra = {}) => ({ ...m.CRITERIOS_PADRAO, interesses: [], mobilidade: [], ...extra })

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.doUnmock('../src/data/avisos-ipma.js')
})

describe('dados das atividades (assets/data/atividades.json)', () => {
  it('cada atividade tem os campos necessários, coordenadas no concelho de Faro e textos PT/EN', () => {
    expect(atividades.length).toBeGreaterThanOrEqual(12)
    const vistos = new Set()
    for (const a of atividades) {
      expect(vistos.has(a.id), a.id).toBe(false)
      vistos.add(a.id)
      for (const campo of ['name', 'summary', 'place']) {
        expect(a[campo]?.pt, `${a.id}.${campo}.pt`).toBeTruthy()
        expect(a[campo]?.en, `${a.id}.${campo}.en`).toBeTruthy()
      }
      expect(a.lat).toBeGreaterThan(36.95); expect(a.lat).toBeLessThan(37.15)
      expect(a.lng).toBeGreaterThan(-8.05); expect(a.lng).toBeLessThan(-7.85)
      expect(a.duration_min).toBeGreaterThan(0)
      expect(['interior', 'exterior', 'misto']).toContain(a.setting)
      expect(['a_pe', 'transporte']).toContain(a.access)
      expect(['pouco', 'moderado', 'muito']).toContain(a.walking)
      expect([null, 'sim', 'parcial', 'nao']).toContain(a.wheelchair)
      expect(a.interests.length).toBeGreaterThan(0)
      expect(a.groups.length).toBeGreaterThan(0)
    }
  })

  it('preços e horários confirmados têm fonte oficial e data; os por confirmar têm ligação para confirmar', () => {
    const https = (s) => /^https:\/\//.test(s?.url || '')
    for (const a of atividades) {
      for (const [campo, info] of [['price', a.price], ['hours', a.hours]]) {
        expect(['verified', 'from', 'free', 'variable', 'unverified', 'open_access'], `${a.id}.${campo}`).toContain(info.status)
        if (info.status === 'verified' || info.status === 'from') {
          expect(https(info.source), `${a.id}.${campo}.source`).toBe(true)
          expect(info.verified, `${a.id}.${campo}.verified`).toMatch(/^\d{4}-\d{2}-\d{2}$/)
        }
        if (info.status === 'unverified') expect(https(info.source), `${a.id}.${campo} sem fonte`).toBe(true)
        if (info.status === 'variable') expect(a.links?.length || https(info.source), `${a.id}.${campo} sem ligação`).toBeTruthy()
      }
      if (a.price.status === 'verified') expect(typeof a.price.adult).toBe('number')
      if (a.status) expect(https(a.status.source)).toBe(true)
    }
  })

  it('os preços dos barcos públicos coincidem com assets/data/barcos.json', () => {
    const barcos = JSON.parse(readFileSync(resolve(root, 'assets/data/barcos.json'), 'utf8'))
    for (const r of barcos.routes) {
      const a = porId(`ilha-${r.id}`)
      expect(a.price.adult).toBe(r.prices.return_adult)
      expect(a.price.child).toBe(r.prices.return_child)
      expect(a.price.verified).toBe(barcos.verified)
      expect(a.price.source.url).toBe(barcos.source.url)
      const epocas = r.seasons
      expect(a.season).toEqual({ from: epocas[0].from, to: epocas[epocas.length - 1].to })
    }
  })

  it('todas as chaves planner.* usadas no JS e no HTML existem em PT e EN, com tradução', () => {
    const doJs = [...source.matchAll(/t\('(planner\.[a-z0-9_]+)'/g)].map((m) => m[1])
    const doHtml = [...page.matchAll(/data-i18n="(planner\.[a-z0-9_]+)"/g)].map((m) => m[1])
    const chaves = [...new Set([...doJs, ...doHtml])].map((k) => k.slice('planner.'.length))
    expect(chaves.length).toBeGreaterThan(80)
    for (const k of chaves) {
      expect(pt.planner[k], `pt planner.${k}`).toBeTruthy()
      expect(en.planner[k], `en planner.${k}`).toBeTruthy()
    }
    expect(en.planner.title).not.toBe(pt.planner.title)
  })
})

describe('critérios', () => {
  it('URL ida e volta, sempre na mesma ordem, e valores inválidos ignorados', async () => {
    const m = await mod()
    const c = base(m, { tempo: 480, dia: 'amanha', interesses: ['praia', 'historia_cultura'], orcamento: 10, semPreco: false, grupo: 'familia', mobilidade: ['cadeira'], ambiente: 'interior' })
    const q = m.criteriosParaUrl(c)
    expect(q).toBe('tempo=480&dia=amanha&int=historia_cultura%2Cpraia&orc=10&sem_preco=0&grupo=familia&mob=cadeira&amb=interior')
    expect(m.criteriosDoUrl(`?${q}`)).toEqual({ ...c, interesses: ['historia_cultura', 'praia'] })
    expect(m.criteriosDoUrl('?tempo=999&int=x,praia,praia&orc=7&grupo=chefe&amb=lua'))
      .toEqual({ ...m.CRITERIOS_PADRAO, interesses: ['praia'], mobilidade: [] })
  })

  it('contextoDia em hora de Lisboa', async () => {
    const m = await mod()
    expect(m.contextoDia('hoje', HOJE)).toEqual({ iso: '2026-12-22', md: '12-22', weekday: 2 })
    expect(m.contextoDia('amanha', new Date('2026-12-31T23:30:00Z'))).toEqual({ iso: '2027-01-01', md: '01-01', weekday: 5 })
  })
})

describe('disponibilidade (só com dados confirmados)', () => {
  it('fecho semanal, períodos que atravessam o ano, datas fixas, época e obras', async () => {
    const m = await mod()
    const dia = (iso) => ({ md: iso.slice(5), weekday: new Date(`${iso}T12:00:00Z`).getUTCDay() })
    const ccv = porId('ciencia-viva')
    expect(m.indisponivel(ccv, dia('2026-12-21'), HOJE)).toBe('closed_day') // segunda
    expect(m.indisponivel(ccv, dia('2026-12-22'), HOJE)).toBeNull() // terça
    expect(m.indisponivel(ccv, dia('2027-01-03'), HOJE)).toBe('closed_day') // domingo de inverno
    expect(m.indisponivel(ccv, dia('2027-03-07'), HOJE)).toBeNull() // domingo de março
    expect(m.indisponivel(ccv, dia('2026-12-25'), HOJE)).toBe('closed_day')
    expect(m.indisponivel(porId('ilha-farol'), dia('2026-12-22'), HOJE)).toBe('out_of_season')
    expect(m.indisponivel(porId('ilha-farol'), dia('2026-07-15'), HOJE)).toBeNull()
    expect(m.indisponivel(porId('milreu'), dia('2026-12-22'), HOJE)).toBe('temporarily_closed')
    // Horário por confirmar: não se inventa um dia de fecho
    expect(m.indisponivel(porId('se-catedral'), dia('2026-12-21'), HOJE)).toBeNull()
    // Verificação antiga: o fecho deixa de contar como confirmado
    expect(m.indisponivel(porId('museu-municipal'), dia('2026-12-21'), new Date('2028-01-01'))).toBeNull()
  })
})

describe('preços', () => {
  it('só apresenta como confirmado o que foi verificado há pouco', async () => {
    const m = await mod()
    const museu = m.descreverPreco(porId('museu-municipal'), 'pt', HOJE)
    expect(museu.estado).toBe('confirmado')
    expect(museu.texto).toMatch(/Adultos 4 €/)
    expect(museu.verificado).toBe('2026-12-22')
    expect(m.descreverPreco(porId('museu-municipal'), 'pt', new Date('2027-12-01')).estado).toBe('a_confirmar')
    const se = m.descreverPreco(porId('se-catedral'), 'pt', HOJE)
    expect(se).toMatchObject({ estado: 'a_confirmar', texto: 'Preço a confirmar' })
    expect(se.fonte.url).toMatch(/^https:\/\/visitalgarve\.pt/)
    expect(m.descreverPreco(porId('ilha-deserta'), 'pt', HOJE)).toMatchObject({ estado: 'a_confirmar' })
    expect(m.descreverPreco(porId('ilha-deserta'), 'pt', HOJE).texto).toMatch(/^A partir de 5\s€/)
    expect(m.descreverPreco(porId('cidade-velha'), 'pt', HOJE).estado).toBe('gratuito')
    expect(m.descreverHorario(porId('se-catedral'), 'pt', HOJE)).toMatchObject({ estado: 'a_confirmar', texto: 'Horário a confirmar' })
    expect(m.descreverHorario(porId('ciencia-viva'), 'en', HOJE).texto).toMatch(/^Tuesday to Sunday/)
  })

  it('custo por adulto: conhecido, mínimo ("desde") ou desconhecido', async () => {
    const m = await mod()
    expect(m.custo(porId('museu-municipal'), HOJE)).toEqual({ valor: 4, minimo: 4 })
    expect(m.custo(porId('cidade-velha'), HOJE)).toEqual({ valor: 0, minimo: 0 })
    expect(m.custo(porId('ilha-deserta'), HOJE)).toEqual({ valor: null, minimo: 5 })
    expect(m.custo(porId('se-catedral'), HOJE)).toEqual({ valor: null, minimo: 0 })
  })
})

describe('planear', () => {
  it('cabe no tempo, por ordem de interesse, sem atividades fechadas nesse dia', async () => {
    const m = await mod()
    const c = base(m, { tempo: 240, interesses: ['historia_cultura'] })
    const p = m.planear(atividades, c, m.contextoDia('hoje', HOJE), { hoje: HOJE })
    expect(p.tempo).toBeLessThanOrEqual(240)
    expect(p.tempo).toBe(p.roteiro.reduce((s, a) => s + m.blocoMin(a), 0))
    expect(p.roteiro.every((a) => a.interests.includes('historia_cultura'))).toBe(true)
    expect(ids(p.roteiro)).toContain('museu-municipal')
    expect(ids(p.roteiro)).not.toContain('milreu')
    expect(p.excluidas.find((e) => e.atividade.id === 'milreu').motivo).toBe('temporarily_closed')
  })

  it('orçamento por adulto e preços por confirmar', async () => {
    const m = await mod()
    const ctx = m.contextoDia('hoje', HOJE)
    const gratis = m.planear(atividades, base(m, { tempo: 480, orcamento: 0, semPreco: false }), ctx, { hoje: HOJE })
    expect(gratis.roteiro.length).toBeGreaterThan(0)
    expect(gratis.roteiro.every((a) => a.price.status === 'free')).toBe(true)
    expect(gratis.custo).toEqual({ total: 0, incompleto: false })

    const ate5 = m.planear(atividades, base(m, { tempo: 480, orcamento: 5, interesses: ['historia_cultura', 'ciencia'] }), ctx, { hoje: HOJE })
    expect(ate5.custo.total).toBeLessThanOrEqual(5)
    expect(ids(ate5.roteiro)).not.toEqual(expect.arrayContaining(['museu-municipal', 'ciencia-viva'])) // 4 + 5 > 5
    expect(ate5.custo.incompleto).toBe(ate5.roteiro.some((a) => m.custo(a, HOJE).valor === null))
  })

  it('grupo, mobilidade e interior/exterior', async () => {
    const m = await mod()
    const ctx = m.contextoDia('hoje', HOJE)
    const opts = { hoje: HOJE }
    expect(m.motivoExclusao(porId('carmo-capela-ossos'), base(m, { grupo: 'familia' }), ctx, opts)).toBe('group')
    expect(m.motivoExclusao(porId('se-catedral'), base(m, { mobilidade: ['cadeira'] }), ctx, opts)).toBe('mobility')
    expect(m.motivoExclusao(porId('museu-municipal'), base(m, { mobilidade: ['cadeira'] }), ctx, opts)).toBeNull() // sem dados: não exclui
    expect(m.motivoExclusao(porId('praia-de-faro'), base(m, { mobilidade: ['a_pe'] }), ctx, opts)).toBe('mobility')
    expect(m.motivoExclusao(porId('caminho-ludo'), base(m, { mobilidade: ['andar_pouco'] }), ctx, opts)).toBe('mobility')
    expect(m.motivoExclusao(porId('museu-municipal'), base(m, { ambiente: 'exterior' }), ctx, opts)).toBe('setting')
    expect(m.motivoExclusao(porId('parque-ribeirinho'), base(m, { ambiente: 'interior' }), ctx, opts)).toBe('setting')
  })

  it('no verão inclui no máximo uma ilha por roteiro', async () => {
    const m = await mod()
    const p = m.planear(atividades, base(m, { tempo: 480, interesses: ['praia'] }), m.contextoDia('hoje', VERAO), { hoje: VERAO })
    expect(p.roteiro.filter((a) => a.exclusive === 'ilhas')).toHaveLength(1)
  })

  it('mau tempo: tira as atividades ao ar livre e mostra alternativas interiores', async () => {
    const m = await mod()
    const ctx = m.contextoDia('hoje', HOJE)
    const c = base(m, { tempo: 240 })
    const bom = m.planear(atividades, c, ctx, { hoje: HOJE })
    expect(bom.roteiro.some((a) => a.setting === 'exterior')).toBe(true)
    expect(bom.alternativas.length).toBeGreaterThan(0) // "se o tempo mudar"

    const mau = m.planear(atividades, c, ctx, { mauTempo: true, hoje: HOJE })
    expect(mau.roteiro.length).toBeGreaterThan(0)
    expect(mau.roteiro.every((a) => a.setting !== 'exterior')).toBe(true)
    expect(mau.excluidas.some((e) => e.motivo === 'weather')).toBe(true)

    // Quem pediu só exterior mantém o roteiro, mas recebe alternativas interiores
    const fora = m.planear(atividades, base(m, { ambiente: 'exterior' }), ctx, { mauTempo: true, hoje: HOJE })
    expect(fora.roteiro.every((a) => a.setting === 'exterior')).toBe(true)
    expect(fora.alternativas.length).toBeGreaterThan(0)
    expect(fora.alternativas.every((a) => a.setting !== 'exterior')).toBe(true)
  })

  it('avaliarTempo: chuva, vento e avisos do IPMA', async () => {
    const m = await mod()
    const daily = { weather_code: [1, 63], precipitation_probability_max: [10, 90], wind_speed_10m_max: [50, 20], temperature_2m_max: [17, 15] }
    expect(m.avaliarTempo(daily, 0)).toMatchObject({ mau: true, motivos: ['wind'], tmax: 17 })
    expect(m.avaliarTempo(daily, 1).motivos).toEqual(['rain'])
    expect(m.avaliarTempo({ ...daily, wind_speed_10m_max: [10, 10] }, 0).mau).toBe(false)
    expect(m.avaliarTempo({ ...daily, wind_speed_10m_max: [10, 10] }, 0, [{ type: 'Agitação Marítima' }]).motivos).toEqual(['warning'])
    expect(m.avaliarTempo({ ...daily, wind_speed_10m_max: [10, 10] }, 0, [{ type: 'Tempo Frio' }]).mau).toBe(false)
    expect(m.avaliarTempo(null, 0)).toBeNull()
  })
})

describe('página', () => {
  let previsao
  beforeEach(() => {
    previsao = { daily: { weather_code: [1, 1], precipitation_probability_max: [5, 5], wind_speed_10m_max: [12, 12], temperature_2m_max: [17, 18] } }
  })

  async function abrir(search = '', dadosTeste = dados) {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(HOJE)
    localStorage.clear()
    document.body.innerHTML = mainHtml
    window.history.replaceState(null, '', `/planeador.html${search}`)
    const fetchMock = vi.fn(async (url) => {
      if (String(url).includes('atividades.json')) return { ok: true, json: async () => dadosTeste }
      if (String(url).includes('open-meteo')) return { ok: true, json: async () => previsao }
      return { ok: false, status: 404 }
    })
    vi.stubGlobal('fetch', fetchMock)
    vi.resetModules()
    vi.doMock('../src/data/avisos-ipma.js', () => ({ getIpmaWarnings: async () => ({ warnings: [] }) }))
    await import('../src/utils/favorites.js')
    await import('../src/ui/planeador.js')
    return fetchMock
  }

  const submeter = () => document.getElementById('planeador-form').dispatchEvent(new Event('submit', { cancelable: true }))
  const itens = () => [...document.querySelectorAll('#planeador-resultado > .planeador-lista > li')]

  it('gera o roteiro com localização, duração, preço, horário e ligação ao mapa', async () => {
    await abrir()
    await vi.waitFor(() => expect(document.querySelector('[type="submit"]').disabled).toBe(false), ESPERA)
    document.querySelector('[name="interesses"][value="historia_cultura"]').checked = true
    submeter()
    await vi.waitFor(() => expect(itens().length).toBeGreaterThan(0), ESPERA)
    expect(location.search).toContain('int=historia_cultura')

    const museu = itens().find((li) => li.textContent.includes('Museu Municipal'))
    expect(museu.querySelector('dl').textContent).toMatch(/Largo D. Afonso III/)
    expect(museu.textContent).toMatch(/Duração estimada1 h 15 min/)
    const preco = [...museu.querySelectorAll('dd')].find((dd) => dd.dataset.estado === 'confirmado' && dd.textContent.includes('4 €'))
    expect(preco.querySelector('a').href).toBe('https://www.cm-faro.pt/pt/menu/1802/museu-municipal-de-faro.aspx')
    expect(preco.textContent).toMatch(/Verificado a 22 de dezembro de 2026/)
    expect(museu.querySelector('.planeador-mapa').getAttribute('href')).toBe('mapa.html?local=37.012760%2C-7.933792&nome=Museu+Municipal+de+Faro')

    const se = itens().find((li) => li.textContent.includes('Sé de Faro'))
    const estados = [...se.querySelectorAll('dd[data-estado]')].map((dd) => dd.dataset.estado)
    expect(estados).toEqual(['a_confirmar', 'a_confirmar'])
    expect(se.textContent).toMatch(/Confirme em Turismo do Algarve/)
    expect(document.querySelector('.planeador-fora').textContent).toMatch(/Milreu: temporariamente encerrado/)
    expect(document.getElementById('planeador-tempo').textContent).toMatch(/Previsão para hoje: máx. 17 °C/)
  })

  it('URLs que não sejam http(s) ou páginas do site, vindos do JSON, nunca viram ligações', async () => {
    const alterado = structuredClone(dados)
    const museu = alterado.activities.find((a) => a.id === 'museu-municipal')
    museu.price.source.url = 'javascript:alert(1)'
    museu.links = [
      { label: { pt: 'Mau', en: 'Bad' }, href: 'javascript:alert(2)' },
      { label: { pt: 'Fora', en: 'Away' }, href: 'https://faroformoso.example/' },
      { label: { pt: 'Restaurantes', en: 'Restaurants' }, href: 'restaurantes.html' }
    ]
    await abrir('', alterado)
    await vi.waitFor(() => expect(document.querySelector('[type="submit"]').disabled).toBe(false), ESPERA)
    document.querySelector('[name="interesses"][value="historia_cultura"]').checked = true
    submeter()
    await vi.waitFor(() => expect(itens().length).toBeGreaterThan(0), ESPERA)
    const li = itens().find((l) => l.textContent.includes('Museu Municipal'))
    const preco = [...li.querySelectorAll('dd')].find((dd) => dd.textContent.includes('4 €'))
    expect(preco.querySelector('a')).toBeNull()
    expect(preco.textContent).toContain('Câmara Municipal de Faro — Museu Municipal') // fica o nome, como texto
    expect([...li.querySelectorAll('.planeador-links a')].map((a) => a.getAttribute('href')))
      .toEqual([expect.stringMatching(/^mapa\.html\?/), 'restaurantes.html'])
    expect(document.querySelector('a[href^="javascript:" i]')).toBeNull()
  })

  it('guarda o roteiro nos favoritos e reabre-o a partir do URL', async () => {
    await abrir('?tempo=120&dia=hoje&int=ciencia&grupo=familia&amb=interior')
    await vi.waitFor(() => expect(itens().length).toBeGreaterThan(0), ESPERA)
    expect(document.querySelector('[name="grupo"][value="familia"]').checked).toBe(true)
    expect(itens()[0].textContent).toMatch(/Ciência Viva/)
    const btn = document.querySelector('.planeador-guardar')
    expect(btn.getAttribute('aria-pressed')).toBe('false')
    btn.click()
    expect(btn.getAttribute('aria-pressed')).toBe('true')
    const fav = window.favoritesManager.getAllFavorites()[0]
    expect(fav).toMatchObject({ type: 'roteiro', url: 'planeador.html?tempo=120&dia=hoje&int=ciencia&grupo=familia&amb=interior' })
    expect(fav.title).toBe('Roteiro: 2 horas · Ciência')
    btn.click()
    expect(window.favoritesManager.getAllFavorites()).toHaveLength(0)
  })

  it('com chuva prevista avisa e sugere alternativas interiores', async () => {
    previsao.daily.weather_code[0] = 63
    previsao.daily.precipitation_probability_max[0] = 90
    await abrir('?tempo=240&dia=hoje&grupo=individual&amb=tanto_faz')
    await vi.waitFor(() => expect(itens().length).toBeGreaterThan(0), ESPERA)
    const caixa = document.getElementById('planeador-tempo')
    expect(caixa.classList.contains('is-bad')).toBe(true)
    expect(caixa.textContent).toMatch(/chuva prevista/)
    expect(itens().every((li) => !li.textContent.includes('Ao ar livre'))).toBe(true)
    expect(document.getElementById('planeador-alt-titulo').textContent).toBe('Alternativas com mau tempo')
  })

  it('sem previsão: diz que não há dados, sem inventar o tempo', async () => {
    previsao = null
    const fetchMock = await abrir('?tempo=240&dia=hoje&grupo=individual&amb=tanto_faz')
    fetchMock.mockImplementation(async (url) => (String(url).includes('atividades.json')
      ? { ok: true, json: async () => dados }
      : { ok: false, status: 503 }))
    await vi.waitFor(() => expect(document.getElementById('planeador-tempo').textContent).toMatch(/indisponível/), ESPERA)
  })

  it('falha a carregar as atividades: mensagem e botão desativado', async () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    document.body.innerHTML = mainHtml
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: false, status: 500 })))
    vi.resetModules()
    vi.doMock('../src/data/avisos-ipma.js', () => ({ getIpmaWarnings: async () => ({ warnings: [] }) }))
    await import('../src/ui/planeador.js')
    await vi.waitFor(() => expect(document.getElementById('planeador-estado').textContent).toMatch(/Não foi possível carregar as atividades/), ESPERA)
    expect(document.querySelector('[type="submit"]').disabled).toBe(true)
  })
})
