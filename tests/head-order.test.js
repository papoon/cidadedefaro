// scripts/head-order.mjs: o build põe assets/js/display-prefs.js no fim do <head>, depois das
// folhas de estilo que o Vite injeta, para o CSS não esperar pelo script
import { describe, it, expect } from 'vitest'
import { displayPrefsAfterStylesheets } from '../scripts/head-order.mjs'

const page = (tag) => `<!DOCTYPE html>
<html lang="pt-PT">
<head>
    <meta charset="UTF-8">
    ${tag}
    <meta name="description" content="x">
  <script type="module" crossorigin src="./assets/index-abc.js"></script>
  <link rel="stylesheet" crossorigin href="./assets/main-abc.css">
</head>
<body><main></main></body>
</html>`

describe('displayPrefsAfterStylesheets', () => {
  it('passa o script para o fim do <head>, depois das folhas de estilo', () => {
    const out = displayPrefsAfterStylesheets(page('<script src="assets/js/display-prefs.js"></script>'))
    const head = out.slice(0, out.indexOf('</head>'))
    expect(head.match(/display-prefs\.js/g)).toHaveLength(1)
    expect(head.indexOf('display-prefs.js')).toBeGreaterThan(head.indexOf('main-abc.css'))
    expect(head.trimEnd().endsWith('<script src="assets/js/display-prefs.js"></script>')).toBe(true)
    expect(out).toContain('<meta charset="UTF-8">\n    <meta name="description"')
  })

  it('aceita o atributo vite-ignore e caminhos relativos', () => {
    const out = displayPrefsAfterStylesheets(page('<script src="../assets/js/display-prefs.js" vite-ignore></script>'))
    const head = out.slice(0, out.indexOf('</head>'))
    expect(head.indexOf('display-prefs.js')).toBeGreaterThan(head.indexOf('main-abc.css'))
  })

  it('sem o script, ou com ele fora do <head>, não muda nada', () => {
    const none = page('')
    expect(displayPrefsAfterStylesheets(none)).toBe(none)
    const inBody = none.replace('<main></main>', '<main></main><script src="assets/js/display-prefs.js"></script>')
    expect(displayPrefsAfterStylesheets(inBody)).toBe(inBody)
  })
})
