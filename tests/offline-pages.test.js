// Página offline: a lista mostra só as páginas guardadas neste aparelho; e os avisos do
// src/utils/pwa.js trazem sempre os seus estilos
import { describe, it, expect, beforeAll, vi } from 'vitest'

describe('marcarPaginasGuardadas', () => {
  let marcarPaginasGuardadas

  beforeAll(async () => {
    window.history.replaceState(null, '', '/en/offline.html')
    vi.stubGlobal('caches', {
      match: vi.fn(async (url) => (['/en/index.html', '/en/saude.html'].includes(new URL(url).pathname) ? {} : undefined))
    })
    ;({ marcarPaginasGuardadas } = await import('../src/utils/pwa.js'))
  })

  it('esconde as páginas que não estão na cache, na língua da página', async () => {
    document.body.innerHTML = `<ul id="cached-pages-list">
      <li><a href="index.html">Home</a></li>
      <li><a href="saude.html">Health</a></li>
      <li><a href="mapa.html">Map</a></li></ul>`
    await marcarPaginasGuardadas()
    const visible = [...document.querySelectorAll('li:not([hidden]) a')].map((a) => a.getAttribute('href'))
    expect(visible).toEqual(['index.html', 'saude.html'])
  })
})

describe('avisos (ligação restaurada, versão nova)', () => {
  let pwa

  beforeAll(async () => {
    pwa = await import('../src/utils/pwa.js')
  })

  // Os estilos só entravam com o aviso «sem rede»: sem ele, a barra da versão nova ficava
  // sem estilos no fim da página
  it('a barra da versão nova traz os estilos, mesmo sem ter havido aviso sem rede', () => {
    document.head.querySelector('#offline-notification-styles')?.remove()
    document.body.innerHTML = ''
    pwa.mostrarNotificacaoAtualizacao()
    const styles = document.getElementById('offline-notification-styles')
    expect(styles?.textContent).toContain('.update-notification {')
    const bar = document.querySelector('.update-notification')
    expect(bar.querySelector('button').textContent).toBe('Atualizar agora')
  })

  it('o aviso de ligação restaurada também, e os estilos só entram uma vez', () => {
    pwa.mostrarNotificacao('Ligação restaurada')
    pwa.mostrarNotificacao('Ligação restaurada')
    expect(document.querySelectorAll('#offline-notification-styles')).toHaveLength(1)
    expect(document.querySelectorAll('.notification-toast')).toHaveLength(2)
  })
})
