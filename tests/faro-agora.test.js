import { readFileSync } from 'node:fs'
import { describe, it, expect } from 'vitest'
import { renderWarnings, renderBeaches, todayNotes, combineMeta, todayLabel } from '../src/ui/faro-agora.js'

const NOW = Date.UTC(2026, 6, 15, 10, 0) // 15 jul 2026, 11:00 em Lisboa
const ferries = JSON.parse(readFileSync('assets/data/barcos.json', 'utf8'))
const box = () => document.createElement('div')

describe('cartão de avisos', () => {
  it('sem resposta do IPMA diz que a fonte está indisponível', () => {
    const c = box()
    renderWarnings(c, null, NOW)
    expect(c.querySelector('.agora-unavailable').textContent).toMatch(/Não foi possível verificar os avisos do IPMA/)
  })

  it('sem avisos ativos diz que não há avisos, com fonte e hora', () => {
    const c = box()
    const ended = { type: 'Vento', level: 'yellow', rank: 1, start: NOW - 7200e3, end: NOW - 1 }
    renderWarnings(c, { warnings: [ended], fetchedAt: NOW, stale: false }, NOW)
    expect(c.textContent).toContain('Nenhum aviso')
    expect(c.querySelector('.live-data-source a').href).toContain('ipma.pt')
    expect(c.querySelector('.live-data-updated')).not.toBeNull()
  })

  it('lista os avisos com o nível, e marca dados guardados sem ligação', () => {
    const c = box()
    const warning = { type: 'Tempo Quente', level: 'orange', rank: 2, start: NOW - 3600e3, end: NOW + 3600e3 }
    renderWarnings(c, { warnings: [warning], fetchedAt: NOW - 3 * 3600e3, stale: true }, NOW)
    expect(c.querySelector('.agora-warnings .level-badge').className).toContain('level-danger')
    expect(c.querySelector('.agora-warnings strong').textContent).toMatch(/Tempo Quente|tempo quente/)
    expect(c.querySelector('.agora-when').textContent).toMatch(/até/)
    expect(c.querySelector('.live-data-updated.is-stale')).not.toBeNull()
  })
})

describe('cartão de praias', () => {
  const air = { uvMaxToday: 8.6 }
  const sea = { waterTemp: 21.4, waveHeight: 0.62 }
  const meta = (stale = false) => ({ fetchedAt: NOW, stale })

  it('mostra UV, mar e barcos, com fontes', () => {
    const c = box()
    renderBeaches(c, { air, airMeta: meta(), sea, seaMeta: meta(), ferries }, new Date(NOW))
    const text = c.textContent
    expect(text).toContain('Índice UV máximo hoje')
    expect(c.querySelector('.level-badge').className).toContain('level-danger')
    expect(text).toContain('21 °C')
    expect(text).toContain('0,6 m')
    expect(text).toContain('Open-Meteo')
    expect(c.querySelectorAll('.agora-list li')).toHaveLength(ferries.routes.length)
    expect(text).toMatch(/último regresso às \d\d:\d\d/)
    expect(text).toContain('verificado a')
  })

  it('cada fonte em falta tem a sua mensagem', () => {
    const c = box()
    renderBeaches(c, { air: null, airMeta: null, sea: null, seaMeta: null, ferries: null }, new Date(NOW))
    const messages = [...c.querySelectorAll('.agora-unavailable')].map((p) => p.textContent)
    expect(messages).toHaveLength(2)
    expect(messages[0]).toMatch(/mar e do UV indisponíveis/)
    expect(messages[1]).toMatch(/barcos indisponíveis/)
  })

  it('fora de época diz que não há barcos, e um horário de outro ano fica assinalado', () => {
    const c = box()
    const later = new Date(Date.UTC(ferries.year + 1, 0, 15, 12))
    renderBeaches(c, { air: null, sea, seaMeta: meta(true), ferries }, later)
    expect(c.textContent).toContain('sem barcos hoje')
    expect(c.querySelectorAll('.is-stale').length).toBe(2) // mar sem ligação + horário antigo
  })
})

describe('Hoje em Faro', () => {
  it('dia útil em época de barcos', () => {
    const notes = todayNotes(new Date(NOW))
    expect(notes[0]).toMatch(/^Dia útil/)
    expect(notes[1]).toMatch(/^Época dos barcos/)
  })

  it('domingo fora de época', () => {
    const notes = todayNotes(new Date(Date.UTC(2026, 10, 22, 12)))
    expect(notes[0]).toMatch(/^Domingo/)
    expect(notes[1]).toMatch(/^Fora de época/)
  })

  it('feriado (Natal)', () => {
    expect(todayNotes(new Date(Date.UTC(2026, 11, 25, 12)))[0]).toMatch(/^Feriado/)
  })

  it('a data aparece por extenso, com maiúscula', () => {
    expect(todayLabel(new Date(NOW), 'pt')).toBe('Quarta-feira, 15 de julho')
    expect(todayLabel(new Date(NOW), 'en')).toBe('Wednesday 15 July')
  })
})

describe('combineMeta', () => {
  it('usa a hora mais antiga e fica desatualizado se uma fonte estiver', () => {
    expect(combineMeta([{ fetchedAt: 5, stale: false }, null, { fetchedAt: 3, stale: true }])).toEqual({ fetchedAt: 3, stale: true })
    expect(combineMeta([null])).toBeNull()
  })
})
