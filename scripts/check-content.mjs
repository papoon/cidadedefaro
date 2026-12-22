// check-content.mjs - Regras de conteúdo usadas por scripts/check-site.mjs.
// Funções puras (recebem texto, devolvem problemas), para se poderem testar com data simulada.

import { daysSince, isStale, VERIFIED_MAX_DAYS } from '../src/utils/stale.js';

export { VERIFIED_MAX_DAYS };

const withoutComments = (text) => text.replace(/<!--[\s\S]*?-->/g, '');

/**
 * Número utilizável num link: só dígitos, com "+" opcional no início.
 * Aceita números curtos (112, 1400, 116111), nacionais (9 dígitos) e internacionais (+351…).
 */
export function isValidPhone(number) {
    if (number.startsWith('+351')) return /^\+351\d{9}$/.test(number);
    return /^(\d{3,6}|\d{9}|\+[1-9]\d{7,14})$/.test(number);
}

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
