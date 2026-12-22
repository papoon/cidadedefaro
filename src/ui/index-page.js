// index-page.js - Página inicial (index.html): dados do município e botão ⭐ em cada entrada do índice.
// Era um <script> inline: a CSP do site não permite scripts inline (ver scripts/check-content.mjs).

import { exibirDadosFaro } from '../data/dados-api.js';
import { createFavoriteButton } from '../utils/favorites.js';

function init() {
    exibirDadosFaro('dados-faro');

    // Botão de favorito em cada entrada do índice
    document.querySelectorAll('.section-index > li').forEach((item) => {
        const link = item.querySelector('a');
        const titleEl = item.querySelector('.si-title');
        const url = link?.getAttribute('href');
        if (!titleEl || !url) return;
        const pageId = 'page-' + url.replace('.html', '');
        const i18nKey = titleEl.getAttribute('data-i18n');
        item.appendChild(createFavoriteButton(pageId, 'page', () => titleEl.textContent.trim(), url, i18nKey ? { i18nKey } : {}));
    });
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
