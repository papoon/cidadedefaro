// stale.js - Idade de dados verificados à mão (datas "AAAA-MM-DD").
//
// Sem globais: usado no browser (avisos junto dos dados) e em Node (scripts/check-site.mjs).

const DAY_MS = 24 * 60 * 60 * 1000;

// Idade máxima de um bloco data-verified: o `npm run check` avisa, e a página mostra
// um aviso ao visitante (src/ui/stale-notices.js)
export const VERIFIED_MAX_DAYS = 180;

/**
 * Converte "AAAA-MM-DD" no número do dia, ou null se a data não existir (ex.: 2026-02-30)
 */
function dayNumber(iso) {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
    if (!match) return null;
    const [, year, month, day] = match.map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));
    if (date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return null;
    return date.getTime() / DAY_MS;
}

/**
 * Dias passados desde a verificação (negativo se for no futuro)
 * @param {string} verified - Data da verificação, "AAAA-MM-DD"
 * @param {Date|string} [today] - Data de hoje; um Date conta pelo dia local
 * @returns {number|null} null se alguma das datas for inválida
 */
export function daysSince(verified, today = new Date()) {
    const now = today instanceof Date
        ? Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()) / DAY_MS
        : dayNumber(today);
    const then = dayNumber(verified);
    return then === null || now === null || Number.isNaN(now) ? null : now - then;
}

/**
 * Indica se uma verificação tem mais de `days` dias (no próprio dia limite ainda é válida).
 * Uma data em falta ou inválida conta como antiga: não há prova de que o dado esteja atual.
 * @param {string} verified - Data da verificação, "AAAA-MM-DD"
 * @param {Date|string} [today]
 * @param {number} [days]
 * @returns {boolean}
 */
export function isStale(verified, today = new Date(), days = 90) {
    const age = daysSince(verified, today);
    return age === null || age > days;
}
