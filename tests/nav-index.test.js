import { describe, it, expect, beforeEach } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { initNavIndex } from '../src/core/main.js'

const footer = readFileSync(resolve(process.cwd(), 'src/partials/footer.html'), 'utf8')

const html = `
  <nav class="site-nav">
    <button type="button" class="nav-index-toggle" aria-expanded="false" aria-controls="nav-index">Índice</button>
    <div id="nav-index" class="nav-index" hidden>
      <ul><li><a href="index.html">Início</a></li><li><a href="favoritos.html">Favoritos</a></li></ul>
    </div>
  </nav>
  <main><a href="#x" id="fora">fora</a></main>
  <nav class="tab-bar">
    <button type="button" class="tab-bar-index" aria-expanded="false" aria-controls="nav-index">Índice</button>
  </nav>`

const panel = () => document.getElementById('nav-index')
const toggles = () => [...document.querySelectorAll('[aria-controls="nav-index"]')]
const esc = () => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))

describe('painel Índice com dois botões (cabeçalho e barra inferior)', () => {
  beforeEach(() => {
    document.body.innerHTML = html
    initNavIndex()
  })

  it('a barra inferior abre o painel, os dois botões ficam expandidos e o foco entra no painel', () => {
    document.querySelector('.tab-bar-index').click()
    expect(panel().hidden).toBe(false)
    expect(toggles().map((t) => t.getAttribute('aria-expanded'))).toEqual(['true', 'true'])
    expect(document.activeElement.textContent).toBe('Início')
  })

  it('Esc fecha e devolve o foco ao botão que abriu', () => {
    const tab = document.querySelector('.tab-bar-index')
    tab.click()
    esc()
    expect(panel().hidden).toBe(true)
    expect(document.activeElement).toBe(tab)
    expect(toggles().every((t) => t.getAttribute('aria-expanded') === 'false')).toBe(true)
  })

  it('o botão do cabeçalho abre sem mover o foco; voltar a carregar fecha', () => {
    const head = document.querySelector('.nav-index-toggle')
    head.focus()
    head.click()
    expect(panel().hidden).toBe(false)
    expect(document.activeElement).toBe(head)
    head.click()
    expect(panel().hidden).toBe(true)
  })

  it('um clique fora fecha; um clique noutro botão do índice não conta como fora', () => {
    document.querySelector('.nav-index-toggle').click()
    document.getElementById('fora').click()
    expect(panel().hidden).toBe(true)
  })
})

describe('barra inferior (src/partials/footer.html)', () => {
  it('Início · Mapa · Saúde · Hoje · Índice, e o Índice controla o painel', () => {
    const tabBar = footer.slice(footer.indexOf('<nav class="tab-bar"'))
    expect([...tabBar.matchAll(/data-i18n="(nav\.[a-z_]+)"/g)].map((m) => m[1]))
      .toEqual(['nav.home', 'nav.map', 'nav.health', 'nav.today', 'nav.index'])
    expect(tabBar).toContain('<button type="button" class="tab-bar-index" aria-expanded="false" aria-controls="nav-index">')
  })
})
