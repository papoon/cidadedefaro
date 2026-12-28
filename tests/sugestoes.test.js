import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import {
  TALLY_ORIGIN,
  TALLY_SCRIPT,
  pageLang,
  originPath,
  embedUrl,
  directUrl,
  tallyEvent,
  tallyMessage,
  blocksRedirect,
  IFRAME_SANDBOX,
  mountSuggestions
} from '../src/ui/sugestoes.js'

const FORMS = { pt: 'abcPT', en: 'abcEN' }

describe('pageLang', () => {
  afterEach(() => {
    delete document.documentElement.dataset.staticLang
    document.documentElement.lang = 'pt'
  })

  it('usa data-static-lang das páginas geradas', () => {
    document.documentElement.dataset.staticLang = 'en'
    expect(pageLang()).toBe('en')
  })

  it('senão usa o lang do <html>, e português para qualquer outro valor', () => {
    document.documentElement.lang = 'en'
    expect(pageLang()).toBe('en')
    document.documentElement.lang = 'en-GB'
    expect(pageLang()).toBe('en')
    document.documentElement.lang = 'fr'
    expect(pageLang()).toBe('pt')
  })
})

describe('originPath', () => {
  const base = 'https://faroformoso.pt/sugestoes.html'

  it('só o caminho de uma página deste site, sem query nem hash', () => {
    expect(originPath('https://faroformoso.pt/en/mapa.html?x=1#y', base)).toBe('/en/mapa.html')
  })

  it('vazio para outros sites, URLs estranhos ou sem referrer', () => {
    expect(originPath('https://exemplo.com/pagina', base)).toBe('')
    expect(originPath('javascript:alert(1)', base)).toBe('')
    expect(originPath('', base)).toBe('')
  })
})

describe('embedUrl / directUrl', () => {
  it('formulário da língua, transparente, sem título e com altura dinâmica', () => {
    const url = new URL(embedUrl('en', { origem: '/mapa.html', forms: FORMS }))
    expect(url.origin).toBe(TALLY_ORIGIN)
    expect(url.pathname).toBe('/embed/abcEN')
    expect(url.searchParams.get('transparentBackground')).toBe('1')
    expect(url.searchParams.get('hideTitle')).toBe('1')
    expect(url.searchParams.get('dynamicHeight')).toBe('1')
    expect(url.searchParams.get('lang')).toBe('en')
    expect(url.searchParams.get('origem')).toBe('/mapa.html')
  })

  it('sem origem não envia o campo; língua desconhecida usa o formulário PT', () => {
    const url = new URL(embedUrl('xx', { forms: FORMS }))
    expect(url.pathname).toBe('/embed/abcPT')
    expect(url.searchParams.has('origem')).toBe(false)
  })

  it('link direto para a página do formulário', () => {
    expect(directUrl('en', FORMS)).toBe('https://tally.so/r/abcEN')
  })
})

describe('tallyEvent', () => {
  const win = {}
  const msg = (data, origin = TALLY_ORIGIN, source = win) => ({ data, origin, source })

  it('lê o evento de uma mensagem do Tally', () => {
    expect(tallyEvent(msg(JSON.stringify({ event: 'Tally.FormSubmitted', payload: {} })), win)).toBe('Tally.FormSubmitted')
  })

  it('ignora outras origens, outras janelas e mensagens que não são do Tally', () => {
    const data = JSON.stringify({ event: 'Tally.FormSubmitted' })
    expect(tallyEvent(msg(data, 'https://evil.example'), win)).toBeNull()
    expect(tallyEvent(msg(data, TALLY_ORIGIN, {}), win)).toBeNull()
    expect(tallyEvent(msg(JSON.stringify({ event: 'Outro' })), win)).toBeNull()
    expect(tallyEvent(msg('não é json'), win)).toBeNull()
    expect(tallyEvent(msg({ event: 'Tally.FormSubmitted' }), win)).toBeNull()
  })
})

describe('blocksRedirect', () => {
  const base = 'https://faroformoso.pt/sugestoes.html'

  it('deixa redirecionar só para páginas deste site', () => {
    expect(blocksRedirect({ url: 'https://faroformoso.pt/obrigado.html' }, base)).toBe(false)
    expect(blocksRedirect({ url: 'https://phishing.example/login' }, base)).toBe(true)
    expect(blocksRedirect({ url: 'javascript:alert(1)' }, base)).toBe(true)
    expect(blocksRedirect({}, base)).toBe(true)
  })

  it('tallyMessage devolve o payload (objeto vazio se faltar)', () => {
    const win = {}
    const m = tallyMessage({ origin: TALLY_ORIGIN, source: win, data: JSON.stringify({ event: 'Tally.FormRedirect', payload: { url: 'x' } }) }, win)
    expect(m).toEqual({ event: 'Tally.FormRedirect', payload: { url: 'x' } })
    expect(tallyMessage({ origin: TALLY_ORIGIN, source: win, data: JSON.stringify({ event: 'Tally.FormLoaded' }) }, win).payload).toEqual({})
  })
})

