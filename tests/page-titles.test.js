import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { htmlPages, NO_EN } from '../scripts/pages.mjs'
import { getNested } from '../src/intl/apply-translations.js'

const json = (path) => JSON.parse(readFileSync(path, 'utf8'))
const pt = json('assets/lang/pt.json')
const en = json('assets/lang/en.json')

describe('título das praias', () => {
  // Ao renovar barcos.json todos os anos, atualizar também pages.beaches_title e meta.praias.*
  it('tem o ano dos horários dos barcos, em PT e EN', () => {
    const year = String(json('assets/data/barcos.json').year)
    for (const lang of [pt, en]) {
      for (const text of [lang.pages.beaches_title, ...Object.values(lang.meta.praias)]) {
        expect(text.match(/\b20\d{2}\b/)?.[0], text).toBe(year)
      }
    }
  })
})

describe('títulos no HTML', () => {
  // O i18n.js troca o <title> pelo do JSON: se forem diferentes, o Google vê dois títulos
  it.each(htmlPages.filter((page) => !NO_EN.has(page)))('%s tem o mesmo título do pt.json', (page) => {
    const [, key, title] = readFileSync(page, 'utf8').match(/<title data-i18n="([^"]+)">([^<]*)/)
    expect(title).toBe(getNested(pt, key))
  })
})

it('a farmácia do Patacão ligada em saude.html é a que está nos dados', () => {
  const farmacia = json('assets/data/farmacias.json').find((f) => f.morada.includes('Patacão'))
  expect(readFileSync('saude.html', 'utf8')).toContain(`href="saude.html#${farmacia.id}" translate="no">${farmacia.nome}<`)
})
