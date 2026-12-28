import { describe, it, expect } from 'vitest'
import { escapeHtml, isHttpUrl, isSameOriginUrl, isDialable, telHref } from '../src/utils/sanitize.js'
import { phoneLink } from '../src/utils/phone-link.js'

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

describe('isDialable', () => {
  it.each(['112', '1400', '116006', '289870870', '808242424', '+351289870870', '+442071234567'])('aceita %s', (n) => {
    expect(isDialable(n)).toBe(true)
  })

  it.each(['', '12', '28987087', '2898708700', '+35128987087', '289 870 870', '00351289870870', 'tel:112', null, undefined])(
    'recusa %s', (n) => {
      expect(isDialable(n)).toBe(false)
    })
})

describe('telHref (números escritos nos dados)', () => {
  it.each([
    ['289 822 647', 'tel:289822647'],
    [' 289.822.647 ', 'tel:289822647'],
    ['+351 289-822-647', 'tel:+351289822647'],
    ['(+351) 289 822 647', 'tel:+351289822647'],
    ['112', 'tel:112']
  ])('%s → %s', (text, href) => {
    expect(telHref(text)).toBe(href)
  })

  it.each(['289 822 647 / 289 822 648', '289 822 647 (geral)', '289 822 64', 'Consultar no site', '', null, 'javascript:alert(1)'])(
    'sem link para "%s"', (text) => {
      expect(telHref(text)).toBeNull()
    })
})

describe('phoneLink', () => {
  it('cria um link tel: com o número como texto', () => {
    const link = phoneLink('289 822 647')
    expect(link.tagName).toBe('A')
    expect(link.getAttribute('href')).toBe('tel:289822647')
    expect(link.className).toBe('phone-link')
    expect(link.getAttribute('translate')).toBe('no')
    expect(link.textContent).toBe('289 822 647')
  })

  it('deixa como texto o que não é um número simples (nunca HTML)', () => {
    expect(phoneLink('289 822 647 / 289 822 648')).toBe('289 822 647 / 289 822 648')
    expect(phoneLink('<img src=x onerror=alert(1)>')).toBe('<img src=x onerror=alert(1)>')
  })
})
