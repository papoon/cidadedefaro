// sanitize.js - Texto e URLs vindos de dados (traduções, JSON, OpenStreetMap, ficheiros importados).
//
// - escapeHtml: para os poucos modelos HTML que ainda recebem texto traduzido (barra de
//   acessibilidade, navegação por voz). Conteúdo novo deve ser criado com createElement/textContent.
// - isHttpUrl / isSameOriginUrl: antes de pôr um URL num href. Um "javascript:" num ficheiro de
//   dados ou de favoritos nunca chega a ser uma ligação.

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

/** true se for uma página deste site: relativo, ou absoluto com a mesma origem (http/https). */
export function isSameOriginUrl(value, base = location.href) {
    try {
        const url = new URL(String(value ?? ''), base);
        return (url.protocol === 'http:' || url.protocol === 'https:') && url.origin === new URL(base).origin;
    } catch (e) {
        return false;
    }
}
