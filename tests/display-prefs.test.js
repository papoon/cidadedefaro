// assets/js/display-prefs.js: as preferências de visualização aplicadas ao <html> no <head>
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const code = readFileSync(resolve(process.cwd(), 'assets/js/display-prefs.js'), 'utf8')
const root = document.documentElement

function run({ systemDark = false } = {}) {
  window.matchMedia = vi.fn(() => ({ matches: systemDark }))
  window.eval(code)
}

describe('display-prefs.js', () => {
  beforeEach(() => {
    localStorage.clear()
    root.className = ''
    root.style.fontSize = ''
  })

  it('sem nada guardado segue o modo do sistema', () => {
    run({ systemDark: true })
    expect(root.classList.contains('dark-mode')).toBe(true)
    root.className = ''
    run({ systemDark: false })
    expect(root.classList.contains('dark-mode')).toBe(false)
  })

  it('a escolha guardada vale mais do que o sistema', () => {
    localStorage.setItem('theme', 'light')
    run({ systemDark: true })
    expect(root.classList.contains('dark-mode')).toBe(false)
    localStorage.setItem('theme', 'dark')
    run()
    expect(root.classList.contains('dark-mode')).toBe(true)
  })

  it('aplica o alto contraste e o tamanho da letra, dentro dos limites do menu', () => {
    localStorage.setItem('accessibility-highContrast', 'true')
    localStorage.setItem('accessibility-fontSize', '130')
    run()
    expect(root.classList.contains('high-contrast')).toBe(true)
    expect(root.style.fontSize).toBe('130%')
    localStorage.setItem('accessibility-fontSize', '400')
    run()
    expect(root.style.fontSize).toBe('150%')
  })

  it('marca que o JS corre e o que o navegador suporta, para o cabeçalho guardar o espaço dos botões', () => {
    run()
    expect(root.classList.contains('js')).toBe(true)
    // O jsdom não tem reconhecimento de voz, Notification nem service worker
    expect(root.classList.contains('voice-nav-supported')).toBe(false)
    expect(root.classList.contains('notifications-unsupported')).toBe(true)

    root.className = ''
    window.webkitSpeechRecognition = function () {}
    window.Notification = function () {}
    Object.defineProperty(navigator, 'serviceWorker', { value: {}, configurable: true })
    try {
      run()
      expect(root.classList.contains('voice-nav-supported')).toBe(true)
      expect(root.classList.contains('notifications-unsupported')).toBe(false)
    } finally {
      delete window.webkitSpeechRecognition
      delete window.Notification
      delete navigator.serviceWorker
    }
  })

  it('100% não escreve nada no <html>', () => {
    localStorage.setItem('accessibility-fontSize', '100')
    run()
    expect(root.style.fontSize).toBe('')
  })
})
