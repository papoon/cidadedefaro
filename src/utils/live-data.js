// live-data.js - Helpers partilhados pelos widgets de dados em tempo real
// (tempo.js, mar.js, ar-uv.js, avisos-ipma.js, faro-agora.js)

import { isHttpUrl } from './sanitize.js';

/** Tradução com fallback (o i18n pode ainda não ter carregado). */
export const t = (key, fallback) => window.i18n?.t(key) || fallback;

/** Substitui {nome} numa string. */
export const fill = (s, v) => s.replace(/\{(\w+)\}/g, (_, k) => (Object.hasOwn(v, k) ? v[k] : ''));

/** Língua atual da página ('pt' | 'en'). */
export const currentLang = () =>
    window.i18n?.getCurrentLanguage() || document.documentElement.dataset.staticLang || 'pt';

/** Cria um elemento com classe e texto (sempre via textContent). */
export function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
}

/** "AAAA-MM-DDTHH:MM" em hora de Lisboa, o formato que a Open-Meteo devolve com timezone=Europe/Lisbon. */
export function lisbonIso(date = new Date()) {
    const p = Object.fromEntries(
        new Intl.DateTimeFormat('en-GB', {
            timeZone: 'Europe/Lisbon', year: 'numeric', month: '2-digit', day: '2-digit',
            hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
        }).formatToParts(date).map((x) => [x.type, x.value])
    );
    return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
}

// Sem rede, os últimos dados guardados continuam a ser mostrados (marcados como
// desatualizados) durante este tempo; depois disso, a fonte conta como indisponível.
export const MAX_STALE_MS = 24 * 60 * 60 * 1000;

function readCache(cacheKey) {
    try {
        const parsed = JSON.parse(localStorage.getItem(cacheKey) || 'null');
        return parsed?.timestamp && parsed.data ? parsed : null;
    } catch (e) {
        return null; // cache corrompida ou localStorage indisponível
    }
}

/**
 * fetch de JSON com cache em localStorage e timeout, com a hora dos dados.
 * - cache ainda válida (< ttlMs): devolve-a sem pedir à rede;
 * - senão pede à rede e guarda;
 * - se a rede falhar e houver cache com menos de maxStaleMs: devolve-a com stale: true.
 * @returns {Promise<{data: any, fetchedAt: number, stale: boolean}>}
 */
export async function fetchJsonWithMeta(url, cacheKey, ttlMs, { timeoutMs = 8000, maxStaleMs = MAX_STALE_MS, now = Date.now } = {}) {
    const cached = readCache(cacheKey);
    if (cached && now() - cached.timestamp < ttlMs) {
        return { data: cached.data, fetchedAt: cached.timestamp, stale: false };
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
        const response = await fetch(url, { signal: controller.signal });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = await response.json();
        const fetchedAt = now();
        try {
            localStorage.setItem(cacheKey, JSON.stringify({ timestamp: fetchedAt, data }));
        } catch (e) {
            // localStorage cheio - continua sem cache
        }
        return { data, fetchedAt, stale: false };
    } catch (error) {
        if (cached && now() - cached.timestamp < maxStaleMs) {
            return { data: cached.data, fetchedAt: cached.timestamp, stale: true };
        }
        throw error;
    } finally {
        clearTimeout(timer);
    }
}

/**
 * "às 14:32" (hoje) ou "a 21 dez, 14:32" (outro dia), em hora de Lisboa.
 * @param {number} timestamp
 * @param {string} [lang]
 * @param {Date} [today]
 */
export function formatWhen(timestamp, lang = currentLang(), today = new Date()) {
    const locale = lang === 'en' ? 'en-GB' : 'pt-PT';
    const date = new Date(timestamp);
    const time = date.toLocaleTimeString(locale, { timeZone: 'Europe/Lisbon', hour: '2-digit', minute: '2-digit' });
    const sameDay = lisbonIso(date).slice(0, 10) === lisbonIso(today).slice(0, 10);
    if (sameDay) return fill(t('live_data.when_today', 'às {time}'), { time });
    const day = date.toLocaleDateString(locale, { timeZone: 'Europe/Lisbon', day: 'numeric', month: 'short' });
    return fill(t('live_data.when_other_day', 'a {date}, {time}'), { date: day, time });
}

/**
 * Linha com a hora dos dados: "Atualizado às 14:32", ou, se forem dados guardados sem
 * ligação, um aviso de que podem estar desatualizados.
 * @param {{fetchedAt: number, stale: boolean}} meta
 * @returns {HTMLElement}
 */
export function freshnessNote(meta) {
    const when = formatWhen(meta.fetchedAt);
    const note = el('p', meta.stale ? 'live-data-updated is-stale' : 'live-data-updated');
    if (meta.stale) {
        note.setAttribute('role', 'note');
        note.textContent = fill(t('live_data.stale', 'Sem ligação: dados obtidos {when}, podem estar desatualizados.'), { when });
    } else {
        note.textContent = fill(t('live_data.updated', 'Atualizado {when}'), { when });
    }
    return note;
}

/**
 * "Fonte: <nome>" com link (abre noutra janela). O url pode vir de um JSON (ex.: barcos.json):
 * se não for http(s), fica só o nome.
 */
export function sourceLine(name, url, suffix = '') {
    const source = el('p', 'live-data-source');
    source.appendChild(document.createTextNode(t('live_data.source_label', 'Fonte:') + ' '));
    if (isHttpUrl(url)) {
        const link = el('a', null, name);
        link.href = url;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        source.appendChild(link);
    } else {
        source.appendChild(document.createTextNode(name));
    }
    if (suffix) source.appendChild(document.createTextNode(suffix));
    return source;
}

/** "Fonte: Open-Meteo (CC BY 4.0)" com link - atribuição exigida pela licença. */
export function openMeteoSource() {
    return sourceLine('Open-Meteo', 'https://open-meteo.com/', ' (CC BY 4.0)');
}

/** Corre fn quando o DOM estiver pronto. */
export function onReady(fn) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn);
    else fn();
}
