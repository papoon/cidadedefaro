import { describe, it, expect } from 'vitest'
import { escapeHtml, isHttpUrl, isSameOriginUrl } from '../src/utils/sanitize.js'

describe('escapeHtml', () => {
  it('escapa os caracteres que abrem elementos ou fecham atributos', () => {
    expect(escapeHtml('<img src=x onerror="alert(1)">')).toBe('&lt;img src=x onerror=&quot;alert(1)&quot;&gt;')
    expect(escapeHtml("Tom & 'Jerry'")).toBe('Tom &amp; &#39;Jerry&#39;')
  })

  it('aceita valores que não são texto', () => {
    expect(escapeHtml(undefined)).toBe('')
    expect(escapeHtml(null)).toBe('')
    expect(escapeHtml(42)).toBe('42')
  })

  it('o resultado num modelo HTML fica texto, não elementos', () => {
    const div = document.createElement('div')
    div.innerHTML = `<button aria-label="${escapeHtml('x" onclick="alert(1)')}">${escapeHtml('<b>y</b>')}</button>`
    const button = div.querySelector('button')
    expect(button.getAttribute('onclick')).toBeNull()
    expect(button.getAttribute('aria-label')).toBe('x" onclick="alert(1)')
    expect(button.querySelector('b')).toBeNull()
    expect(button.textContent).toBe('<b>y</b>')
  })
})

describe('isHttpUrl', () => {
  it.each(['https://api.faro.pt/x.pdf', 'http://exemplo.pt', ' HTTPS://Exemplo.pt/a?b=1 '])('aceita %s', (url) => {
    expect(isHttpUrl(url)).toBe(true)
  })

  it.each(['javascript:alert(1)', ' javascript:alert(1)', 'data:text/html,x', '//exemplo.pt', 'praias.html', 'https://', '', null, undefined, 42])(
    'recusa %s', (url) => {
      expect(isHttpUrl(url)).toBe(false)
    })
})

describe('isSameOriginUrl', () => {
  const base = 'https://faroformoso.pt/en/planeador.html'

  it.each(['restaurantes.html', '../praias.html#barcos', '/mapa.html?local=1,2', 'https://faroformoso.pt/x.html', '#topo', ''])(
    'aceita %s (página deste site)', (url) => {
      expect(isSameOriginUrl(url, base)).toBe(true)
    })

  it.each(['https://faroformoso.example/', '//faroformoso.example/x', 'http://faroformoso.pt/', 'javascript:alert(1)', 'data:text/html,x', 'mailto:a@b.pt'])(
    'recusa %s', (url) => {
      expect(isSameOriginUrl(url, base)).toBe(false)
    })

  it('por omissão compara com a página atual', () => {
    expect(isSameOriginUrl('favoritos.html')).toBe(true)
    expect(isSameOriginUrl('https://faroformoso.example/')).toBe(false)
  })
})
