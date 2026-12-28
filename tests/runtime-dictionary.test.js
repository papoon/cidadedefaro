// Dicionário que as páginas estáticas carregam no browser (scripts/runtime-dictionary.mjs)
import { describe, it, expect } from 'vitest'
import { readFileSync, readdirSync } from 'node:fs'
import { resolve, join } from 'node:path'
import { keysInSource, favouriteTitleKeys, pickKeys, sourceKeys } from '../scripts/runtime-dictionary.mjs'

const ROOT = process.cwd()
const pt = JSON.parse(readFileSync(resolve(ROOT, 'assets/lang/pt.json'), 'utf8'))
const dict = {
  nav: { home: 'Início', map: 'Mapa' },
  holidays: { names: { new_year: 'Ano Novo', christmas: 'Natal' }, title: 'Feriados' },
  ui: { clear_search: 'Limpar pesquisa', unused: 'x' }
}

describe('keysInSource', () => {
  it('guarda chaves entre aspas, também dentro de modelos HTML', () => {
    const keys = keysInSource(`t('nav.home', 'Início'); el.innerHTML = \`<b data-i18n="ui.clear_search"></b>\``, dict)
    expect([...keys].sort()).toEqual(['nav.home', 'ui.clear_search'])
  })

  it('um prefixo num template literal guarda tudo o que começa por ele', () => {
    const keys = keysInSource('t(`holidays.names.${id}`)', dict)
    expect([...keys].sort()).toEqual(['holidays.names.christmas', 'holidays.names.new_year'])
  })

  it('uma chave que é um grupo guarda o grupo inteiro; o resto é ignorado', () => {
    expect([...keysInSource("t('holidays.names')", dict)].sort()).toEqual(['holidays.names.christmas', 'holidays.names.new_year'])
    expect(keysInSource("fetch('assets/data/x.json'); a = 'faroformoso.pt'; b = 'nav.nao_existe'", dict).size).toBe(0)
  })
})

describe('favouriteTitleKeys', () => {
  it('as chaves com que os favoritos guardam o título', () => {
    document.body.innerHTML = `
      <section data-favorite="section" id="a"><h2 data-i18n="k.a">A</h2><h3 data-i18n="k.no">.</h3></section>
      <div data-favorite="event" id="b"><p data-favorite-title data-i18n="k.b">B</p><h3 data-i18n="k.no2">.</h3></div>
      <div data-favorite="service" id="c"><h3><strong data-i18n="k.c">C</strong></h3></div>
      <div data-favorite="service"><h3 data-i18n="k.sem_id">sem id: sem botão</h3></div>
      <ul class="section-index"><li><a href="x.html"><span class="si-title" data-i18n="k.d">D</span></a></li></ul>`
    expect([...favouriteTitleKeys(document)].sort()).toEqual(['k.a', 'k.b', 'k.c', 'k.d'])
  })
})

describe('pickKeys', () => {
  it('copia só as chaves pedidas, com os grupos e pela mesma ordem', () => {
    const out = pickKeys(dict, new Set(['ui.clear_search', 'holidays.names.new_year', 'nav.home']))
    expect(out).toEqual({ nav: { home: 'Início' }, holidays: { names: { new_year: 'Ano Novo' } }, ui: { clear_search: 'Limpar pesquisa' } })
    expect(Object.keys(out)).toEqual(['nav', 'holidays', 'ui'])
  })
})

describe('sourceKeys (código do site)', () => {
  const keys = sourceKeys(ROOT, pt)

  it.each([
    'search.placeholder', // modelo HTML da pesquisa (src/utils/search.js)
    'ui.clear_search',
    'holidays.names.new_year', // template literal (src/ui/faro-agora.js)
    'accessibility.announce_font_size',
    'offline.back_online',
    'voice_nav.modal_title',
    'restaurants.results_count_n',
    'hoteis.alojamento_local', // VALUE_KEYS (src/data/hoteis.js)
    'air.level_fair', // nível da qualidade do ar (src/data/ar-uv.js)
    'uv.level_extreme',
    'off_season.today_badge' // src/ui/fora-de-epoca.js
  ])('inclui %s', (key) => {
    expect(keys.has(key)).toBe(true)
  })

  // t(`${grupo}.nivel_${x}`) não nomeia nenhuma chave: o build não a encontrava e a página
  // mostrava o valor em bruto ("fair") em vez da tradução
  it('nenhuma chave começa por uma variável num template literal', () => {
    const files = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
      const path = join(dir, d.name)
      if (d.isDirectory()) return d.name === 'vendor' ? [] : files(path)
      return d.name.endsWith('.js') ? [path] : []
    })
    const offenders = files(join(ROOT, 'src')).flatMap((file) =>
      readFileSync(file, 'utf8').split('\n')
        .map((line, i) => ({ line, at: `${file.slice(ROOT.length + 1)}:${i + 1}` }))
        .filter(({ line }) => /\b(?:t|getTranslation)\(\s*`\$\{/.test(line))
        .map(({ at }) => at))
    expect(offenders).toEqual([])
  })

  it('fica bem mais pequeno do que o ficheiro completo', () => {
    const full = JSON.stringify(pt).length
    const runtime = JSON.stringify(pickKeys(pt, keys)).length
    expect(runtime).toBeLessThan(full / 2)
  })
})
