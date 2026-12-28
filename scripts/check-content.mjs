// check-content.mjs - Regras de conteúdo usadas por scripts/check-site.mjs.
// Funções puras (recebem texto, devolvem problemas), para se poderem testar com data simulada.

import { daysSince, isStale, VERIFIED_MAX_DAYS } from '../src/utils/stale.js';
import { isDialable } from '../src/utils/sanitize.js';

export { VERIFIED_MAX_DAYS };

const withoutComments = (text) => text.replace(/<!--[\s\S]*?-->/g, '');

/**
 * Número utilizável num link: só dígitos, com "+" opcional no início.
 * Aceita números curtos (112, 1400, 116111), nacionais (9 dígitos) e internacionais (+351…).
 * A mesma regra que o site usa para criar links a partir dos dados (telHref em src/utils/sanitize.js).
 */
export const isValidPhone = isDialable;

/**
 * Links tel:/sms: mal formados
 * @param {string} text - HTML, um valor de JSON ou código JavaScript
 * @param {{ js?: boolean }} [options] - Em JavaScript, ignora números montados em execução
 * @returns {string[]} Os links errados, como estão escritos
 */
export function badPhoneLinks(text, { js = false } = {}) {
    const bad = [];
    // Entre aspas (href="tel:…", 'tel:…'), sem aspas (href=tel:…) ou o valor inteiro (JSON)
    const pattern = /(["'`])\s*((?:tel|sms):(?:(?!\1)[\s\S])*)\1|\bhref=((?:tel|sms):[^\s"'>]*)|^((?:tel|sms):.*)$/gi;
    for (const match of (js ? text : withoutComments(text)).matchAll(pattern)) {
        const link = match[2] ?? match[3] ?? match[4];
        const scheme = link.slice(0, 3).toLowerCase();
        let number = link.slice(4);
        if (js && (number === '' || number.includes('${'))) continue;
        // sms:3838?body=texto é válido
        if (scheme === 'sms') number = number.replace(/\?&?body=[\s\S]*$/i, '');
        if (!isValidPhone(number)) bad.push(link);
    }
    return bad;
}

/**
 * Problemas nas datas data-verified="AAAA-MM-DD"
 * @param {string} html
 * @param {Date|string} [today]
 * @returns {{ errors: string[], warnings: string[] }}
 */
export function checkVerifiedDates(html, today = new Date()) {
    const errors = [];
    const warnings = [];
    for (const match of withoutComments(html).matchAll(/\sdata-verified(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?(?=[\s/>])/g)) {
        const date = match[1] ?? match[2] ?? match[3] ?? '';
        const age = daysSince(date, today);
        if (age === null) errors.push(`data-verified="${date}" não é uma data AAAA-MM-DD`);
        else if (age < 0) warnings.push(`data-verified="${date}" está no futuro`);
        else if (isStale(date, today, VERIFIED_MAX_DAYS)) {
            warnings.push(`data-verified="${date}" tem ${age} dias (máximo ${VERIFIED_MAX_DAYS}): confirmar os dados e atualizar a data`);
        }
    }
    return { errors, warnings };
}

// ---------- HTML: elementos, atributos e CSP ----------

/** Etiquetas de abertura/fecho, com valores entre aspas que podem conter < ou >. */
const TAG = /<(\/?)([a-zA-Z][\w-]*)((?:[^<>"']|"[^"]*"|'[^']*')*)>/y;
// Como no browser, "/" também separa atributos (<svg/onload=…>)
const ATTR = /[\s\/]*([^\s"'<>\/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/y;

/** Atributos de uma etiqueta: [[nome, valor]], e o texto que não se percebeu (se houver). */
function parseAttributes(rest) {
    const attrs = [];
    let pos = 0;
    const body = rest.replace(/\s*\/\s*$/, ''); // <br />
    while (pos < body.length) {
        if (!/\S/.test(body.slice(pos))) break;
        ATTR.lastIndex = pos;
        const m = ATTR.exec(body);
        if (!m || m[0].length === 0) return { attrs, leftover: body.slice(pos).trim() };
        attrs.push([m[1].toLowerCase(), m[2] ?? m[3] ?? m[4] ?? '']);
        pos = ATTR.lastIndex;
    }
    return { attrs, leftover: '' };
}

/** Cada etiqueta de um texto HTML: { closing, name, attrs, leftover, raw } ou { invalid, raw }. */
function* tagsOf(text) {
    for (const m of text.matchAll(/<(?=[a-zA-Z\/!?])/g)) {
        TAG.lastIndex = m.index;
        const t = TAG.exec(text);
        if (!t) {
            yield { invalid: true, raw: text.slice(m.index, m.index + 40) };
            continue;
        }
        yield { closing: t[1] === '/', name: t[2].toLowerCase(), ...parseAttributes(t[3]), raw: t[0] };
    }
}

const short = (s) => (s.length > 80 ? `${s.slice(0, 77)}…` : s);

/** Entidades que o parser de HTML descodifica num atributo (&#106;avascript&colon; = javascript:). */
const codePoint = (n) => (n <= 0x10ffff ? String.fromCodePoint(n) : '\ufffd');
const decodeEntities = (value) => value
    .replace(/&#x([0-9a-f]+);?/gi, (_, hex) => codePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);?/g, (_, dec) => codePoint(Number(dec)))
    .replace(/&colon;/gi, ':').replace(/&tab;/gi, '\t').replace(/&newline;/gi, '\n');

/** URL que executa código num href/src (o browser ignora espaços antes e tabs/quebras de linha no meio). */
const isScriptUrl = (value) => /^[\x00-\x20]*(?:javascript|vbscript):/i.test(decodeEntities(value).replace(/[\t\n\r]/g, ''));

// Traduções: entram com innerHTML (src/intl/apply-translations.js), por isso só esta marcação passa
const TRANSLATION_TAGS = { strong: new Set(), em: new Set(), a: new Set(['href', 'target', 'rel']) };
const SAFE_TRANSLATION_HREF = /^(?:https:\/\/[^\s"'<>`]+|mailto:[^\s"'<>`?&%]+|(?!\/\/)[\w.\/-]*(?:#[\w-]+)?)$/i;
const isSafeTranslationHref = (value) => SAFE_TRANSLATION_HREF.test(value) || (value.startsWith('tel:') && isDialable(value.slice(4)));
const SAFE_REL = /^(?:noopener|noreferrer|nofollow|external)(?:\s+(?:noopener|noreferrer|nofollow|external))*$/;

/**
 * Marcação não permitida numa tradução. Só <strong>, <em> e <a> (href https:, mailto:, tel: ou uma página do
 * site; target="_blank"; rel noopener/noreferrer). Nada de <img>, <script>, on*, style, javascript:…
 * @param {string} text - valor de pt.json/en.json
 * @returns {string[]} um texto por problema
 */
export function translationHtmlProblems(text) {
    const problems = [];
    for (const tag of tagsOf(String(text))) {
        if (tag.invalid) {
            problems.push(`marcação inválida ou não permitida: "${short(tag.raw)}"`);
            continue;
        }
        if (!Object.hasOwn(TRANSLATION_TAGS, tag.name)) {
            problems.push(`elemento <${tag.name}> não permitido (só <strong>, <em> e <a>)`);
            continue;
        }
        if (tag.leftover) problems.push(`${short(tag.raw)}: atributo mal formado "${short(tag.leftover)}"`);
        if (tag.closing) {
            if (tag.attrs.length) problems.push(`${short(tag.raw)}: etiqueta de fecho com atributos`);
            continue;
        }
        const allowed = TRANSLATION_TAGS[tag.name];
        for (const [name, value] of tag.attrs) {
            if (!allowed.has(name)) problems.push(`${short(tag.raw)}: atributo "${name}" não permitido`);
            else if (name === 'href' && !isSafeTranslationHref(value)) problems.push(`${short(tag.raw)}: href "${short(value)}" não permitido (só https:, mailto:, tel: ou páginas do site)`);
            else if (name === 'target' && value !== '_blank') problems.push(`${short(tag.raw)}: target "${value}" não permitido (só _blank)`);
            else if (name === 'rel' && !SAFE_REL.test(value)) problems.push(`${short(tag.raw)}: rel "${value}" não permitido`);
        }
    }
    return problems;
}

/**
 * Problemas de um valor final de pt.json/en.json. Só strings: um array ou número também chegava ao
 * innerHTML (convertido em texto) sem passar por translationHtmlProblems.
 * @param {unknown} value
 * @returns {string[]}
 */
export function translationValueProblems(value) {
    if (typeof value !== 'string') {
        const kind = Array.isArray(value) ? 'array' : value === null ? 'null' : typeof value;
        return [`valor do tipo ${kind} não permitido (só strings; agrupar com objetos)`];
    }
    return translationHtmlProblems(value);
}

// ---------- telefones sem link ----------

/**
 * Texto e etiquetas de um HTML, por ordem: { text, index } ou { tag, index }. Ignora comentários e o
 * conteúdo de <script>/<style>; um "<" que não abre uma etiqueta fica no texto. index é a posição no
 * HTML original (para o número da linha).
 */
function* htmlTokens(html) {
    const src = html.replace(/<!--[\s\S]*?-->/g, (c) => c.replace(/[^\n]/g, ' '));
    const lt = /<(?=[a-zA-Z\/])/g;
    let textStart = 0;
    let search = 0;
    for (;;) {
        lt.lastIndex = search;
        const m = lt.exec(src);
        if (!m) break;
        TAG.lastIndex = m.index;
        const t = TAG.exec(src);
        if (!t) {
            search = m.index + 1;
            continue;
        }
        if (m.index > textStart) yield { text: src.slice(textStart, m.index), index: textStart };
        const tag = { closing: t[1] === '/', name: t[2].toLowerCase(), ...parseAttributes(t[3]), raw: t[0] };
        yield { tag, index: m.index };
        textStart = search = m.index + t[0].length;
        if (!tag.closing && (tag.name === 'script' || tag.name === 'style')) {
            const end = src.toLowerCase().indexOf(`</${tag.name}`, search);
            textStart = search = end === -1 ? src.length : end;
        }
    }
    if (textStart < src.length) yield { text: src.slice(textStart), index: textStart };
}

const lineAt = (text, index) => text.slice(0, index).split('\n').length;
const isTelLink = (tag) => tag.name === 'a' && !tag.closing && /^\s*tel:/i.test(new Map(tag.attrs).get('href') ?? '');

// Número português de 9 dígitos (fixo, móvel, 800/808), com ou sem +351, separado por espaços ou pontos.
// Os números curtos (112, 144, 1400) não se distinguem de outros números: esses não se verificam.
const SEP = '(?:[\\s.]|&nbsp;|&#160;)';
const PHONE_IN_TEXT = new RegExp(`(?<![\\d+\\-/.,])(?:\\+351${SEP}?)?[2-9]\\d{2}(?:${SEP}?\\d){6}(?![\\d\\-])`, 'g');

/**
 * Números de telefone escritos fora de um link tel:. Num telemóvel, tocar no número tem de abrir a
 * chamada: <a href="tel:289870870" class="phone-link" translate="no">289 870 870</a>.
 * @param {string} html - uma página, um partial ou um valor de pt.json/en.json
 * @returns {{ number: string, line: number }[]}
 */
export function phonesWithoutLink(html) {
    const text = String(html);
    const found = [];
    let inTelLink = false;
    for (const token of htmlTokens(text)) {
        if (token.tag) {
            if (token.tag.name === 'a') inTelLink = isTelLink(token.tag);
            continue;
        }
        if (inTelLink) continue;
        for (const m of token.text.matchAll(PHONE_IN_TEXT)) {
            found.push({ number: m[0].replace(/&nbsp;|&#160;/g, ' '), line: lineAt(text, token.index + m.index) });
        }
    }
    return found;
}

/**
 * Elementos cujo conteúdo vem de uma tradução (data-i18n sem data-i18n-attr), como os trata
 * src/intl/apply-translations.js. inTelLink: o elemento é ou está dentro de um link tel:.
 * markup: a tradução entra como HTML (innerHTML); num <span> sem data-i18n-html="true" entra como
 * texto, e um <a> ou <strong> da tradução aparecia escrito na página.
 * @param {string} html
 * @returns {{ key: string, markup: boolean, inTelLink: boolean, line: number }[]}
 */
export function translatedContent(html) {
    const text = String(html);
    const found = [];
    let inTelLink = false;
    for (const token of htmlTokens(text)) {
        const { tag } = token;
        if (!tag) continue;
        if (tag.name === 'a') inTelLink = isTelLink(tag);
        if (tag.closing) continue;
        const attrs = new Map(tag.attrs);
        const key = attrs.get('data-i18n');
        if (!key || attrs.has('data-i18n-attr')) continue;
        const markup = attrs.get('data-i18n-html') === 'true' || tag.name !== 'span';
        found.push({ key, markup, inTelLink, line: lineAt(text, token.index) });
    }
    return found;
}

/** Diretivas de uma CSP: Map nome -> [valores]. */
function cspDirectives(policy) {
    const map = new Map();
    for (const part of policy.split(';')) {
        const [name, ...values] = part.trim().split(/\s+/);
        if (name && !map.has(name.toLowerCase())) map.set(name.toLowerCase(), values);
    }
    return map;
}

const UNSAFE_SCRIPT_SOURCES = new Set(["'unsafe-inline'", "'unsafe-eval'", "'unsafe-hashes'", '*', 'data:', 'http:', 'https:']);

/**
 * Scripts inline, handlers on* e URLs javascript: num ficheiro HTML (a CSP das páginas só aceita
 * script-src 'self': tudo isto seria bloqueado no browser). Com requireCsp, exige também a CSP
 * em <meta http-equiv> sem fontes inseguras em script-src.
 * @param {string} html
 * @param {{ requireCsp?: boolean }} [options]
 * @returns {string[]}
 */
export function inlineScriptProblems(html, { requireCsp = false } = {}) {
    const problems = [];
    let csp = null;
    for (const tag of tagsOf(withoutComments(html))) {
        if (tag.invalid || tag.closing) continue;
        const attrs = new Map(tag.attrs);
        if (tag.name === 'script' && !attrs.has('src') && (attrs.get('type') || '').toLowerCase() !== 'application/ld+json') {
            problems.push(`<script> inline (passar para um módulo em src/ e usar <script type="module" src="…">): ${short(tag.raw)}`);
        }
        for (const [name, value] of tag.attrs) {
            if (/^on[a-z]+$/.test(name)) problems.push(`atributo ${name}= (usar addEventListener num módulo): ${short(tag.raw)}`);
            if (['href', 'src', 'action', 'formaction', 'xlink:href'].includes(name) && isScriptUrl(value)) {
                problems.push(`URL "${short(value)}" executa código: ${short(tag.raw)}`);
            }
        }
        if (tag.name === 'meta' && (attrs.get('http-equiv') || '').toLowerCase() === 'content-security-policy') {
            csp = attrs.get('content') || '';
        }
    }
    if (requireCsp) {
        if (csp === null) {
            problems.push('sem <meta http-equiv="Content-Security-Policy">');
        } else {
            const directives = cspDirectives(csp);
            const scriptSrc = directives.get('script-src') ?? directives.get('default-src');
            if (!scriptSrc) problems.push('CSP sem script-src nem default-src');
            else {
                const unsafe = scriptSrc.filter((v) => UNSAFE_SCRIPT_SOURCES.has(v.toLowerCase()));
                if (unsafe.length) problems.push(`CSP script-src com ${unsafe.join(' ')} (só 'self')`);
            }
        }
    }
    return problems;
}

/**
 * Handlers inline e URLs javascript: criados em JavaScript (modelos HTML em strings, setAttribute('on…')).
 * A CSP bloqueia-os; usar addEventListener e validar URLs (src/utils/sanitize.js).
 * @param {string} source - código de um ficheiro .js
 * @returns {string[]}
 */
export function inlineHandlerProblems(source) {
    const problems = [];
    // Linhas de comentário ficam vazias (mantém a numeração)
    const lines = source.split('\n').map((line) => (/^\s*(?:\/\/|\/\*|\*)/.test(line) ? '' : line));
    const handlerLines = new Set();
    lines.forEach((line, i) => {
        const where = `linha ${i + 1}`;
        if (/<[a-zA-Z][^<>\n]*\son[a-z]+\s*=/.test(line)) {
            handlerLines.add(i);
            problems.push(`${where}: atributo on*= num modelo HTML: ${short(line.trim())}`);
        }
        if (/\.setAttribute\(\s*['"`]on[a-z]+['"`]/i.test(line)) problems.push(`${where}: setAttribute de um handler on*: ${short(line.trim())}`);
        if (/['"`]\s*javascript:/i.test(line)) problems.push(`${where}: URL javascript: ${short(line.trim())}`);
    });
    // Etiqueta repartida por várias linhas (<button …\n onclick="…">): aqui o valor tem de vir entre aspas,
    // para não confundir com código como `i <n; … onfoo = x`
    const code = lines.join('\n');
    for (const m of code.matchAll(/<[a-zA-Z][\w-]*\s[^<>;{}]*?\son[a-z]+\s*=\s*\\?["']/g)) {
        const i = code.slice(0, m.index + m[0].length).split('\n').length - 1;
        if (handlerLines.has(i)) continue;
        handlerLines.add(i);
        problems.push(`linha ${i + 1}: atributo on*= num modelo HTML: ${short(lines[i].trim())}`);
    }
    return problems;
}
