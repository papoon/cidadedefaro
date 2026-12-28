// runtime-dictionary.mjs - The part of each language file that the built pages still need in
// the browser: dist/assets/lang/<lang>.runtime.json.
//
// The built pages already have their text in place (scripts/build-en.mjs translates both
// languages at build time), so src/intl/i18n.js only needs translations for what is created or
// changed in the browser. The full pt.json is the largest file of every page (~68 KB with gzip),
// so the static pages load this subset instead; npm run dev and the pages without an English
// build (NO_EN) keep loading the full file.
//
// A key is kept when it is:
//   - a quoted string in src/**/*.js (t('a.b'), a fallback map, data-i18n="a.b" in an HTML
//     template, VALUE_KEYS…) or in assets/data/*.json;
//   - under a prefix built in a template literal: t(`holidays.names.${id}`) keeps holidays.names.*;
//   - the title of a favourite: favourites keep the data-i18n key of the title they were saved
//     with and translate it when the list is shown (src/utils/favorites.js, src/ui/index-page.js).
// A key that names a group keeps the whole group (t('nav') returns an object).
//
// Missing a key here does not break a page: t() returns null and the code shows its Portuguese
// fallback, which is why tests/runtime-dictionary.test.js checks the cases above.

import { readFileSync, readdirSync, statSync } from 'node:fs';
import { resolve, join } from 'node:path';

const KEY_IN_QUOTES = /(['"`])([a-z][a-z0-9_]*(?:\.[A-Za-z0-9_]+)+)\1/g;
const PREFIX_IN_TEMPLATE = /`([a-z][a-z0-9_]*(?:\.[A-Za-z0-9_]+)*\.[A-Za-z0-9_]*)\$\{/g;

function getPath(dict, key) {
    let node = dict;
    for (const part of key.split('.')) {
        if (node === null || typeof node !== 'object' || !(part in node)) return undefined;
        node = node[part];
    }
    return node;
}

function leafKeys(node, prefix, out) {
    if (node !== null && typeof node === 'object') {
        for (const [k, v] of Object.entries(node)) leafKeys(v, `${prefix}.${k}`, out);
    } else {
        out.add(prefix);
    }
    return out;
}

function allLeafKeys(dict) {
    const out = new Set();
    for (const [k, v] of Object.entries(dict)) leafKeys(v, k, out);
    return out;
}

// Keys and key prefixes quoted in source code (JS) or data (JSON)
export function keysInSource(text, dict) {
    const keys = new Set();
    for (const m of text.matchAll(KEY_IN_QUOTES)) {
        const node = getPath(dict, m[2]);
        if (node !== undefined) leafKeys(node, m[2], keys);
    }
    const all = allLeafKeys(dict);
    for (const m of text.matchAll(PREFIX_IN_TEMPLATE)) {
        for (const key of all) if (key.startsWith(m[1])) keys.add(key);
    }
    return keys;
}

// data-i18n keys of the titles a favourite can be saved with, in a built page
export function favouriteTitleKeys(document) {
    const keys = new Set();
    const add = (el) => {
        if (!el) return;
        const key = el.getAttribute('data-i18n') || el.querySelector('[data-i18n]')?.getAttribute('data-i18n');
        if (key) keys.add(key);
    };
    // Same choice as initDeclarativeFavorites (src/utils/favorites.js)
    document.querySelectorAll('[data-favorite][id]').forEach((el) => {
        add(el.querySelector('[data-favorite-title]') || el.querySelector('h2, h3'));
    });
    // Same choice as src/ui/index-page.js
    document.querySelectorAll('.section-index > li .si-title').forEach(add);
    return keys;
}

// A copy of dict with only the given keys (and the groups that hold them), in the same order
export function pickKeys(dict, keys) {
    const out = {};
    for (const key of [...allLeafKeys(dict)].filter((k) => keys.has(k))) {
        const parts = key.split('.');
        let node = out;
        let from = dict;
        for (const part of parts.slice(0, -1)) {
            node[part] ??= {};
            node = node[part];
            from = from[part];
        }
        node[parts.at(-1)] = from[parts.at(-1)];
    }
    return out;
}

function filesIn(dir, ext, skip = () => false) {
    const out = [];
    for (const name of readdirSync(dir)) {
        const path = join(dir, name);
        if (skip(path)) continue;
        if (statSync(path).isDirectory()) out.push(...filesIn(path, ext, skip));
        else if (name.endsWith(ext)) out.push(path);
    }
    return out;
}

// Keys used by src/**/*.js (vendored libraries excluded) and assets/data/*.json
export function sourceKeys(root, dict) {
    const keys = new Set();
    const sources = [
        ...filesIn(resolve(root, 'src'), '.js', (path) => path.includes(`${join('src', 'vendor')}`)),
        ...filesIn(resolve(root, 'assets/data'), '.json')
    ];
    for (const file of sources) for (const key of keysInSource(readFileSync(file, 'utf8'), dict)) keys.add(key);
    return keys;
}
