// i18n.js - Internationalization system for Faro Formoso
//
// Two modes:
// - Static (production build): scripts/build-en.mjs writes every page as static HTML in
//   Portuguese (/page.html) and English (/en/page.html), with <html data-static-lang="pt|en">.
//   The page language is fixed; the switcher is a link to the sibling page. Old ?lang= links
//   and a saved preference redirect to the right URL.
// - Dynamic (npm run dev, or a page the build does not pre-render): one HTML file, translated
//   in the browser from ?lang=, the saved preference, or Portuguese by default.
// In both modes the language JSON is loaded, because t() is used by dynamic content. Static
// pages already have their text, so they load <lang>.runtime.json: only the keys the scripts
// use (scripts/runtime-dictionary.mjs, written by the build). Dynamic mode loads the full file.

import { applyTranslations as applyTo, getNested } from './apply-translations.js';
import { siteUrl } from '../utils/site-root.js';

const LANGS = ['pt', 'en'];
// <html lang>: with the region, so screen readers pick a European Portuguese / British voice
const HTML_LANG = { pt: 'pt-PT', en: 'en-GB' };
const STORAGE_KEY = 'guiafaro-lang';
const staticLang = LANGS.includes(document.documentElement.dataset.staticLang)
    ? document.documentElement.dataset.staticLang
    : null;

// Current language and translations cache
let currentLang = staticLang || 'pt';
let translations = {};

function readPref() {
    try { return localStorage.getItem(STORAGE_KEY); } catch (e) { return null; }
}

function savePref(lang) {
    try { localStorage.setItem(STORAGE_KEY, lang); } catch (e) { /* storage unavailable */ }
}

function switcherLink(lang) {
    return document.querySelector(`#lang-switcher [data-lang="${lang}"]`);
}

// URL of this page in another language (static mode): the switcher's href, keeping the
// current query string (minus ?lang=) and hash.
function siblingUrl(lang) {
    const link = switcherLink(lang);
    if (!link || !link.getAttribute('href')) return null;
    const url = new URL(link.getAttribute('href'), location.href);
    const params = new URLSearchParams(location.search);
    params.delete('lang');
    url.search = params.toString();
    url.hash = location.hash;
    return url.href;
}

// Where a static page should send the visitor, or null to stay: ?lang=, then the saved choice.
// GitHub Pages answers any missing address with /404.html, the Portuguese page, also under /en/;
// there, without a saved choice, the visitor goes to the English one (/en/404.html).
export function redirectTarget() {
    const urlLang = new URLSearchParams(location.search).get('lang');
    const pref = readPref();
    const pathLang = staticLang === 'pt' && location.pathname.startsWith('/en/') ? 'en' : null;
    const wanted = LANGS.includes(urlLang) ? urlLang : (LANGS.includes(pref) ? pref : pathLang);
    if (!LANGS.includes(wanted) || wanted === staticLang) return null;
    return siblingUrl(wanted);
}

// Initialize i18n system
function initI18n() {
    if (staticLang) {
        const target = redirectTarget();
        if (target) {
            location.replace(target);
            return;
        }
        // Keep the query string and hash when switching language
        for (const lang of LANGS) {
            const link = switcherLink(lang);
            const href = siblingUrl(lang);
            if (link && href) link.setAttribute('href', href);
        }
    }

    document.querySelectorAll('#lang-switcher [data-lang]').forEach((link) => {
        link.addEventListener('click', (event) => {
            if (staticLang) {
                // The link navigates by itself; remember the choice for the next visit
                savePref(link.dataset.lang);
            } else {
                event.preventDefault();
                switchLanguage(link.dataset.lang);
            }
        });
    });

    if (staticLang) {
        loadLanguage(staticLang, { save: false });
    } else {
        // ?lang=pt|en takes precedence, then the saved preference, then Portuguese
        const urlLang = new URLSearchParams(location.search).get('lang');
        const savedLang = readPref();
        loadLanguage(LANGS.includes(urlLang) ? urlLang : (LANGS.includes(savedLang) ? savedLang : 'pt'));
    }
}

// Load language file and apply translations
async function loadLanguage(lang, { save = true } = {}) {
    try {
        const file = staticLang ? `${lang}.runtime.json` : `${lang}.json`;
        const response = await fetch(siteUrl(`assets/lang/${file}`));
        if (!response.ok) {
            throw new Error(`Failed to load language file: ${lang}`);
        }

        translations = await response.json();
        currentLang = lang;

        if (save) savePref(lang);

        document.documentElement.setAttribute('lang', HTML_LANG[lang]);
        applyTranslations();
        updateLanguageSwitcher();

        // Dispatch event for other components
        document.dispatchEvent(new CustomEvent('i18nLoaded', { detail: { language: lang } }));
        document.dispatchEvent(new CustomEvent('languageChanged', { detail: { language: lang } }));
    } catch (error) {
        console.error('Error loading language:', error);
        // Fallback to Portuguese if there's an error (dynamic mode only)
        if (lang !== 'pt' && !staticLang) {
            loadLanguage('pt');
        }
    }
}

// Apply translations to all elements with data-i18n attribute
function applyTranslations() {
    applyTo(document, translations);
}

// Switch to a different language. Static mode: save the choice and go to the sibling page.
// Dynamic mode: translate in place.
function switchLanguage(lang) {
    if (!LANGS.includes(lang) || lang === currentLang) return;
    if (staticLang) {
        savePref(lang);
        const target = siblingUrl(lang);
        if (target) location.href = target;
        return;
    }
    loadLanguage(lang);
}

// Mark the current language in the switcher
function updateLanguageSwitcher() {
    for (const lang of LANGS) {
        const link = switcherLink(lang);
        if (!link) continue;
        const active = lang === currentLang;
        link.classList.toggle('active', active);
        if (active) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
    }
}

// Get current language
function getCurrentLanguage() {
    return currentLang;
}

// Get translation for a specific key
function getTranslation(key) {
    return getNested(translations, key);
}

// Initialize on DOM ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initI18n);
} else {
    initI18n();
}

// Export functions for use in other scripts
window.i18n = {
    switchLanguage,
    getCurrentLanguage,
    loadLanguage,
    getTranslation,
    t: getTranslation // alias for convenience
};
