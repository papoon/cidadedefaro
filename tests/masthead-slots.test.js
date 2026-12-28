// Os controlos que o JS junta ao cabeçalho ocupam o lugar reservado em src/partials/header.html,
// que já tem o tamanho deles desde o primeiro desenho (style.css, "Room for the controls the JS
// adds"; classes do <html> postas por assets/js/display-prefs.js): o cabeçalho não cresce depois
import { describe, it, expect, beforeAll, vi } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const read = (p) => readFileSync(resolve(process.cwd(), p), 'utf8')

// O partial sem os includes EJS: uma <nav> faz de navigation
const header = read('src/partials/header.html')
  .replace('<%- icons %>', '')
  .replace('<%- navigation %>', '<nav class="site-nav"></nav>')

describe('controlos do cabeçalho nos lugares reservados', () => {
  beforeAll(async () => {
    document.body.innerHTML = header + '<main id="main-content"></main>'
    window.matchMedia = window.matchMedia || vi.fn(() => ({ matches: false, addEventListener() {}, removeEventListener() {} }))
    window.webkitSpeechRecognition = function () {}
    await import('../src/ui/accessibility.js')
    await import('../src/ui/voice-navigation.js')
    await import('../src/utils/search.js')
    document.dispatchEvent(new Event('DOMContentLoaded'))
  })

  it('não sobra nenhum lugar vazio', () => {
    expect(document.querySelector('.tool-slot, .search-slot')).toBeNull()
  })

  it('os botões de acessibilidade e de voz ficam no fim da fila, por esta ordem', () => {
    const tools = [...document.getElementById('masthead-tools').children]
    expect(tools.map((el) => el.id || el.classList[0])).toEqual([
      'lang-switcher', 'dark-mode-toggle', 'notifications-toggle', 'accessibility-toolbar', 'voice-nav-toggle',
    ])
    expect(tools.slice(3).every((el) => el.classList.contains('in-masthead'))).toBe(true)
  })

  it('a pesquisa fica entre a marca e a navegação', () => {
    const search = document.querySelector('.masthead > .search-container')
    expect(search).not.toBeNull()
    expect(search.previousElementSibling.classList.contains('masthead-brand')).toBe(true)
    expect(search.nextElementSibling.tagName).toBe('NAV')
  })
})

describe('o lugar reservado tem o tamanho do controlo', () => {
  const css = read('assets/styles/style.css')
  // A regra cujo seletor inteiro, no início de uma linha, é selectorPattern
  const decl = (selectorPattern, prop) => {
    const rule = css.match(new RegExp('^' + selectorPattern + '\\s*\\{([^}]*)\\}', 'm'))
    expect(rule, selectorPattern).not.toBeNull()
    const value = rule[1].match(new RegExp('(?:^|[;\\s])' + prop + ':\\s*([^;]+);'))
    return value && value[1].trim()
  }

  it('botões da fila de ferramentas', () => {
    const button = '\\.tool-btn,\\s*\\.masthead-tools \\.accessibility-toggle,\\s*\\.masthead-tools \\.voice-nav-toggle'
    const slot = 'html\\.js \\.tool-slot'
    expect(decl(slot, 'width')).toBe(decl(button, 'width'))
    expect(decl(slot, 'height')).toBe(decl(button, 'height'))
  })

  it('caixa de pesquisa', () => {
    expect(decl('html\\.js \\.search-slot', 'min-height'))
      .toBe(decl('\\.search-container \\.search-input', 'min-height'))
  })
})
