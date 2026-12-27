import { describe, it, expect, beforeEach } from 'vitest'
import { applyTranslations, getNested } from '../src/intl/apply-translations.js'

const t = {
  nav: { home: 'Home', map: 'Map' },
  meta: { page: { description: 'English description' } },
  html: { strong: 'With <strong>bold</strong>' },
  label: 'Label'
}

describe('getNested', () => {
  it('lê chaves com pontos e devolve null para chaves em falta', () => {
    expect(getNested(t, 'nav.home')).toBe('Home')
    expect(getNested(t, 'nav')).toEqual(t.nav)
    expect(getNested(t, 'nav.nada')).toBeNull()
    expect(getNested(t, 'nada.de.nada')).toBeNull()
  })
})

describe('applyTranslations', () => {
  beforeEach(() => { document.body.innerHTML = '' })

  it('traduz o texto de elementos', () => {
    document.body.innerHTML = '<p id="p" data-i18n="nav.home">Início</p><span id="s" data-i18n="nav.map">Mapa</span>'
    applyTranslations(document, t)
    expect(document.getElementById('p').textContent).toBe('Home')
    expect(document.getElementById('s').textContent).toBe('Map')
  })

  it('traduz atributos (um ou vários) sem mexer no texto', () => {
    document.body.innerHTML = '<meta id="m" data-i18n="meta.page.description" data-i18n-attr="content" content="PT">' +
      '<a id="a" data-i18n="label" data-i18n-attr="aria-label, title">Texto</a>'
    applyTranslations(document, t)
    expect(document.getElementById('m').getAttribute('content')).toBe('English description')
    const a = document.getElementById('a')
    expect(a.getAttribute('aria-label')).toBe('Label')
    expect(a.getAttribute('title')).toBe('Label')
    expect(a.textContent).toBe('Texto')
  })

  it('injeta HTML só com data-i18n-html, e span usa sempre textContent', () => {
    document.body.innerHTML = '<p id="h" data-i18n="html.strong" data-i18n-html="true"></p><span id="s" data-i18n="html.strong"></span>'
    applyTranslations(document, t)
    expect(document.querySelector('#h strong').textContent).toBe('bold')
    expect(document.getElementById('s').textContent).toBe('With <strong>bold</strong>')
  })

  it('substitui só o primeiro nó de texto quando há filhos a preservar', () => {
    document.body.innerHTML = '<a id="f" data-i18n="nav.home">Início <span class="favorites-count">3</span></a>'
    applyTranslations(document, t)
    const f = document.getElementById('f')
    expect(f.querySelector('.favorites-count').textContent).toBe('3')
    expect(f.firstChild.textContent).toBe('Home')
  })

  it('aplica data-i18n2 / data-i18n-attr2', () => {
    document.body.innerHTML = '<button id="b" data-i18n="nav.home" data-i18n2="label" data-i18n-attr2="aria-label">x</button>'
    applyTranslations(document, t)
    const b = document.getElementById('b')
    expect(b.textContent).toBe('Home')
    expect(b.getAttribute('aria-label')).toBe('Label')
  })

  it('deixa o elemento igual quando a chave não existe', () => {
    document.body.innerHTML = '<p id="p" data-i18n="nao.existe">Original</p>'
    applyTranslations(document, t)
    expect(document.getElementById('p').textContent).toBe('Original')
  })

  it('ignora valores que não são strings (um array chegava ao innerHTML sem a verificação de marcação)', () => {
    const payload = '<meta http-equiv="refresh" content="0;url=https://evil.example/"><img src=x onerror=alert(1)>'
    const bad = { footer: { mission: [payload], count: 3, nested: { a: 'A' } }, label: [payload] }
    document.body.innerHTML = '<p id="p" data-i18n="footer.mission">Original</p>'
      + '<p id="n" data-i18n="footer.count">Original</p>'
      + '<p id="o" data-i18n="footer.nested">Original</p>'
      + '<button id="b" data-i18n="footer.mission" data-i18n-attr="title" data-i18n2="label" data-i18n-attr2="aria-label">x</button>'
    applyTranslations(document, bad)
    for (const id of ['p', 'n', 'o']) expect(document.getElementById(id).textContent).toBe('Original')
    expect(document.querySelector('meta, img')).toBeNull()
    const b = document.getElementById('b')
    expect(b.hasAttribute('title')).toBe(false)
    expect(b.hasAttribute('aria-label')).toBe(false)
  })
})
