import { describe, it, expect } from 'vitest'
import { rewriteAssetUrl, rewriteSrcset, pageUrls, switcherHrefs } from '../scripts/build-en.mjs'

describe('rewriteAssetUrl', () => {
  it('prefixa recursos relativos com ../', () => {
    expect(rewriteAssetUrl('./assets/main-abc.js')).toBe('../assets/main-abc.js')
    expect(rewriteAssetUrl('assets/docs/x.pdf')).toBe('../assets/docs/x.pdf')
    expect(rewriteAssetUrl('./favicon.svg')).toBe('../favicon.svg')
  })

  it('deixa iguais os links para páginas (ficam na mesma língua)', () => {
    expect(rewriteAssetUrl('praias.html')).toBe('praias.html')
    expect(rewriteAssetUrl('./index.html')).toBe('./index.html')
    expect(rewriteAssetUrl('mapa.html?camada=a')).toBe('mapa.html?camada=a')
    expect(rewriteAssetUrl('saude.html#farmacias')).toBe('saude.html#farmacias')
    expect(rewriteAssetUrl('./')).toBe('./')
  })

  it('deixa iguais URLs absolutos, âncoras e esquemas', () => {
    for (const url of ['#topo', '?q=1', 'https://example.org/a.js', '//cdn.example.org/a.js', '/manifest.json',
      'mailto:a@b.pt', 'tel:112', 'data:image/png;base64,xx', '']) {
      expect(rewriteAssetUrl(url)).toBe(url)
    }
  })

  it('reescreve cada candidato de srcset', () => {
    expect(rewriteSrcset('img/a.png 1x, https://x.pt/b.png 2x')).toBe('../img/a.png 1x, https://x.pt/b.png 2x')
  })
})

describe('pageUrls / switcherHrefs', () => {
  it('home usa / e /en/', () => {
    expect(pageUrls('index.html')).toEqual({ pt: 'https://faroformoso.pt/', en: 'https://faroformoso.pt/en/' })
    expect(switcherHrefs('index.html', 'pt')).toEqual({ pt: './', en: 'en/' })
    expect(switcherHrefs('index.html', 'en')).toEqual({ pt: '../', en: './' })
  })

  it('outras páginas têm o mesmo nome nas duas línguas', () => {
    expect(pageUrls('praias.html')).toEqual({ pt: 'https://faroformoso.pt/praias.html', en: 'https://faroformoso.pt/en/praias.html' })
    expect(switcherHrefs('praias.html', 'pt')).toEqual({ pt: 'praias.html', en: 'en/praias.html' })
    expect(switcherHrefs('praias.html', 'en')).toEqual({ pt: '../praias.html', en: 'praias.html' })
  })
})
