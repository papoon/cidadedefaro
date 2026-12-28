#!/usr/bin/env node
// check-site.mjs — Verificações de consistência do site (sem dependências).
//
// Erros (falham o CI):
//   - chaves presentes só em pt.json ou só em en.json
//   - chaves data-i18n / data-i18n2 usadas em HTML que não existem nos JSON
//   - páginas em htmlPages (scripts/pages.mjs) sem entrada em sitemap.xml ou sem link na
//     navegação/rodapé
//   - sw.js: as páginas essenciais (SW_CORE) no precache nas duas línguas, e nenhuma página
//     listada que já não exista (as outras ficam na cache quando são visitadas)
//   - versões inglesas (/en/, geradas por scripts/build-en.mjs): URL /en/ no sitemap com
//     alternates recíprocos, hreflang pt/en/x-default no <head> e metadados traduzíveis
//     (data-i18n)
//   - links tel:/sms: mal formados em HTML, traduções, dados ou src/
//   - telefones de 9 dígitos sem link tel: no HTML ou nas traduções que entram como conteúdo
//     (fora de um link tel:); <span data-i18n> sem data-i18n-html="true" com marcação na tradução
//   - data-verified com uma data inválida
//   - segurança (scripts/check-content.mjs): a CSP de cada página só pode ter script-src 'self';
//     nada de <script> inline, atributos on*= nem URLs javascript: em HTML ou em modelos HTML em
//     src/; nas traduções (entram com innerHTML) só <strong>, <em> e <a href> https:/mailto:/tel:/páginas
// Avisos (não falham):
//   - data-verified (HTML) ou "verified" (assets/data/*.json) com mais de 180 dias (listados sempre)
//   - valores idênticos em PT e EN (possível tradução esquecida)
//
// Uso: node scripts/check-site.mjs [--warnings]   (--warnings lista também os avisos de tradução)

import { readFileSync, readdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { htmlPages, NO_EN, SITE_URL } from './pages.mjs';
import { badPhoneLinks, phonesWithoutLink, translatedContent, checkVerifiedDates, translationValueProblems, inlineScriptProblems, inlineHandlerProblems } from './check-content.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(resolve(ROOT, p), 'utf8');

const errors = [];
const warnings = [];
const dateWarnings = []; // sempre listados: pedem uma ação

// Páginas que, de propósito, não aparecem em todos os sítios.
// favoritos.html é pessoal (localStorage) e não tem valor para indexação; 404.html é a página
// que o GitHub Pages mostra para endereços que não existem.
const NOT_IN_SITEMAP = new Set(['offline.html', 'demo-alertas.html', 'favoritos.html', '404.html']);
const NOT_IN_NAV = new Set(['offline.html', 'demo-alertas.html', '404.html']);
// O service worker só guarda na instalação estas páginas, em PT e em ./en/ (as de saúde têm os
// números de emergência); as outras ficam na cache quando são abertas.
const SW_CORE = ['index.html', 'offline.html', 'saude.html', 'saude-onde-ir-agora.html'];

// Valores que são legitimamente iguais em PT e EN (nomes próprios, siglas, números, etc.).
const SAME_VALUE_OK = /^[\d\s+()€.,:%/–-]*$|^(Faro Formoso|Email|E-mail|SNS 24|112|OK|Wi-Fi|PWA|GitHub|OpenStreetMap|Leaflet)$/i;

// ---------- i18n ----------
function flatten(obj, prefix = '', out = new Map()) {
    for (const [k, v] of Object.entries(obj)) {
        const key = prefix ? `${prefix}.${k}` : k;
        if (v && typeof v === 'object' && !Array.isArray(v)) flatten(v, key, out);
        else out.set(key, v);
    }
    return out;
}

const pt = flatten(JSON.parse(read('assets/lang/pt.json')));
const en = flatten(JSON.parse(read('assets/lang/en.json')));

for (const key of pt.keys()) if (!en.has(key)) errors.push(`i18n: "${key}" existe em pt.json mas não em en.json`);
for (const key of en.keys()) if (!pt.has(key)) errors.push(`i18n: "${key}" existe em en.json mas não em pt.json`);

for (const [key, value] of pt) {
    if (typeof value !== 'string' || en.get(key) !== value) continue;
    if (value.trim().length < 4 || SAME_VALUE_OK.test(value.trim())) continue;
    warnings.push(`i18n: "${key}" tem o mesmo valor em PT e EN ("${value.slice(0, 60)}")`);
}

const htmlFiles = [
    ...readdirSync(ROOT).filter((f) => f.endsWith('.html')),
    ...readdirSync(resolve(ROOT, 'src/partials')).filter((f) => f.endsWith('.html')).map((f) => `src/partials/${f}`)
];

const usedKeys = new Map(); // key -> ficheiro onde foi visto
for (const file of htmlFiles) {
    const html = read(file);
    for (const m of html.matchAll(/data-i18n2?="([^"]+)"/g)) {
        if (!usedKeys.has(m[1])) usedKeys.set(m[1], file);
    }
}
for (const [key, file] of usedKeys) {
    if (!pt.has(key)) errors.push(`i18n: "${key}" usado em ${file} mas não existe em pt.json`);
    if (!en.has(key)) errors.push(`i18n: "${key}" usado em ${file} mas não existe em en.json`);
}

