// phone-link.js - Telefone vindo dos dados (restaurantes, hotéis, farmácias) como link tel:,
// para que no telemóvel baste tocar no número para ligar. Mesmo aspeto que os links das páginas:
// <a href="tel:289870870" class="phone-link" translate="no">289 870 870</a>
import { telHref } from './sanitize.js';

/**
 * @param {string} phone - o número como está escrito nos dados ("289 822 647")
 * @returns {HTMLAnchorElement|string} o link, ou o próprio texto se não for um número simples
 */
export function phoneLink(phone) {
    const text = String(phone ?? '');
    const href = telHref(text);
    if (!href) return text;
    const link = document.createElement('a');
    link.className = 'phone-link';
    link.href = href;
    link.setAttribute('translate', 'no');
    link.textContent = text;
    return link;
}