describe('mountSuggestions', () => {
  let onLine

  beforeEach(() => {
    vi.useFakeTimers()
    onLine = vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(true)
    document.head.querySelectorAll('script').forEach((s) => s.remove())
    document.body.innerHTML = `
      <div id="sugestoes-form"></div>
      <div id="sugestoes-done" hidden><p id="sugestoes-status" tabindex="-1"></p></div>
      <div id="sugestoes-fallback" hidden><a id="sugestoes-direct-link" href="#">x</a></div>`
  })

  afterEach(() => {
    vi.useRealTimers()
    delete window.Tally
  })

  it('cria o iframe (sem src até o embed.js o carregar) e pede o embed.js do Tally', () => {
    mountSuggestions()
    const iframe = document.querySelector('#sugestoes-form iframe')
    expect(iframe.getAttribute('src')).toBeNull()
    expect(iframe.dataset.tallySrc).toMatch(/^https:\/\/tally\.so\/embed\//)
    expect(iframe.title).not.toBe('')
    expect(document.querySelector(`script[src="${TALLY_SCRIPT}"]`)).not.toBeNull()
    expect(document.getElementById('sugestoes-direct-link').href).toMatch(/^https:\/\/tally\.so\/r\//)
  })

  it('iframe em sandbox, sem poder navegar a página de topo', () => {
    mountSuggestions()
    const sandbox = document.querySelector('#sugestoes-form iframe').getAttribute('sandbox')
    expect(sandbox).toBe(IFRAME_SANDBOX)
    expect(sandbox).not.toMatch(/allow-top-navigation/)
  })

  it('o prazo do formulário só conta depois de o embed.js lhe dar src (carregamento preguiçoso)', async () => {
    window.Tally = { loadEmbeds: vi.fn() }
    mountSuggestions()
    await Promise.resolve()
    await Promise.resolve()
    expect(window.Tally.loadEmbeds).toHaveBeenCalled()
    vi.advanceTimersByTime(60000) // a pessoa ainda não desceu até ao formulário
    expect(document.getElementById('sugestoes-fallback').hidden).toBe(true)

    document.querySelector('#sugestoes-form iframe').setAttribute('src', 'about:blank')
    await Promise.resolve() // MutationObserver
    vi.advanceTimersByTime(16000)
    expect(document.getElementById('sugestoes-fallback').hidden).toBe(false)
  })

  it('se o formulário chegar depois do prazo, volta a aparecer', () => {
    mountSuggestions()
    vi.advanceTimersByTime(16000)
    const iframe = document.querySelector('#sugestoes-form iframe')
    window.dispatchEvent(new MessageEvent('message', {
      data: JSON.stringify({ event: 'Tally.FormLoaded' }), origin: TALLY_ORIGIN, source: iframe.contentWindow
    }))
    expect(document.getElementById('sugestoes-form').hidden).toBe(false)
    expect(document.getElementById('sugestoes-fallback').hidden).toBe(true)
  })

  it('trava redirecionamentos para fora do site antes de o embed.js os ver', () => {
    mountSuggestions()
    const iframe = document.querySelector('#sugestoes-form iframe')
    const later = vi.fn() // faz de listener do embed.js, registado depois do nosso
    window.addEventListener('message', later)
    const redirect = (url) => window.dispatchEvent(new MessageEvent('message', {
      data: JSON.stringify({ event: 'Tally.FormRedirect', payload: { url } }), origin: TALLY_ORIGIN, source: iframe.contentWindow
    }))
    redirect('https://phishing.example/login')
    expect(later).not.toHaveBeenCalled()
    redirect(new URL('favoritos.html', location.href).href)
    expect(later).toHaveBeenCalledTimes(1)
    window.removeEventListener('message', later)
  })

  it('sem rede mostra a alternativa em vez do formulário', () => {
    onLine.mockReturnValue(false)
    mountSuggestions()
    expect(document.querySelector('#sugestoes-form iframe')).toBeNull()
    expect(document.getElementById('sugestoes-form').hidden).toBe(true)
    expect(document.getElementById('sugestoes-fallback').hidden).toBe(false)
  })

  it('se o formulário não carregar a tempo, mostra a alternativa', () => {
    mountSuggestions()
    vi.advanceTimersByTime(16000)
    expect(document.getElementById('sugestoes-fallback').hidden).toBe(false)
  })

  it('troca a página de agradecimento do Tally pela confirmação do site', () => {
    mountSuggestions()
    const iframe = document.querySelector('#sugestoes-form iframe')
    const send = (event) => window.dispatchEvent(new MessageEvent('message', {
      data: JSON.stringify({ event }), origin: TALLY_ORIGIN, source: iframe.contentWindow
    }))
    send('Tally.FormLoaded')
    send('Tally.FormSubmitted')
    const status = document.getElementById('sugestoes-status')
    expect(document.getElementById('sugestoes-done').hidden).toBe(false)
    expect(status.textContent).not.toBe('')
    expect(document.activeElement).toBe(status)
    // a página de agradecimento do Tally (com a marca) sai: o iframe é retirado
    expect(document.querySelector('#sugestoes-form iframe')).toBeNull()
    expect(document.getElementById('sugestoes-form').hidden).toBe(true)
    // carregado: o timeout já não troca o formulário pela alternativa
    vi.advanceTimersByTime(16000)
    expect(document.getElementById('sugestoes-fallback').hidden).toBe(true)
  })
})
