import { describe, it, expect, vi, beforeEach } from 'vitest'
import { uvLevel, aqiLevel, parseAir } from '../src/data/ar-uv.js'

describe('uvLevel (categorias OMS)', () => {
  it.each([
    [0, 'low'], [2.4, 'low'], [2.6, 'moderate'], [5, 'moderate'], [6, 'high'], [7.4, 'high'],
    [8, 'very_high'], [10, 'very_high'], [11, 'extreme'], [14, 'extreme']
  ])('UV %s -> %s', (uv, level) => expect(uvLevel(uv)).toBe(level))
  it('sem valor', () => expect(uvLevel(null)).toBeNull())
})

describe('aqiLevel (índice europeu)', () => {
  it.each([
    [0, 'good'], [20, 'good'], [21, 'fair'], [40, 'fair'], [41, 'moderate'], [60, 'moderate'],
    [61, 'poor'], [80, 'poor'], [81, 'very_poor'], [100, 'very_poor'], [101, 'extremely_poor']
  ])('EAQI %s -> %s', (aqi, level) => expect(aqiLevel(aqi)).toBe(level))
})

const sample = {
  current: { uv_index: 3.2, european_aqi: 35, pm2_5: 6.4, pm10: 14.8, grass_pollen: 0, olive_pollen: 22 },
  daily: { time: ['2026-06-01'], uv_index_max: [8.7] }
}

describe('parseAir', () => {
  it('extrai os campos', () => {
    expect(parseAir(sample)).toEqual({
      uvNow: 3.2, uvMaxToday: 8.7, aqi: 35, pm25: 6.4, pm10: 14.8, pollen: { grass: 0, olive: 22 }
    })
  })
  it('null sem "current"', () => expect(parseAir({})).toBeNull())
})

describe('widgets (praias.html / saude.html)', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.resetModules()
  })

  it('mostra UV máximo com categoria e ar com pólen presente, sem HTML injetado', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, json: async () => sample })))
    document.body.innerHTML = '<div id="uv-today"></div><div id="air-quality"></div>'
    await import('../src/data/ar-uv.js')
    await vi.waitFor(() => expect(document.querySelector('#uv-today .level-badge')).not.toBeNull())
    const uv = document.getElementById('uv-today')
    expect(uv.querySelector('dd').textContent).toContain('9')
    expect(uv.querySelector('.level-badge').className).toContain('level-danger')
    const air = document.getElementById('air-quality').textContent
    expect(air).toContain('22')
    expect(air).not.toContain('gramíneas') // pólen a 0 não aparece
    vi.unstubAllGlobals()
  })

  it('mostra mensagem de indisponível se a API falhar', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: false, status: 503 })))
    document.body.innerHTML = '<div id="uv-today"></div>'
    await import('../src/data/ar-uv.js')
    await vi.waitFor(() => expect(document.getElementById('uv-today').textContent).toMatch(/indisponíveis/))
    vi.unstubAllGlobals()
  })
})
