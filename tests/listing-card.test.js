import { describe, it, expect, beforeEach } from 'vitest'
import { metaLine, detailList, labelled, translateValue, showActiveFilters } from '../src/utils/listing-card.js'

const t = (key, fallback) => ({ 'restaurantes.tradicional': 'Traditional', 'ui.filters_active': '{n} selected', 'ui.filters_active_one': '1 selected' })[key] || fallback

describe('metaLine', () => {
  it('junta as partes com « · » sem deixar o ponto começar uma linha; vazias não entram', () => {
    const p = metaLine('listing-meta', ['Café', '', null, 'Centro', labelled('Preço', '€')])
    expect(p.className).toBe('listing-meta')
    expect(p.textContent).toBe('Café\u00a0· Centro\u00a0· Preço: €')
    expect(p.querySelector('.sr-only').textContent).toBe('Preço: ')
  })
})

describe('detailList', () => {
  it('um item por valor, com ícone escondido e rótulo só para leitores de ecrã', () => {
    const link = document.createElement('a')
    link.href = 'tel:289000000'
    link.textContent = '289 000 000'
    const ul = detailList('listing-details', [
      { icon: 'i-pin', label: 'Morada', value: 'Rua <b>X</b>' },
      { icon: 'i-clock', label: 'Horário', value: '' },
      { icon: 'i-phone', label: 'Telefone', value: link }
    ])
    const items = [...ul.children]
    expect(items).toHaveLength(2)
    expect(items[0].querySelector('svg').getAttribute('aria-hidden')).toBe('true')
    expect(items[0].querySelector('use').getAttribute('href')).toBe('#i-pin')
    expect(items[0].textContent).toBe('Morada: Rua <b>X</b>')
    expect(items[0].querySelector('b')).toBeNull()
    expect(items[1].querySelector('a[href="tel:289000000"]')).toBe(link)
  })

  it('sem nenhum valor: null', () => {
    expect(detailList('x', [{ icon: 'i-pin', label: 'Morada', value: null }])).toBeNull()
  })
})

describe('translateValue', () => {
  it('traduz pela chave do filtro; sem chave fica o valor original', () => {
    const keys = { 'Tradicional': 'restaurantes.tradicional', 'Centro': 'restaurantes.centro' }
    expect(translateValue(t, keys, 'Tradicional')).toBe('Traditional')
    expect(translateValue(t, keys, 'Centro')).toBe('Centro')
    expect(translateValue(t, keys, 'Outro')).toBe('Outro')
  })
})

describe('showActiveFilters', () => {
  let boxes
  beforeEach(() => {
    document.body.innerHTML = `<span id="filters-active-count" hidden></span>
      <input type="checkbox"><input type="checkbox"><input type="checkbox">`
    boxes = document.querySelectorAll('input')
  })

  it('escondido sem filtros; singular e plural', () => {
    const badge = document.getElementById('filters-active-count')
    showActiveFilters(t, boxes)
    expect(badge.hidden).toBe(true)
    boxes[0].checked = true
    showActiveFilters(t, boxes)
    expect([badge.hidden, badge.textContent]).toEqual([false, '1 selected'])
    boxes[2].checked = true
    showActiveFilters(t, boxes)
    expect(badge.textContent).toBe('2 selected')
  })
})
