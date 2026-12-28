// i18n em modo estático (páginas geradas pelo build: <html data-static-lang>)
import { describe, it, expect, beforeAll, vi } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const lang = (code) => JSON.parse(readFileSync(resolve(process.cwd(), `assets/lang/${code}.json`), 'utf8'))
const waitFor = (event) => new Promise((done) => document.addEventListener(event, done, { once: true }))

describe('i18n (página EN estática)', () => {
  // URLs pedidos guardados à parte: o Vitest 5 limpa mock.calls antes de cada teste (clearMocks)
  const fetchedUrls = []

  beforeAll(async () => {
    window.history.replaceState(null, '', '/en/praias.html?x=1#topo')
    localStorage.clear()
    const fetchMock = vi.fn(async (url) => {
      fetchedUrls.push(String(url))
      const code = String(url).match(/lang\/(\w+)(?:\.runtime)?\.json/)[1]
      return { ok: true, json: async () => lang(code) }
    })
    vi.stubGlobal('fetch', fetchMock)
    document.documentElement.dataset.staticLang = 'en'
    document.documentElement.dataset.root = '../'
    document.body.innerHTML = '<div id="lang-switcher">' +
      '<a data-lang="pt" href="../praias.html">PT</a><a data-lang="en" href="praias.html">EN</a></div>' +
      '<span id="t" data-i18n="nav.home">?</span>'
    const loaded = waitFor('i18nLoaded')
    await import('../src/intl/i18n.js')
    await loaded
  })

  it('usa a língua da página e carrega o dicionário reduzido a partir da raiz', () => {
    expect(window.i18n.getCurrentLanguage()).toBe('en')
    expect(fetchedUrls[0]).toMatch(/^http:\/\/[^/]+\/assets\/lang\/en\.runtime\.json$/)
    expect(document.getElementById('t').textContent).toBe(lang('en').nav.home)
  })

  it('não guarda preferência só por abrir a página', () => {
    expect(localStorage.getItem('guiafaro-lang')).toBeNull()
  })

  it('marca a língua atual e mantém query e hash no link da outra língua', () => {
    const pt = document.querySelector('[data-lang="pt"]')
    const en = document.querySelector('[data-lang="en"]')
    expect(en.classList.contains('active')).toBe(true)
    expect(en.getAttribute('aria-current')).toBe('true')
    expect(pt.hasAttribute('aria-current')).toBe(false)
    expect(new URL(pt.href).pathname).toBe('/praias.html')
    expect(new URL(pt.href).search).toBe('?x=1')
    expect(new URL(pt.href).hash).toBe('#topo')
  })

  it('clicar no link guarda a escolha', () => {
    const pt = document.querySelector('[data-lang="pt"]')
    pt.addEventListener('click', (e) => e.preventDefault(), { once: true }) // jsdom não navega
    pt.click()
    expect(localStorage.getItem('guiafaro-lang')).toBe('pt')
  })
})
