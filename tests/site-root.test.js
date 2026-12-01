import { describe, it, expect, afterEach } from 'vitest'
import { siteUrl, siteRoot } from '../src/utils/site-root.js'

describe('siteUrl', () => {
  afterEach(() => { delete document.documentElement.dataset.root })

  it('sem data-root resolve contra a pasta atual (npm run dev)', () => {
    expect(siteRoot()).toBe('')
    expect(siteUrl('assets/x.json', document, 'https://faroformoso.pt/praias.html')).toBe('https://faroformoso.pt/assets/x.json')
  })

  it('com data-root="" (página PT) resolve na raiz', () => {
    document.documentElement.dataset.root = ''
    expect(siteUrl('assets/x.json', document, 'https://faroformoso.pt/mapa.html?camada=a')).toBe('https://faroformoso.pt/assets/x.json')
  })

  it('com data-root="../" (página /en/) volta à raiz', () => {
    document.documentElement.dataset.root = '../'
    expect(siteUrl('assets/x.json', document, 'https://faroformoso.pt/en/praias.html')).toBe('https://faroformoso.pt/assets/x.json')
    expect(siteUrl('sw.js', document, 'https://faroformoso.pt/en/')).toBe('https://faroformoso.pt/sw.js')
  })
})
