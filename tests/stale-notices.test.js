import { describe, it, expect } from 'vitest'
import { markStaleBlocks } from '../src/ui/stale-notices.js'

const today = new Date(2026, 11, 22)

describe('markStaleBlocks', () => {
  it('avisa só nos blocos com mais de 180 dias, a seguir ao título', () => {
    document.body.innerHTML = `
      <section id="old" data-verified="2026-01-10"><h3>Antigo</h3><p>x</p></section>
      <section id="new" data-verified="2026-12-01"><h3>Recente</h3></section>
      <section id="limit" data-verified="2026-06-25"><h3>No limite</h3></section>`
    expect(markStaleBlocks(document, today)).toBe(1)
    const notice = document.querySelector('#old > h3 + .stale-notice')
    expect(notice.textContent).toContain('10 de janeiro de 2026')
    expect(notice.getAttribute('role')).toBe('note')
    expect(document.querySelector('#new .stale-notice, #limit .stale-notice')).toBeNull()
  })

  it('não repete o aviso e ignora datas inválidas', () => {
    document.body.innerHTML = '<section data-verified="2025-01-01"><p>sem título</p></section><section data-verified="ontem"></section>'
    expect(markStaleBlocks(document, today)).toBe(1)
    expect(markStaleBlocks(document, today)).toBe(0)
    expect(document.querySelectorAll('.stale-notice')).toHaveLength(1)
    expect(document.querySelector('section').firstElementChild.className).toBe('stale-notice')
  })
})
