// stale-notices.js - Avisa o visitante quando um bloco verificado à mão
// (data-verified="AAAA-MM-DD") passou VERIFIED_MAX_DAYS sem nova verificação.
// O mesmo limite faz o `npm run check` avisar quem mantém o site.

import { isStale, VERIFIED_MAX_DAYS } from '../utils/stale.js';

const t = (key, fallback) => window.i18n?.t(key) || fallback;

function formatDate(iso, lang) {
    const [year, month, day] = iso.split('-').map(Number);
    return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString(lang === 'en' ? 'en-GB' : 'pt-PT', {
        day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'
    });
}

function noticeText(verified) {
    const lang = window.i18n?.getCurrentLanguage() || document.documentElement.dataset.staticLang || 'pt';
    return t('stale_notice.text', 'Informação verificada pela última vez a {date}: pode estar desatualizada. Confirme na fonte oficial.')
        .replace('{date}', formatDate(verified, lang));
}

/**
 * Acrescenta um aviso (p.stale-notice) a cada bloco [data-verified] antigo, a seguir ao título.
 * Uma data inválida não gera aviso aqui (o `npm run check` já a assinala como erro).
 * @param {ParentNode} [root]
 * @param {Date} [today]
 * @returns {number} Avisos acrescentados
 */
export function markStaleBlocks(root = document, today = new Date()) {
    let added = 0;
    root.querySelectorAll('[data-verified]').forEach((block) => {
        const verified = block.dataset.verified;
        if (!/^\d{4}-\d{2}-\d{2}$/.test(verified) || !isStale(verified, today, VERIFIED_MAX_DAYS)) return;
        if (block.querySelector(':scope > .stale-notice')) return;

        const notice = document.createElement('p');
        notice.className = 'stale-notice';
        notice.setAttribute('role', 'note');
        notice.dataset.verifiedDate = verified;
        notice.textContent = noticeText(verified);

        const heading = block.querySelector(':scope > h2, :scope > h3');
        if (heading) heading.after(notice);
        else block.prepend(notice);
        added++;
    });
    return added;
}

function refreshTexts() {
    document.querySelectorAll('.stale-notice').forEach((notice) => {
        notice.textContent = noticeText(notice.dataset.verifiedDate);
    });
}

function init() {
    markStaleBlocks();
    document.addEventListener('i18nLoaded', refreshTexts);
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
