import { describe, it, expect, beforeAll, vi } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

// Página favoritos.html (o <main> real) com src/ui/favoritos-page.js

const html = readFileSync(resolve(process.cwd(), 'favoritos.html'), 'utf8')
const main = html.slice(html.indexOf('<main'), html.indexOf('</main>') + '</main>'.length)

const flush = () => new Promise((r) => setTimeout(r, 0))

describe('favoritos.html', () => {
  let fm

  beforeAll(async () => {
    localStorage.clear()
    localStorage.setItem('faroGuide_favorites', JSON.stringify([
      { id: 'rest-1', type: 'restaurant', title: 'Café Aliança', url: 'restaurantes.html#rest-1', metadata: {}, addedAt: '2026-01-01T00:00:00.000Z' },
      { id: 'rest-99', type: 'restaurant', title: 'Fechado', url: 'restaurantes.html#rest-99', metadata: {}, addedAt: '2026-01-01T00:00:00.000Z' }
    ]))
    vi.stubGlobal('fetch', async (url) => ({
      ok: true,
      status: 200,
      url: String(url),
      json: async () => (String(url).endsWith('restaurantes.json') ? [{ id: 'rest-1' }] : []),
      text: async () => ''
    }))
    document.body.innerHTML = main
    await import('../src/ui/favoritos-page.js')
    fm = window.favoritesManager
    await flush()
    await flush()
  })

  it('mostra os favoritos por categoria e avisa do item que saiu dos dados', () => {
    expect(document.querySelectorAll('.favorite-item')).toHaveLength(2)
    expect(document.getElementById('unavailable-notice').hidden).toBe(false)
    expect(document.querySelector('[data-id="rest-99"]').classList.contains('is-unavailable')).toBe(true)
    expect(document.querySelector('[data-id="rest-1"]').classList.contains('is-unavailable')).toBe(false)
  })

  it('cria uma lista, mostra-a e põe lá um favorito', () => {
    document.getElementById('new-list-name').value = 'Jantares'
    document.getElementById('new-list-form').dispatchEvent(new Event('submit', { cancelable: true }))
    const list = fm.getLists().find((l) => l.name === 'Jantares')
    expect(list).toBeTruthy()
    expect(document.getElementById('favorites-view-title').textContent).toBe('Jantares')
    expect(document.getElementById('list-manage').hidden).toBe(false)
    expect(document.querySelector('.empty-favorites')).toBeTruthy()

    // Voltar a "Todos" e marcar a caixa da lista no Café Aliança
    document.querySelector('[data-view="all"]').click()
    const box = document.querySelector('[data-id="rest-1"] .favorite-lists input')
    box.checked = true
    box.dispatchEvent(new Event('change'))
    expect(fm.isInList(list.id, 'rest-1')).toBe(true)
    expect(document.querySelector(`[data-view="${list.id}"]`).textContent).toBe('Jantares (1)')
  })

  it('recusa nome repetido e muda o nome', () => {
    document.getElementById('new-list-name').value = 'jantares'
    document.getElementById('new-list-form').dispatchEvent(new Event('submit', { cancelable: true }))
    expect(document.getElementById('new-list-error').hidden).toBe(false)

    const list = fm.getLists()[0]
    document.querySelector(`[data-view="${list.id}"]`).click()
    document.getElementById('rename-list').click()
    document.getElementById('rename-list-name').value = 'Jantares fora'
    document.getElementById('rename-list-form').dispatchEvent(new Event('submit', { cancelable: true }))
    expect(fm.getList(list.id).name).toBe('Jantares fora')
    expect(document.getElementById('favorites-view-title').textContent).toBe('Jantares fora')
  })

  it('importa um ficheiro depois de escolher juntar', async () => {
    const file = new File([JSON.stringify([{ id: 'page-praias', type: 'page', title: 'Praias', url: 'praias.html' }])], 'f.json')
    const input = document.getElementById('import-file')
    Object.defineProperty(input, 'files', { value: [file], configurable: true })
    input.dispatchEvent(new Event('change'))
    await flush()
    await flush()
    expect(document.getElementById('import-panel').hidden).toBe(false)
    expect(fm.isFavorite('page-praias')).toBe(false)
    document.getElementById('import-merge').click()
    expect(fm.isFavorite('page-praias')).toBe(true)
    expect(fm.isFavorite('rest-1')).toBe(true)
    expect(document.getElementById('import-panel').hidden).toBe(true)
  })

  it('recusa um ficheiro inválido sem mexer nos favoritos', async () => {
    const before = fm.getAllFavorites().length
    const input = document.getElementById('import-file')
    Object.defineProperty(input, 'files', { value: [new File(['{"x":1}'], 'x.json')], configurable: true })
    input.dispatchEvent(new Event('change'))
    await flush()
    await flush()
    expect(document.getElementById('import-panel').hidden).toBe(true)
    expect(fm.getAllFavorites()).toHaveLength(before)
  })

  it('remove os indisponíveis e apaga a lista', () => {
    document.getElementById('remove-unavailable').click()
    expect(fm.isFavorite('rest-99')).toBe(false)
    expect(document.getElementById('unavailable-notice').hidden).toBe(true)

    vi.stubGlobal('confirm', () => true)
    const list = fm.getLists()[0]
    document.querySelector(`[data-view="${list.id}"]`).click()
    document.getElementById('delete-list').click()
    expect(fm.getLists()).toHaveLength(0)
    expect(fm.isFavorite('rest-1')).toBe(true)
    expect(document.getElementById('favorites-view-title').textContent).toBe('Todos os favoritos')
  })
})
