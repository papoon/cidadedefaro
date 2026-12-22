// favorites-availability.js - Os itens guardados ainda existem?
//
// Só diz "unavailable" quando tem a certeza: o item saiu dos dados (restaurantes.json,
// hoteis.json), a página dá 404/410, ou a página abre mas já não tem o #id do item.
// Sem rede, página offline do service worker, ou tipos que não dá para confirmar (locais do
// OpenStreetMap, roteiros do planeador): "unknown", e a interface não mostra aviso.

import { siteUrl } from './site-root.js';

const DATA_SOURCES = {
    restaurant: 'assets/data/restaurantes.json',
    hotel: 'assets/data/hoteis.json'
};

// Tipos cujo url aponta para uma página estática deste site (com #id para serviços e eventos)
const PAGE_TYPES = new Set(['page', 'service', 'event']);

const cssEscape = (value) => (window.CSS?.escape ? CSS.escape(value) : value.replace(/["\\]/g, '\\$&'));

/**
 * @param {Array} favorites
 * @param {Object} [options]
 * @param {Function} [options.fetchImpl] - fetch (para testes)
 * @param {string} [options.baseUrl] - base dos url relativos (por omissão, a página atual)
 * @returns {Promise<Map<string, 'available'|'unavailable'|'unknown'>>}
 */
export async function checkAvailability(favorites, options = {}) {
    const fetchImpl = options.fetchImpl || ((...args) => fetch(...args));
    const baseUrl = options.baseUrl || window.location.href;
    const origin = new URL(baseUrl).origin;
    const result = new Map();

    const dataCache = new Map();
    const loadIds = (type) => {
        if (!dataCache.has(type)) {
            dataCache.set(type, fetchImpl(siteUrl(DATA_SOURCES[type]))
                .then((r) => (r.ok ? r.json() : null))
                .then((data) => (Array.isArray(data) ? new Set(data.map((d) => String(d.id))) : null))
                .catch(() => null));
        }
        return dataCache.get(type);
    };

    const pageCache = new Map();
    const loadPage = (pageUrl) => {
        if (!pageCache.has(pageUrl)) {
            pageCache.set(pageUrl, fetchImpl(pageUrl, { credentials: 'same-origin' })
                .then(async (r) => {
                    if (r.status === 404 || r.status === 410) return { missing: true };
                    if (!r.ok) return null;
                    // O service worker responde com offline.html quando não há rede nem cache
                    if (/\/offline\.html$/.test(new URL(r.url || pageUrl, baseUrl).pathname)
                        && !/\/offline\.html$/.test(new URL(pageUrl).pathname)) return null;
                    const html = await r.text();
                    return { doc: new DOMParser().parseFromString(html, 'text/html') };
                })
                .catch(() => null));
        }
        return pageCache.get(pageUrl);
    };

    await Promise.all(favorites.map(async (item) => {
        let status = 'unknown';
        try {
            if (DATA_SOURCES[item.type]) {
                const ids = await loadIds(item.type);
                if (ids) status = ids.has(String(item.id)) ? 'available' : 'unavailable';
            } else if (PAGE_TYPES.has(item.type) && item.url) {
                const url = new URL(item.url, baseUrl);
                if (url.origin === origin && /\.html$/.test(url.pathname)) {
                    const hash = decodeURIComponent(url.hash.slice(1));
                    url.hash = '';
                    const page = await loadPage(url.href);
                    if (page?.missing) status = 'unavailable';
                    else if (page?.doc) {
                        status = !hash || page.doc.querySelector(`#${cssEscape(hash)}`) ? 'available' : 'unavailable';
                    }
                }
            }
        } catch (e) {
            status = 'unknown';
        }
        result.set(item.id, status);
    }));

    return result;
}
