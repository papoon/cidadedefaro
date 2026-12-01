// live-data.js - Helpers partilhados pelos widgets de dados em tempo real (mar.js, ar-uv.js)

/** Tradução com fallback (o i18n pode ainda não ter carregado). */
export const t = (key, fallback) => window.i18n?.t(key) || fallback;

/** Substitui {nome} numa string. */
export const fill = (s, v) => s.replace(/\{(\w+)\}/g, (_, k) => (k in v ? v[k] : ''));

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

/**
 * fetch de JSON com cache em localStorage e timeout.
 * Devolve os dados em cache se ainda forem válidos; senão pede à rede e guarda.
 */
export async function fetchJsonCached(url, cacheKey, ttlMs, timeoutMs = 8000) {
    try {
        const parsed = JSON.parse(localStorage.getItem(cacheKey) || 'null');
        if (parsed?.timestamp && parsed.data && Date.now() - parsed.timestamp < ttlMs) return parsed.data;
    } catch (e) {
        // cache corrompida ou localStorage indisponível - ignorar
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
        const response = await fetch(url, { signal: controller.signal });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = await response.json();
        try {
            localStorage.setItem(cacheKey, JSON.stringify({ timestamp: Date.now(), data }));
        } catch (e) {
            // localStorage cheio - continua sem cache
        }
        return data;
    } finally {
        clearTimeout(timer);
    }
}

/** "Fonte: Open-Meteo (CC BY 4.0)" com link - atribuição exigida pela licença. */
export function openMeteoSource() {
    const source = el('p', 'live-data-source');
    source.appendChild(document.createTextNode(t('live_data.source_label', 'Fonte:') + ' '));
    const link = el('a', null, 'Open-Meteo');
    link.href = 'https://open-meteo.com/';
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    source.appendChild(link);
    source.appendChild(document.createTextNode(' (CC BY 4.0)'));
    return source;
}

/** Corre fn quando o DOM estiver pronto. */
export function onReady(fn) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn);
    else fn();
}
