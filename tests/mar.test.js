import { describe, it, expect, vi, beforeEach } from 'vitest'
import { nextTides, parseMarine } from '../src/data/mar.js'

// Maré semidiurna sintética: período ~12h, cheia às 03h e 15h, vazia às 09h e 21h
const times = Array.from({ length: 48 }, (_, h) => {
  const day = h < 24 ? '2026-06-01' : '2026-06-02'
  return `${day}T${String(h % 24).padStart(2, '0')}:00`
})
const levels = times.map((_, h) => Math.round(Math.cos(((h - 3) / 12) * 2 * Math.PI) * 100) / 100)

describe('nextTides', () => {
  it('encontra a próxima cheia e vazia depois de agora', () => {
    const { high, low } = nextTides(times, levels, '2026-06-01T10:20')
    expect(high.time).toBe('2026-06-01T15:00')
    expect(low.time).toBe('2026-06-01T21:00')
  })
  it('passa para o dia seguinte', () => {
    const { high, low } = nextTides(times, levels, '2026-06-01T21:30')
    expect(high.time).toBe('2026-06-02T03:00')
    expect(low.time).toBe('2026-06-02T09:00')
  })
  it('ignora um extremo na hora em curso que já passou', () => {
    expect(nextTides(times, levels, '2026-06-01T15:00').high.time).toBe('2026-06-02T03:00')
  })
  it('sem dados suficientes', () => {
    expect(nextTides([], [], '2026-06-01T00:00')).toEqual({ high: null, low: null })
  })
})

const sample = {
  current: { wave_height: 0.64, wave_period: 7.9, sea_surface_temperature: 18.3 },
  hourly: { time: times, sea_level_height_msl: levels }
}

describe('parseMarine', () => {
  it('normaliza a resposta', () => {
    const sea = parseMarine(sample, '2026-06-01T10:20')
    expect(sea).toMatchObject({ waveHeight: 0.64, wavePeriod: 7.9, waterTemp: 18.3 })
    expect(sea.high.time).toBe('2026-06-01T15:00')
  })
  it('null sem "current"', () => expect(parseMarine({})).toBeNull())
})

describe('widget (praias.html)', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.resetModules()
  })

  it('mostra ondulação e temperatura da água e guarda em cache', async () => {
    const fetchMock = vi.fn(async () => ({ ok: true, json: async () => sample }))
    vi.stubGlobal('fetch', fetchMock)
    document.body.innerHTML = '<div id="sea-conditions"></div>'
    await import('../src/data/mar.js')
    await vi.waitFor(() => expect(document.querySelector('#sea-conditions dl')).not.toBeNull())
    const text = document.getElementById('sea-conditions').textContent
    expect(text).toContain('0,6 m')
    expect(text).toContain('18 °C')
    expect(text).toContain('Open-Meteo')
    expect(JSON.parse(localStorage.getItem('guiafaro-marine-cache')).data.current).toEqual(sample.current)
    vi.unstubAllGlobals()
  })

  it('mostra mensagem de indisponível se a API falhar', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => { throw new Error('offline') }))
    document.body.innerHTML = '<div id="sea-conditions"></div>'
    await import('../src/data/mar.js')
    await vi.waitFor(() => expect(document.getElementById('sea-conditions').textContent).toMatch(/indisponíveis/))
    vi.unstubAllGlobals()
  })
})
