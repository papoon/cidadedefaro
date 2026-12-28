// sanitize.js - Texto e URLs vindos de dados (traduções, JSON, OpenStreetMap, ficheiros importados).
//
// - escapeHtml: para os poucos modelos HTML que ainda recebem texto traduzido (barra de
//   acessibilidade, navegação por voz). Conteúdo novo deve ser criado com createElement/textContent.
// - isHttpUrl / isSameOriginUrl: antes de pôr um URL num href. Um "javascript:" num ficheiro de
//   dados ou de favoritos nunca chega a ser uma ligação.
// - telHref: o href de um link tel: para um número escrito como texto nos dados ("289 870 870").

const HTML_ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/** Texto seguro dentro de um modelo HTML (conteúdo de um elemento ou valor de atributo entre aspas). */
export function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, (c) => HTML_ESCAPES[c]);
}

/** true se for um URL absoluto http(s), como as fontes oficiais noutros sites. */
export function isHttpUrl(value) {
    const s = String(value ?? '').trim();
    if (!/^https?:\/\//i.test(s)) return false;
    try {
        new URL(s);
        return true;
    } catch (e) {
        return false;
    }
}

/**
 * Número que se pode pôr num link tel:/sms: só dígitos, com "+" opcional no início. Aceita números
 * curtos (112, 1400, 116111), nacionais (9 dígitos) e internacionais (+351 e 9 dígitos, ou outro indicativo).
 * Também é a regra do `npm run check` (scripts/check-content.mjs).
 */
export function isDialable(number) {
    const s = String(number ?? '');
    if (s.startsWith('+351')) return /^\+351\d{9}$/.test(s);
    return /^(\d{3,6}|\d{9}|\+[1-9]\d{7,14})$/.test(s);
}

/**
 * O href de um link tel: para um número escrito como texto ("289 870 870", "+351 289-870-870"), ou null se o
 * texto não for só um número (por exemplo "289 870 870 / 289 870 871"): fica como texto.
 */
export function telHref(value) {
    const s = String(value ?? '').trim();
    // Só dígitos, "+" e separadores; isDialable só aceita o "+" no início do número
    if (!/^[\d\s.()+-]+$/.test(s)) return null;
    const number = s.replace(/[\s.()-]/g, '');
    return isDialable(number) ? `tel:${number}` : null;
}

/** true se for uma página deste site: relativo, ou absoluto com a mesma origem (http/https). */
export function isSameOriginUrl(value, base = location.href) {
    try {
        const url = new URL(String(value ?? ''), base);
        return (url.protocol === 'http:' || url.protocol === 'https:') && url.origin === new URL(base).origin;
    } catch (e) {
        return false;
    }
}
