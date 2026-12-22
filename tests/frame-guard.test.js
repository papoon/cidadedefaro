import { describe, it, expect } from 'vitest'
import { isFramedByOtherSite, guardAgainstFraming } from '../src/utils/frame-guard.js'

/** Janela simulada: sem moldura, numa moldura do próprio site ou numa de outro site. */
function janela({ moldura = null, hostname = 'faroformoso.pt' } = {}) {
  const win = { location: { hostname, origin: `https://${hostname}` } }
  win.self = win
  if (moldura === null) win.top = win
  else if (moldura === 'mesmo-site') win.top = { location: { origin: win.location.origin } }
  else win.top = { get location() { throw new DOMException('Blocked a frame with origin', 'SecurityError') } }
  return win
}

const novoDocumento = () => document.implementation.createHTMLDocument('')

describe('isFramedByOtherSite', () => {
  it('fora de moldura ou numa do próprio site: false', () => {
    expect(isFramedByOtherSite(janela())).toBe(false)
    expect(isFramedByOtherSite(janela({ moldura: 'mesmo-site' }))).toBe(false)
  })

  it('numa moldura de outro site (top.location ilegível): true', () => {
    expect(isFramedByOtherSite(janela({ moldura: 'outro-site' }))).toBe(true)
  })
})

describe('guardAgainstFraming', () => {
  it('esconde a página numa moldura de outro site, com !important', () => {
    const doc = novoDocumento()
    expect(guardAgainstFraming(janela({ moldura: 'outro-site' }), doc)).toBe(true)
    expect(doc.documentElement.style.getPropertyValue('display')).toBe('none')
    expect(doc.documentElement.style.getPropertyPriority('display')).toBe('important')
  })

  it('deixa a página visível fora de molduras e em molduras do próprio site', () => {
    for (const win of [janela(), janela({ moldura: 'mesmo-site' })]) {
      const doc = novoDocumento()
      expect(guardAgainstFraming(win, doc)).toBe(false)
      expect(doc.documentElement.style.getPropertyValue('display')).toBe('')
    }
  })

  it('no servidor de desenvolvimento (pré-visualização do editor numa moldura) não esconde', () => {
    for (const hostname of ['localhost', '127.0.0.1', '[::1]']) {
      const doc = novoDocumento()
      expect(guardAgainstFraming(janela({ moldura: 'outro-site', hostname }), doc)).toBe(false)
      expect(doc.documentElement.style.getPropertyValue('display')).toBe('')
    }
  })

  it('ao importar no jsdom (sem moldura) a página fica visível', () => {
    expect(document.documentElement.style.getPropertyValue('display')).toBe('')
  })
})
