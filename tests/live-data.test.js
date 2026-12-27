import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { fetchJsonWithMeta, formatWhen, freshnessNote, sourceLine, MAX_STALE_MS } from '../src/utils/live-data.js'

const KEY = 'test-live-cache'
const HOUR = 60 * 60 * 1000
const T0 = Date.UTC(2026, 11, 22, 12, 0) // 22 dez 2026, 12:00 em Lisboa (inverno = UTC)

const ok = (data) => vi.fn(async () => ({ ok: true, json: async () => data }))
const offline = () => vi.fn(async () => { throw new TypeError('Failed to fetch') })
const cacheAt = (timestamp, data = { v: 'old' }) => localStorage.setItem(KEY, JSON.stringify({ timestamp, data }))

describe('fetchJsonWithMeta', () => {
  beforeEach(() => localStorage.clear())
  afterEach(() => vi.unstubAllGlobals())

  it('com cache válida não pede à rede', async () => {
    const fetchMock = ok({ v: 'new' })
    vi.stubGlobal('fetch', fetchMock)
    cacheAt(T0 - 10 * 60 * 1000)
    const r = await fetchJsonWithMeta('x', KEY, HOUR, { now: () => T0 })
    expect(r).toEqual({ data: { v: 'old' }, fetchedAt: T0 - 10 * 60 * 1000, stale: false })
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('com cache expirada pede à rede, guarda e devolve a hora do pedido', async () => {
    vi.stubGlobal('fetch', ok({ v: 'new' }))
    cacheAt(T0 - 2 * HOUR)
    const r = await fetchJsonWithMeta('x', KEY, HOUR, { now: () => T0 })
    expect(r).toEqual({ data: { v: 'new' }, fetchedAt: T0, stale: false })
    expect(JSON.parse(localStorage.getItem(KEY)).timestamp).toBe(T0)
  })

  it('sem rede devolve a cache antiga marcada como desatualizada', async () => {
    vi.stubGlobal('fetch', offline())
    cacheAt(T0 - 5 * HOUR)
    const r = await fetchJsonWithMeta('x', KEY, HOUR, { now: () => T0 })
    expect(r).toEqual({ data: { v: 'old' }, fetchedAt: T0 - 5 * HOUR, stale: true })
  })

  it('sem rede e com cache demasiado antiga (ou sem cache) rejeita', async () => {
    vi.stubGlobal('fetch', offline())
    await expect(fetchJsonWithMeta('x', KEY, HOUR, { now: () => T0 })).rejects.toThrow()
    cacheAt(T0 - MAX_STALE_MS - 1)
    await expect(fetchJsonWithMeta('x', KEY, HOUR, { now: () => T0 })).rejects.toThrow()
  })

  it('uma resposta HTTP de erro também usa a cache antiga', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: false, status: 503 })))
    cacheAt(T0 - 2 * HOUR)
    expect((await fetchJsonWithMeta('x', KEY, HOUR, { now: () => T0 })).stale).toBe(true)
  })
})

describe('formatWhen e freshnessNote', () => {
  it('hoje mostra só a hora de Lisboa; outro dia mostra a data', () => {
    const today = new Date(T0)
    expect(formatWhen(T0 - HOUR, 'pt', today)).toBe('às 11:00')
    expect(formatWhen(T0 - 24 * HOUR, 'pt', today)).toMatch(/^a 21( dez\.?|\/12), 12:00$/)
  })

  it('distingue dados atuais de dados guardados sem ligação', () => {
    const fresh = freshnessNote({ fetchedAt: Date.now(), stale: false })
    expect(fresh.textContent).toMatch(/^Atualizado às \d\d:\d\d$/)
    expect(fresh.classList.contains('is-stale')).toBe(false)

    const old = freshnessNote({ fetchedAt: Date.now(), stale: true })
    expect(old.textContent).toMatch(/Sem ligação.*desatualizados/)
    expect(old.classList.contains('is-stale')).toBe(true)
    expect(old.getAttribute('role')).toBe('note')
  })
})

describe('sourceLine', () => {
  it('liga a fonte quando o URL é http(s)', () => {
    const p = sourceLine('Câmara de Faro', 'https://www.cm-faro.pt/horario.pdf', ' · verificado')
    const a = p.querySelector('a')
    expect(a.href).toBe('https://www.cm-faro.pt/horario.pdf')
    expect(a.rel).toBe('noopener noreferrer')
    expect(p.textContent).toContain('Câmara de Faro · verificado')
  })

  it.each(['javascript:alert(1)', ' JaVaScRiPt:alert(1)', 'data:text/html,x', '//evil.example', '', undefined])(
    'mostra só o nome para %s (ex.: barcos.json alterado)', (url) => {
      const p = sourceLine('Câmara de Faro', url)
      expect(p.querySelector('a')).toBeNull()
      expect(p.textContent).toContain('Câmara de Faro')
    })
})
