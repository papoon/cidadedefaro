import { describe, it, expect, beforeEach } from 'vitest'
import { pageName, isReturningVisit, shouldOffer, snoozeUntil, SNOOZE_DAYS, NO_PROMPT_PAGES } from '../src/utils/pwa-install-prompt.js'

const NOW = Date.parse('2026-12-27T12:00:00Z')
const DAY = 24 * 60 * 60 * 1000

describe('pageName', () => {
  it.each([
    ['/saude.html', 'saude.html'],
    ['/en/saude-onde-ir-agora.html', 'saude-onde-ir-agora.html'],
    ['/', 'index.html'],
    ['/en/', 'index.html']
  ])('%s → %s', (path, page) => {
    expect(pageName(path)).toBe(page)
  })
})

describe('isReturningVisit (só a partir da segunda visita)', () => {
  beforeEach(() => {
    localStorage.clear()
    sessionStorage.clear()
  })

  it('a primeira visita continua a ser a primeira em todas as páginas dela', () => {
    expect(isReturningVisit(localStorage, sessionStorage)).toBe(false)
    expect(isReturningVisit(localStorage, sessionStorage)).toBe(false)
  })

  it('uma nova sessão depois da primeira é uma visita de regresso', () => {
    isReturningVisit(localStorage, sessionStorage)
    sessionStorage.clear() // o navegador foi fechado
    expect(isReturningVisit(localStorage, sessionStorage)).toBe(true)
    expect(isReturningVisit(localStorage, sessionStorage)).toBe(true)
  })

  it('guarda só se o site já foi visitado, não quantas vezes', () => {
    for (let i = 0; i < 3; i++) {
      isReturningVisit(localStorage, sessionStorage)
      sessionStorage.clear()
    }
    expect(Object.keys(localStorage)).toEqual(['guiafaro-visited-before'])
    expect(localStorage.getItem('guiafaro-visited-before')).toBe('1')
  })
})

describe('shouldOffer', () => {
  const base = { returning: true, dismissed: false, snoozedUntil: 0, shownThisVisit: false, page: 'index.html', now: NOW }

  it('aparece numa visita de regresso sem nada em contrário', () => {
    expect(shouldOffer(base)).toBe(true)
  })

  it.each([
    ['na primeira visita', { returning: false }],
    ['depois de "Não mostrar novamente"', { dismissed: true }],
    ['enquanto "Agora não" estiver a contar', { snoozedUntil: NOW + DAY }],
    ['segunda vez na mesma visita', { shownThisVisit: true }],
    ['em saude.html', { page: 'saude.html' }],
    ['em saude-onde-ir-agora.html', { page: 'saude-onde-ir-agora.html' }]
  ])('não aparece %s', (_, change) => {
    expect(shouldOffer({ ...base, ...change })).toBe(false)
  })

  it('volta a aparecer quando o adiamento acaba', () => {
    expect(shouldOffer({ ...base, snoozedUntil: NOW - 1 })).toBe(true)
  })

  it('as páginas de saúde são as duas que existem', () => {
    expect([...NO_PROMPT_PAGES]).toEqual(['saude.html', 'saude-onde-ir-agora.html'])
  })
})

describe('snoozeUntil ("Agora não")', () => {
  it('adia 30 dias', () => {
    expect(SNOOZE_DAYS).toBe(30)
    expect(snoozeUntil(NOW)).toBe(NOW + 30 * DAY)
    expect(shouldOffer({ returning: true, snoozedUntil: snoozeUntil(NOW), page: 'index.html', now: NOW + 29 * DAY })).toBe(false)
    expect(shouldOffer({ returning: true, snoozedUntil: snoozeUntil(NOW), page: 'index.html', now: NOW + 31 * DAY })).toBe(true)
  })
})
