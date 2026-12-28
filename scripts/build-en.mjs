#!/usr/bin/env node
// build-en.mjs - Post-build step: write the English version of every page to dist/en/.
//
// Runs after `vite build` (see "build" in package.json). It reads dist/<page>.html (already
// pointing at the hashed bundles), translates it with the same logic the browser uses
// (src/intl/apply-translations.js) and writes dist/en/<page>.html with its own canonical,
// locale and language switcher. The JS/CSS bundles are shared by both languages.
// It also writes the Portuguese pages in dist/ with pt.json applied (the same text the browser
// would put there), data-static-lang, data-root and the switcher links, and the dictionaries
// those pages load at runtime: dist/assets/lang/<lang>.runtime.json (scripts/runtime-dictionary.mjs).
//
// Usage: node scripts/build-en.mjs [--strict] [--verbose]
//   --verbose  list the text in <main> that has no data-i18n (stays Portuguese in /en/)
//   --strict   fail when such text exists

import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { JSDOM } from 'jsdom';
import { applyTranslations } from '../src/intl/apply-translations.js';
import { SITE_URL, enPages } from './pages.mjs';
import { sourceKeys, favouriteTitleKeys, pickKeys } from './runtime-dictionary.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = resolve(ROOT, 'dist');

// ---------- pure helpers (exported for tests) ----------

const isPagePath = (path) => path === '' || path === '.' || path.endsWith('/') || path.endsWith('.html');