// ---------- telefones e datas de verificação ----------
const checkPhones = (where, text, options) => {
    for (const link of badPhoneLinks(text, options)) {
        errors.push(`${where}: link "${link}" mal formado (só dígitos e "+" inicial, sem espaços; 9 dígitos ou número curto)`);
    }
};
const checkDates = (where, text) => {
    const found = checkVerifiedDates(text);
    errors.push(...found.errors.map((m) => `${where}: ${m}`));
    dateWarnings.push(...found.warnings.map((m) => `${where}: ${m}`));
};

for (const file of htmlFiles) {
    const html = read(file);
    checkPhones(file, html);
    checkDates(file, html);
}

// Telefones sem link: num telemóvel, tocar no número tem de abrir a chamada. Vale para o HTML e
// para as traduções que entram como conteúdo de um elemento fora de um link tel:.
const contentUses = new Map(); // chave -> [{ file, line, markup }]
for (const file of htmlFiles) {
    const html = read(file);
    for (const { number, line } of phonesWithoutLink(html)) {
        errors.push(`${file}:${line}: telefone "${number}" sem link (usar <a href="tel:…" class="phone-link" translate="no">)`);
    }
    for (const use of translatedContent(html)) {
        if (use.inTelLink) continue;
        if (!contentUses.has(use.key)) contentUses.set(use.key, []);
        contentUses.get(use.key).push({ ...use, file });
    }
}
for (const [key, uses] of contentUses) {
    for (const [file, values] of [['assets/lang/pt.json', pt], ['assets/lang/en.json', en]]) {
        const value = values.get(key);
        if (typeof value !== 'string') continue;
        for (const { number } of phonesWithoutLink(value)) {
            errors.push(`${file} (${key}): telefone "${number}" sem link (<a href="tel:…">), usado em ${uses[0].file}:${uses[0].line}`);
        }
        if (!/<[a-z]/i.test(value)) continue;
        for (const use of uses.filter((u) => !u.markup)) {
            errors.push(`${use.file}:${use.line}: <span data-i18n="${key}"> mostra como texto a marcação de ${file}: juntar data-i18n-html="true"`);
        }
    }
}

const dataFiles = readdirSync(resolve(ROOT, 'assets/data')).filter((f) => f.endsWith('.json')).map((f) => `assets/data/${f}`);
const jsonValues = [
    ['assets/lang/pt.json', pt],
    ['assets/lang/en.json', en],
    ...dataFiles.map((f) => [f, flatten({ data: JSON.parse(read(f)) }, '')])
];
for (const [file, values] of jsonValues) {
    for (const [key, value] of values) {
        for (const text of [value].flat(Infinity)) {
            if (typeof text === 'string') {
                checkPhones(`${file} (${key})`, text);
                checkDates(`${file} (${key})`, text);
            } else if (text && typeof text === 'object') {
                // Itens de uma lista (ex.: farmácias)
                for (const [field, v] of flatten(text)) {
                    if (typeof v === 'string') checkPhones(`${file} (${text.id ?? key}.${field})`, v);
                }
            }
        }
    }
}

// Campos "verified": "AAAA-MM-DD" nos dados (ex.: preços e horários de assets/data/atividades.json)
const walkVerified = (file, node, path) => {
    if (Array.isArray(node)) return node.forEach((v, i) => walkVerified(file, v, `${path}[${node[i]?.id ?? i}]`));
    if (!node || typeof node !== 'object') return;
    for (const [k, v] of Object.entries(node)) {
        if (k === 'verified' && typeof v === 'string') checkDates(`${file} (${path}.verified)`, ` data-verified="${v}" `);
        else walkVerified(file, v, path ? `${path}.${k}` : k);
    }
};
for (const f of dataFiles) walkVerified(f, JSON.parse(read(f)), '');

for (const file of readdirSync(resolve(ROOT, 'src'), { recursive: true }).filter((f) => f.endsWith('.js'))) {
    const source = read(`src/${file}`);
    checkPhones(`src/${file}`, source, { js: true });
    for (const p of inlineHandlerProblems(source)) errors.push(`src/${file}: ${p}`);
}

// ---------- segurança: CSP, scripts inline e HTML nas traduções ----------
for (const file of htmlFiles) {
    // As páginas têm a sua própria CSP; os partials são inseridos nelas (não têm <head> próprio)
    const isPage = !file.startsWith('src/partials/');
    for (const p of inlineScriptProblems(read(file), { requireCsp: isPage })) errors.push(`${file}: ${p}`);
}
for (const [file, values] of [['assets/lang/pt.json', pt], ['assets/lang/en.json', en]]) {
    for (const [key, value] of values) {
        for (const p of translationValueProblems(value)) errors.push(`${file} (${key}): ${p}`);
    }
}

