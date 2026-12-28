import { describe, it, expect } from 'vitest'
import { badPhoneLinks, phonesWithoutLink, translatedContent, checkVerifiedDates, translationHtmlProblems, translationValueProblems, inlineScriptProblems, inlineHandlerProblems } from '../scripts/check-content.mjs'

describe('badPhoneLinks', () => {
  it.each(['tel:112', 'tel:1400', 'tel:116111', 'tel:289870870', 'tel:+351289870870', 'tel:+442071234567',
    'sms:3838', 'sms:+351912345678?body=Ajuda'])('aceita %s', (link) => {
    expect(badPhoneLinks(`<a href="${link}">x</a>`)).toEqual([])
  })

  it.each(['tel:289 870 870', 'tel:289-870-870', 'tel:28987087', 'tel:2898708700', 'tel:+35128987087', 'tel:+289870870 ',
    'tel:00351289870870', 'tel:', 'tel:abc', 'sms:38 38', 'tel:112?body=x'])('recusa "%s"', (link) => {
    expect(badPhoneLinks(`<a href="${link}">x</a>`)).toEqual([link])
  })

  it('apanha aspas simples, sem aspas, maiúsculas e valores de JSON', () => {
    expect(badPhoneLinks("<a href='tel:28 9'>x</a>")).toEqual(['tel:28 9'])
    expect(badPhoneLinks('<a href=tel:28-9>x</a>')).toEqual(['tel:28-9'])
    expect(badPhoneLinks('<a href="TEL:28 9">x</a>')).toEqual(['TEL:28 9'])
    expect(badPhoneLinks('tel:289 870 870')).toEqual(['tel:289 870 870'])
  })

  it('ignora comentários HTML e texto que não é um link', () => {
    expect(badPhoneLinks('<!-- <a href="tel:1 2">x</a> --><p>tel: 289 870 870</p>')).toEqual([])
  })

  it('em JavaScript ignora números montados em execução, mas não os escritos', () => {
    expect(badPhoneLinks("a.href = `tel:${n}`; b = 'tel:' + n", { js: true })).toEqual([])
    expect(badPhoneLinks("a.href = 'tel:289 870 870'", { js: true })).toEqual(['tel:289 870 870'])
  })
})

describe('phonesWithoutLink (no telemóvel, tocar no número liga)', () => {
  const numbers = (html) => phonesWithoutLink(html).map((p) => p.number)

  it.each([
    '<p>Ligue 289 870 870</p>',
    '<li>SNS 24: 808 24 24 24</li>',
    '<span>+351 289 870 870</span>',
    '<p>Tel. 289.870.870</p>',
    '<p>289&nbsp;870&nbsp;870</p>',
    'Câmara | 289 870 870',
    '<p>FAGAR · <strong>289 860 900</strong></p>',
    '<a href="https://www.fagar.pt">289 860 900</a>'
  ])('apanha %s', (html) => {
    expect(phonesWithoutLink(html)).toHaveLength(1)
  })

  it.each([
    '<a href="tel:289870870" class="phone-link" translate="no">289 870 870</a>',
    "<a class='phone-link' href='tel:808242424'><span>SNS 24</span> <span class=\"num\">808 24 24 24</span></a>",
    'Ligue <a href="tel:112">112</a> ou 112',
    '<p>Código postal 8000-241 Faro, NIF 1 234 567 89</p>',
    '<p>1 234 567 €, 0,289870870, 2026-12-21</p>',
    '<!-- 289 870 870 --><script>const n = "289 870 870"</script><style>/* 289 870 870 */</style>',
    '<meta name="description" content="Ligue 289 870 870">'
  ])('não apanha %s', (html) => {
    expect(phonesWithoutLink(html)).toEqual([])
  })

  it('o texto depois de um link tel: volta a contar', () => {
    expect(numbers('<a href="tel:289870870">289 870 870</a> ou 289 870 871')).toEqual(['289 870 871'])
  })

  it('dá o número como está escrito e a linha', () => {
    expect(phonesWithoutLink('<ul>\n<li>a</li>\n<li>Táxis: 289&nbsp;895 795</li>\n</ul>')).toEqual([{ number: '289 895 795', line: 3 }])
  })

  it('um "<" que não abre uma etiqueta não esconde o resto do texto', () => {
    expect(numbers('<p>a < b, ligue 289 870 870</p>')).toEqual(['289 870 870'])
    expect(numbers('<p>a <b, ligue 289 870 870</p>')).toEqual(['289 870 870'])
  })
})