// A relative URL to a resource (not a page) gets the '../' prefix so it still resolves from /en/.
// Page links stay relative on purpose: inside /en/ they lead to the English pages.
export function rewriteAssetUrl(url) {
    const value = url.trim();
    if (!value) return url;
    if (/^([a-z][a-z0-9+.-]*:|\/\/|\/|#|\?)/i.test(value)) return url; // absolute, scheme, fragment, query
    const path = value.split(/[?#]/)[0].replace(/^\.\//, '');
    if (isPagePath(path)) return url;
    return '../' + value.replace(/^\.\//, '');
}

export function rewriteSrcset(srcset) {
    return srcset
        .split(',')
        .map((candidate) => {
            const [url, ...descriptor] = candidate.trim().split(/\s+/);
            return [rewriteAssetUrl(url), ...descriptor].join(' ');
        })
        .join(', ');
}

// GitHub Pages serves 404.html for any address that does not exist, at that address: any depth,
// also under /en/. Its relative URLs would resolve against the missing path, so in this page
// (both languages) every relative URL becomes absolute from the site root.
export const ROOT_RELATIVE_PAGES = new Set(['404.html']);

// url as seen from pagePath ('/404.html' or '/en/404.html'), written from the site root
export function absoluteUrl(url, pagePath) {
    const value = url.trim();
    if (!value || /^([a-z][a-z0-9+.-]*:|\/\/|\/|#|\?)/i.test(value)) return url;
    const resolved = new URL(value, SITE_URL + pagePath);
    return resolved.pathname + resolved.search + resolved.hash;
}

// Canonical URLs of a page in each language
export function pageUrls(page) {
    if (page === 'index.html') return { pt: `${SITE_URL}/`, en: `${SITE_URL}/en/` };
    return { pt: `${SITE_URL}/${page}`, en: `${SITE_URL}/en/${page}` };
}

// Switcher links, relative to the page that holds them
export function switcherHrefs(page, lang) {
    const target = page === 'index.html' ? '' : page;
    if (lang === 'en') return { pt: `../${target}`, en: target || './' };
    return { pt: target || './', en: `en/${target}` };
}

// ---------- DOM steps ----------

const URL_ATTRS = [
    ['link[href]', 'href'],
    ['script[src]', 'src'],
    ['img[src]', 'src'],
    ['source[src]', 'src'],
    ['video[src]', 'src'],
    ['video[poster]', 'poster'],
    ['audio[src]', 'src'],
    ['a[href]', 'href'],
    ['meta[itemprop="image"]', 'content']
];

function rewriteResourceUrls(document, page) {
    for (const [selector, attr] of URL_ATTRS) {
        document.querySelectorAll(selector).forEach((el) => {
            el.setAttribute(attr, rewriteAssetUrl(el.getAttribute(attr)));
        });
    }
    document.querySelectorAll('img[srcset], source[srcset]').forEach((el) => {
        el.setAttribute('srcset', rewriteSrcset(el.getAttribute('srcset')));
    });

    // Relative url() inside inline styles would break under /en/: fail loudly rather than ship it
    const relativeUrl = /url\(\s*['"]?(?![a-z][a-z0-9+.-]*:|\/|#)/i;
    const offenders = [
        ...[...document.querySelectorAll('[style]')].map((el) => el.getAttribute('style')),
        ...[...document.querySelectorAll('style')].map((el) => el.textContent)
    ].filter((css) => relativeUrl.test(css));
    if (offenders.length) {
        throw new Error(`${page}: relative url() in inline CSS would break under /en/: ${offenders[0].slice(0, 120)}`);
    }
}

function setMeta(document, selector, attrs) {
    let el = document.head.querySelector(selector);
    if (!el) {
        el = document.createElement('meta');
        document.head.appendChild(el);
    }
    for (const [name, value] of Object.entries(attrs)) el.setAttribute(name, value);
}

function setSwitcher(document, page, lang) {
    const hrefs = switcherHrefs(page, lang);
    for (const code of ['pt', 'en']) {
        const link = document.querySelector(`#lang-switcher [data-lang="${code}"]`);
        if (!link) continue;
        link.setAttribute('href', hrefs[code]);
        link.classList.toggle('active', code === lang);
        if (code === lang) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
    }
}

// Text inside <main> not covered by any data-i18n element (stays Portuguese in the EN page)
function untranslatedText(document) {
    const main = document.querySelector('main');
    if (!main) return [];
    const found = [];
    const walker = document.createTreeWalker(main, 4 /* NodeFilter.SHOW_TEXT */);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const text = node.textContent.replace(/\s+/g, ' ').trim();
        if (!/\p{L}{2,}/u.test(text)) continue;
        const parent = node.parentElement;
        // translate="no": proper names, addresses, URLs, phone numbers (same in both languages)
        if (parent.closest('[data-i18n], script, style, [lang]:not(html), [translate="no"]')) continue;
        found.push(text);
    }
    return found;
}

function makeUrlsAbsolute(html, pagePath) {
    const dom = new JSDOM(html);
    const { document } = dom.window;
    for (const [selector, attr] of URL_ATTRS) {
        document.querySelectorAll(selector).forEach((el) => {
            el.setAttribute(attr, absoluteUrl(el.getAttribute(attr), pagePath));
        });
    }
    document.querySelectorAll('img[srcset], source[srcset]').forEach((el) => {
        el.setAttribute('srcset', el.getAttribute('srcset').split(',').map((candidate) => {
            const [url, ...descriptor] = candidate.trim().split(/\s+/);
            return [absoluteUrl(url, pagePath), ...descriptor].join(' ');
        }).join(', '));
    });
    // siteUrl() (src/utils/site-root.js): runtime paths from the root as well
    document.documentElement.setAttribute('data-root', '/');
    return dom.serialize();
}

// The Portuguese page with pt.json applied: its text no longer depends on the fallbacks written
// in the HTML matching pt.json, and the browser does not need the whole file to fix them.
function markPortuguese(html, page, pt) {
    const dom = new JSDOM(html);
    const { document } = dom.window;
    applyTranslations(document, pt);
    document.documentElement.setAttribute('data-static-lang', 'pt');
    document.documentElement.setAttribute('data-root', '');
    setSwitcher(document, page, 'pt');
    return { html: dom.serialize(), favouriteKeys: favouriteTitleKeys(document) };
}

function buildEnglish(html, page, en) {
    const dom = new JSDOM(html);
    const { document } = dom.window;
    const urls = pageUrls(page);

    applyTranslations(document, en);

    const root = document.documentElement;
    root.setAttribute('lang', 'en-GB');
    root.setAttribute('data-static-lang', 'en');
    root.setAttribute('data-root', '../');

    rewriteResourceUrls(document, page);

    const canonical = document.head.querySelector('link[rel="canonical"]');
    if (canonical) canonical.setAttribute('href', urls.en);
    document.head.querySelectorAll('meta[property="og:url"], meta[name="twitter:url"]').forEach((el) => {
        el.setAttribute('content', urls.en);
    });
    if (document.head.querySelector('meta[property="og:locale"]')) {
        setMeta(document, 'meta[property="og:locale"]', { property: 'og:locale', content: 'en_GB' });
        setMeta(document, 'meta[property="og:locale:alternate"]', { property: 'og:locale:alternate', content: 'pt_PT' });
    }

    // Structured data (home page): URL and description in English
    document.querySelectorAll('script[type="application/ld+json"]').forEach((script) => {
        const data = JSON.parse(script.textContent);
        if (data.url === urls.pt) data.url = urls.en;
        if (data.description && en.site?.description) data.description = en.site.description;
        if (Array.isArray(data.inLanguage)) data.inLanguage = 'en-GB';
        script.textContent = `\n    ${JSON.stringify(data, null, 2).replace(/\n/g, '\n    ')}\n    `;
    });

    setSwitcher(document, page, 'en');

    return { html: dom.serialize(), untranslated: untranslatedText(document) };
}

// ---------- main ----------

function main() {
    const strict = process.argv.includes('--strict');
    const verbose = process.argv.includes('--verbose');
    const en = JSON.parse(readFileSync(resolve(ROOT, 'assets/lang/en.json'), 'utf8'));
    const pt = JSON.parse(readFileSync(resolve(ROOT, 'assets/lang/pt.json'), 'utf8'));
    const runtimeKeys = sourceKeys(ROOT, pt);

    mkdirSync(resolve(DIST, 'en'), { recursive: true });
    const coverage = [];

    for (const page of enPages) {
        const file = resolve(DIST, page);
        if (!existsSync(file)) throw new Error(`build-en: ${file} not found (run vite build first)`);
        const html = readFileSync(file, 'utf8');

        const result = buildEnglish(html, page, en);
        let enHtml = result.html;
        const portuguese = markPortuguese(html, page, pt);
        let ptHtml = portuguese.html;
        for (const key of portuguese.favouriteKeys) runtimeKeys.add(key);
        if (ROOT_RELATIVE_PAGES.has(page)) {
            enHtml = makeUrlsAbsolute(enHtml, `/en/${page}`);
            ptHtml = makeUrlsAbsolute(ptHtml, `/${page}`);
        }
        writeFileSync(resolve(DIST, 'en', page), enHtml);
        writeFileSync(file, ptHtml);
        if (result.untranslated.length) coverage.push([page, result.untranslated]);
    }

    console.log(`build-en: ${enPages.length} English pages written to dist/en/`);

    // What the static pages still translate in the browser (src/intl/i18n.js)
    for (const [lang, dict] of [['pt', pt], ['en', en]]) {
        const json = JSON.stringify(pickKeys(dict, runtimeKeys));
        writeFileSync(resolve(DIST, `assets/lang/${lang}.runtime.json`), json);
        const full = readFileSync(resolve(ROOT, `assets/lang/${lang}.json`), 'utf8').length;
        console.log(`build-en: assets/lang/${lang}.runtime.json, ${runtimeKeys.size} keys, ${Math.round(json.length / 1024)} KB (full file ${Math.round(full / 1024)} KB)`);
    }
    if (coverage.length) {
        const total = coverage.reduce((n, [, items]) => n + items.length, 0);
        console.warn(`build-en: ${total} text fragment(s) in <main> without data-i18n (stay in Portuguese in /en/):`);
        for (const [page, items] of coverage) {
            console.warn(`  ${page}: ${items.length}`);
            if (verbose) for (const text of items) console.warn(`    - ${text.slice(0, 100)}`);
        }
        if (!verbose) console.warn('  (run with --verbose to list them)');
        if (strict) process.exit(1);
    }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    main();
}