// ---------- páginas ----------
const pages = htmlPages;
const rootHtml = readdirSync(ROOT).filter((f) => f.endsWith('.html'));

for (const f of rootHtml) {
    if (!pages.includes(f)) errors.push(`scripts/pages.mjs: ${f} existe na raiz mas não está em htmlPages (não vai ser construída)`);
}

const sitemap = read('sitemap.xml');
const chrome = read('src/partials/navigation.html') + read('src/partials/footer.html');
const sw = read('sw.js');

for (const page of pages) {
    if (page === 'index.html') continue;
    if (!NOT_IN_SITEMAP.has(page) && !sitemap.includes(`/${page}</loc>`)) {
        errors.push(`sitemap.xml: falta a página ${page}`);
    }
    if (!NOT_IN_NAV.has(page) && !chrome.includes(`href="${page}"`)) {
        errors.push(`navegação: ${page} não tem link em src/partials/navigation.html nem footer.html`);
    }
}

// ---------- sw.js ----------
for (const page of SW_CORE) {
    for (const url of [`./${page}`, `./en/${page}`]) {
        if (!sw.includes(`'${url}'`)) errors.push(`sw.js: falta '${url}' em PRECACHE_URLS`);
    }
}
for (const m of sw.matchAll(/'\.\/(en\/)?([\w-]+\.html)'/g)) {
    const [, en, page] = m;
    if (!pages.includes(page) || (en && NO_EN.has(page))) {
        errors.push(`sw.js: ${m[0]} não é uma página do site (a instalação do service worker falharia)`);
    }
}

// ---------- versões inglesas (/en/) ----------
const urlsOf = (page) => page === 'index.html'
    ? { pt: `${SITE_URL}/`, en: `${SITE_URL}/en/` }
    : { pt: `${SITE_URL}/${page}`, en: `${SITE_URL}/en/${page}` };

// Cada <url> do sitemap: loc -> conjunto de alternates "lang=href"
const sitemapEntries = new Map();
for (const m of sitemap.matchAll(/<url>([\s\S]*?)<\/url>/g)) {
    const loc = m[1].match(/<loc>([^<]+)<\/loc>/)?.[1];
    const alts = new Set([...m[1].matchAll(/hreflang="([^"]+)" href="([^"]+)"/g)].map((a) => `${a[1]}=${a[2]}`));
    if (loc) sitemapEntries.set(loc, alts);
}

for (const page of pages) {
    if (NO_EN.has(page)) continue;
    const html = read(page);
    const urls = urlsOf(page);
    const expected = [`pt=${urls.pt}`, `en=${urls.en}`, `x-default=${urls.pt}`];
    const indexable = !NOT_IN_SITEMAP.has(page);

    if (indexable) {
        for (const loc of [urls.pt, urls.en]) {
            const alts = sitemapEntries.get(loc);
            if (!alts) errors.push(`sitemap.xml: falta <loc>${loc}</loc>`);
            else for (const e of expected) if (!alts.has(e)) errors.push(`sitemap.xml: ${loc} sem alternate ${e}`);
        }
        for (const e of expected) {
            const [lang, href] = e.split('=');
            if (!html.includes(`hreflang="${lang}" href="${href}"`)) {
                errors.push(`${page}: falta <link rel="alternate" hreflang="${lang}" href="${href}">`);
            }
        }
    }
    if (html.includes('?lang=')) errors.push(`${page}: ainda tem URLs ?lang= (usar /en/)`);

    // Metadados que mudam de língua têm de ter data-i18n, senão ficam em PT na versão /en/
    for (const m of html.matchAll(/<meta (?:name="(?:description|twitter:title|twitter:description)"|property="og:(?:title|description)")[^>]*>/g)) {
        if (!m[0].includes('data-i18n=')) errors.push(`${page}: metadado sem data-i18n (fica em PT em /en/): ${m[0].slice(0, 80)}`);
    }
    if (!/<title data-i18n="/.test(html)) errors.push(`${page}: <title> sem data-i18n`);
}

// ---------- resultado ----------
const showWarnings = process.argv.includes('--warnings');
if (showWarnings) for (const w of warnings) console.warn(`⚠️  ${w}`);
else if (warnings.length) console.warn(`⚠️  ${warnings.length} aviso(s) — correr com --warnings para os listar.`);
for (const w of dateWarnings) console.warn(`⚠️  ${w}`);
for (const e of errors) console.error(`❌ ${e}`);
console.log(`\n${errors.length} erro(s), ${warnings.length + dateWarnings.length} aviso(s).`);
process.exit(errors.length ? 1 : 0);
