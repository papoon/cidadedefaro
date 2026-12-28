// i18n: a página 404 em português servida num endereço /en/ (o GitHub Pages devolve sempre
// /404.html) leva à versão inglesa, exceto se a pessoa já escolheu o português.
import { describe, it, expect, beforeAll, vi } from 'vitest'

describe('i18n (404 em português num endereço /en/)', () => {
  let redirectTarget

  beforeAll(async () => {
    window.history.replaceState(null, '', '/en/pagina-que-nao-existe')
    localStorage.clear()
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, json: async () => ({}) })))
    document.documentElement.dataset.staticLang = 'pt'
    document.documentElement.dataset.root = '/'
    document.body.innerHTML = '<div id="lang-switcher">' +
      '<a data-lang="pt" href="/404.html">PT</a><a data-lang="en" href="/en/404.html">EN</a></div>'
    // Ao importar, o i18n.js já tenta location.replace (o jsdom não navega)
    ;({ redirectTarget } = await import('../src/intl/i18n.js'))
  })

  it('sem escolha guardada, vai para /en/404.html', () => {
    expect(new URL(redirectTarget()).pathname).toBe('/en/404.html')
  })

  it('quem escolheu português fica na página portuguesa', () => {
    localStorage.setItem('guiafaro-lang', 'pt')
    expect(redirectTarget()).toBeNull()
    localStorage.clear()
  })

  it('fora de /en/, a 404 portuguesa não muda de língua', () => {
    window.history.replaceState(null, '', '/pagina-que-nao-existe')
    expect(redirectTarget()).toBeNull()
  })
})