describe('translatedContent (traduções que entram como conteúdo)', () => {
  it('ignora atributos traduzidos e diz se o elemento está num link tel:', () => {
    const html = [
      '<meta name="description" content="x" data-i18n="meta.x" data-i18n-attr="content">',
      '<p data-i18n="a.p">x</p>',
      '<span data-i18n="a.span">x</span>',
      '<span data-i18n="a.html" data-i18n-html="true">x</span>',
      '<a href="tel:112" data-i18n="a.call">Ligar</a>',
      '<a href="tel:1400"><span data-i18n="a.inside">Linha 1400</span></a>',
      '<a href="https://x.pt"><span data-i18n="a.web">x</span></a>'
    ].join('\n')
    expect(translatedContent(html)).toEqual([
      { key: 'a.p', markup: true, inTelLink: false, line: 2 },
      { key: 'a.span', markup: false, inTelLink: false, line: 3 },
      { key: 'a.html', markup: true, inTelLink: false, line: 4 },
      { key: 'a.call', markup: true, inTelLink: true, line: 5 },
      { key: 'a.inside', markup: false, inTelLink: true, line: 6 },
      { key: 'a.web', markup: false, inTelLink: false, line: 7 }
    ])
  })
})

describe('checkVerifiedDates', () => {
  const block = (date) => `<p class="verified" data-verified="${date}">x</p>`

  it('avisa só acima de 180 dias', () => {
    expect(checkVerifiedDates(block('2026-12-01'), '2027-05-30')).toEqual({ errors: [], warnings: [] }) // 180
    const { errors, warnings } = checkVerifiedDates(block('2026-12-01'), '2027-05-31') // 181
    expect(errors).toEqual([])
    expect(warnings).toHaveLength(1)
    expect(warnings[0]).toContain('181 dias')
  })

  it('verifica todos os blocos da página', () => {
    expect(checkVerifiedDates(block('2026-01-01') + block('2026-12-01') + block('2026-02-01'), '2026-12-21').warnings).toHaveLength(2)
  })

  it('data inválida ou vazia é erro; no futuro é aviso', () => {
    expect(checkVerifiedDates(block('2026-02-30'), '2026-12-21').errors).toHaveLength(1)
    expect(checkVerifiedDates('<p data-verified>x</p>', '2026-12-21').errors).toHaveLength(1)
    expect(checkVerifiedDates(block('2062-12-01'), '2026-12-21').warnings[0]).toContain('futuro')
  })
})

describe('translationHtmlProblems (as traduções entram com innerHTML)', () => {
  it.each([
    'Texto simples, com < 5 km & mais',
    '<strong>Importante:</strong> ligue <em>já</em>',
    'Escreva para <a href="mailto:info@faroformoso.pt">info@faroformoso.pt</a>',
    'Ver <a href="https://www.cnpd.pt" target="_blank" rel="noopener noreferrer">CNPD</a>',
    'Leia a <a href="politica-privacidade.html#direitos">política</a>',
    'SNS 24 (<a href="tel:808242424">808 24 24 24</a>) ou <a href="tel:112">112</a>',
    'Ligue <a href="tel:+351289870870">+351 289 870 870</a>'
  ])('aceita %s', (text) => {
    expect(translationHtmlProblems(text)).toEqual([])
  })

  it.each([
    ['<img src=x onerror=alert(1)>', /<img> não permitido/],
    ['<svg/onload=alert(1)>', /<svg> não permitido/],
    ['<script>alert(1)</script>', /<script> não permitido/],
    ['<strong onclick="alert(1)">x</strong>', /"onclick" não permitido/],
    ['<em style="color:red">x</em>', /"style" não permitido/],
    ['<a href="javascript:alert(1)">x</a>', /href .* não permitido/],
    ['<a href="&#106;avascript:alert(1)">x</a>', /href .* não permitido/],
    ['<a href="//faroformoso.example/">x</a>', /href .* não permitido/],
    ['<a href="http://exemplo.pt">x</a>', /href .* não permitido/],
    ['<a href="mailto:a@b.pt?bcc=c@d.pt">x</a>', /href .* não permitido/],
    ['<a href="tel:289 870 870">x</a>', /href .* não permitido/],
    ['<a href="tel:28987087">x</a>', /href .* não permitido/],
    ['<a href="TEL:112">x</a>', /href .* não permitido/],
    ['<a href="tel:112" class="phone-link">112</a>', /"class" não permitido/],
    ['<a href="x.html" target="_top">x</a>', /target "_top" não permitido/],
    ['<a href="x.html" rel="opener">x</a>', /rel "opener" não permitido/],
    ['a <!-- comentário --> b', /marcação inválida/]
  ])('recusa %s', (text, problema) => {
    const problems = translationHtmlProblems(text)
    expect(problems.length).toBeGreaterThan(0)
    expect(problems.join('\n')).toMatch(problema)
  })
})

