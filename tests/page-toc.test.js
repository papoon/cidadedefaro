import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { tocEntries, currentIndex, buildToc, initPageToc } from '../src/ui/page-toc.js'

const html = `
  <main data-page-toc>
    <section class="hero"><h1>Viver em Faro</h1><p>Guia</p></section>
    <section id="checklist"><h3>Checklist</h3><p>…</p></section>
    <section><h3 id="rental-title">Arrendar</h3><p>…</p></section>
    <section><h3>Sem id</h3><p>não entra</p></section>
    <section id="sem-titulo"><p>não entra</p></section>
    <section id="zonas"><h2>Zonas  da
      Cidade</h2><p>…</p></section>
    <p class="data-sources">Fontes</p>
  </main>`

describe('tocEntries', () => {
  beforeEach(() => { document.body.innerHTML = html })

  it('secções com título e id (da secção ou do título), sem o .hero', () => {
    const main = document.querySelector('main')
    expect(tocEntries(main).map((e) => e.id)).toEqual(['checklist', 'rental-title', 'zonas'])
  })
})

describe('currentIndex', () => {
  it('a última secção cujo topo já passou a linha', () => {
    expect(currentIndex([120, 900, 2000], 250)).toBe(0)
    expect(currentIndex([-800, 100, 1200], 250)).toBe(1)
    expect(currentIndex([400, 900], 250)).toBe(-1)
  })
})

describe('buildToc', () => {
  beforeEach(() => { document.body.innerHTML = html })

  it('menos de 3 secções: sem índice', () => {
    const main = document.querySelector('main')
    expect(buildToc(tocEntries(main).slice(0, 2))).toBeNull()
  })

  it('links para os ids, com o texto do título (espaços normalizados)', () => {
    const nav = buildToc(tocEntries(document.querySelector('main')))
    const links = [...nav.querySelectorAll('a')]
    expect(links.map((a) => a.getAttribute('href'))).toEqual(['#checklist', '#rental-title', '#zonas'])
    expect(links.at(-1).textContent).toBe('Zonas da Cidade')
    expect(nav.getAttribute('aria-labelledby')).toBe('page-toc-title')
    expect(nav.querySelector('summary').id).toBe('page-toc-title')
  })

  it('o texto dos títulos entra como texto, nunca como HTML', () => {
    document.body.innerHTML = `<main>
      <section id="a"><h3>&lt;img src=x onerror=alert(1)&gt;</h3></section>
      <section id="b"><h3>B</h3></section><section id="c"><h3>C</h3></section></main>`
    const nav = buildToc(tocEntries(document.querySelector('main')))
    expect(nav.querySelector('img')).toBeNull()
    expect(nav.querySelector('a').textContent).toBe('<img src=x onerror=alert(1)>')
  })
})

describe('initPageToc', () => {
  beforeEach(() => {
    document.body.innerHTML = html
    delete window.i18n
  })
  afterEach(() => vi.unstubAllGlobals())

  it('entra a seguir ao .hero, marca o main e diz quantas linhas acompanha', () => {
    const nav = initPageToc()
    const main = document.querySelector('main')
    expect(nav.previousElementSibling.classList.contains('hero')).toBe(true)
    expect(main.classList.contains('has-page-toc')).toBe(true)
    expect(nav.style.getPropertyValue('--toc-span')).toBe('6')
    expect(initPageToc()).toBeNull() // não duplica
  })

  it('recolhido no telemóvel; escolher uma secção fecha-o', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener() {} }))
    const nav = initPageToc()
    const details = nav.querySelector('details')
    expect(details.open).toBe(false)
    details.open = true
    nav.querySelector('a').click()
    expect(details.open).toBe(false)
  })

  it('aberto em ecrãs largos', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener() {} }))
    expect(initPageToc().querySelector('details').open).toBe(true)
  })

  it('volta a ler os títulos quando chegam as traduções', () => {
    const nav = initPageToc()
    window.i18n = { t: (k) => (k === 'ui.on_this_page' ? 'On this page' : null) }
    document.querySelector('#zonas h2').textContent = 'City areas'
    document.dispatchEvent(new Event('i18nLoaded'))
    expect(nav.querySelector('summary').textContent).toBe('On this page')
    expect(nav.querySelector('a[href="#zonas"]').textContent).toBe('City areas')
  })
})

describe('páginas com índice', () => {
  it.each(['viver-em-faro.html', 'problemas-frequentes.html'])('%s: cada secção tem id e o script está ligado', (file) => {
    const page = readFileSync(resolve(process.cwd(), file), 'utf8')
    expect(page).toContain('<main id="main-content" role="main" data-page-toc>')
    expect(page).toContain('<script type="module" src="src/ui/page-toc.js"></script>')
    document.body.innerHTML = page.slice(page.indexOf('<main'), page.indexOf('</main>') + 7)
    const main = document.querySelector('main')
    const sections = [...main.children].filter((el) => el.tagName === 'SECTION' && !el.matches('.hero'))
    expect(tocEntries(main)).toHaveLength(sections.length)
  })
})