describe('inlineScriptProblems (CSP script-src \'self\')', () => {
  const csp = (scriptSrc) => `<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src ${scriptSrc}; img-src 'self' data:">`

  it('página com CSP só \'self\', módulos externos e JSON-LD: sem problemas', () => {
    const html = `<head>${csp("'self'")}<script type="application/ld+json">{"@type":"WebSite"}</script></head>
      <body><script type="module" src="src/ui/x.js"></script><!-- <script>antigo()</script> --></body>`
    expect(inlineScriptProblems(html, { requireCsp: true })).toEqual([])
  })

  it('apanha scripts inline, atributos on*= e URLs javascript:', () => {
    const problems = inlineScriptProblems(`<script>alert(1)</script><button type="button" onclick="go()">x</button>
      <img/src="x"/onerror=alert(1)><a href=" java&#x09;script:alert(1)">y</a><form action="javascript:x()"></form>`)
    expect(problems).toHaveLength(5)
    expect(problems.join('\n')).toMatch(/<script> inline/)
    expect(problems.join('\n')).toMatch(/onclick=/)
    expect(problems.join('\n')).toMatch(/onerror=/)
  })

  it('com requireCsp: exige a CSP e recusa fontes inseguras em script-src', () => {
    expect(inlineScriptProblems('<p>x</p>', { requireCsp: true })).toEqual(['sem <meta http-equiv="Content-Security-Policy">'])
    expect(inlineScriptProblems(csp("'self' 'unsafe-inline'"), { requireCsp: true })[0]).toMatch(/'unsafe-inline'/)
    expect(inlineScriptProblems(csp("'self' 'unsafe-eval' https:"), { requireCsp: true })[0]).toMatch(/'unsafe-eval' https:/)
    expect(inlineScriptProblems(csp("'self'"), { requireCsp: false })).toEqual([])
    expect(inlineScriptProblems('<p>parcial sem head</p>')).toEqual([]) // partials não precisam de CSP própria
  })

  it('atributos que só parecem handlers não contam', () => {
    expect(inlineScriptProblems(`${csp("'self'")}<p data-i18n="onde_ir" title="onde=aqui">x</p>`, { requireCsp: true })).toEqual([])
  })
})

describe('inlineHandlerProblems (modelos HTML em JavaScript)', () => {
  it('apanha on*= em modelos, setAttribute de handlers e URLs javascript:', () => {
    const problems = inlineHandlerProblems([
      'el.innerHTML = `<button onclick="go()">x</button>`',
      "b.setAttribute('onclick', 'x()')",
      "a.href = 'javascript:void(0)'"
    ].join('\n'))
    expect(problems).toHaveLength(3)
    expect(problems[0]).toMatch(/^linha 1: atributo on\*=/)
    expect(problems[1]).toMatch(/^linha 2: setAttribute/)
    expect(problems[2]).toMatch(/^linha 3: URL javascript:/)
  })

  it('apanha on*= numa etiqueta repartida por várias linhas', () => {
    const problems = inlineHandlerProblems([
      'el.innerHTML = `',
      '  <button class="x"',
      '          onclick="go()">ok</button>`'
    ].join('\n'))
    expect(problems).toEqual(['linha 3: atributo on*= num modelo HTML: onclick="go()">ok</button>`'])
  })

  it('aceita addEventListener, propriedades e comentários', () => {
    expect(inlineHandlerProblems([
      "button.addEventListener('click', go)",
      'img.onload = () => {}',
      '// Um "javascript:" num ficheiro de dados nunca chega a ser uma ligação',
      ' * <button onclick="x"> num comentário de bloco',
      'if (a < b && onda) return',
      'for (let i = 0; i <n; i++) {',
      '  const onload = 1',
      '}'
    ].join('\n'))).toEqual([])
  })
})

describe('translationValueProblems (valores de pt.json/en.json)', () => {
  it('aceita strings válidas e aplica as regras de marcação', () => {
    expect(translationValueProblems('Ligue <strong>112</strong>')).toEqual([])
    expect(translationValueProblems('<img src=x>').join('\n')).toMatch(/<img> não permitido/)
  })

  it.each([
    ['array', ['<meta http-equiv="refresh" content="0;url=https://evil.example/">']],
    ['array vazio', []],
    ['number', 3],
    ['boolean', true],
    ['null', null]
  ])('recusa %s', (kind, value) => {
    const problems = translationValueProblems(value)
    expect(problems).toHaveLength(1)
    expect(problems[0]).toMatch(new RegExp(`tipo ${kind.split(' ')[0]} não permitido`))
  })
})
