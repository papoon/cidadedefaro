// apply-translations.js - Pure translation logic shared by the browser (src/intl/i18n.js)
// and the build (scripts/build-en.mjs, under jsdom).
//
// No globals here: no window, localStorage or Node. The caller passes the root
// (document in the browser, dom.window.document in jsdom).

const TEXT_NODE = 3;

// Get nested translation using dot notation (e.g., "nav.home")
export function getNested(translations, key) {
    let value = translations;
    for (const k of key.split('.')) {
        if (value && typeof value === 'object' && k in value) {
            value = value[k];
        } else {
            return null;
        }
    }
    return value;
}

// Replace only the first non-empty text node (preserve child elements)
function replaceTextNodes(element, translation) {
    for (const node of Array.from(element.childNodes)) {
        if (node.nodeType === TEXT_NODE && node.textContent.trim()) {
            node.textContent = translation;
            return;
        }
    }
    element.innerHTML = translation;
}

function setAttrs(element, attrList, value) {
    attrList.split(',').map((a) => a.trim()).forEach((a) => element.setAttribute(a, value));
}

// Only strings are translations: an array or object would be converted to text by innerHTML,
// skipping the markup check in npm run check (scripts/check-content.mjs)
function stringAt(translations, key) {
    const value = getNested(translations, key);
    return typeof value === 'string' ? value : null;
}

// Apply translations to every element with data-i18n under root
export function applyTranslations(root, translations) {
    root.querySelectorAll('[data-i18n]').forEach((element) => {
        const translation = stringAt(translations, element.getAttribute('data-i18n'));

        if (translation) {
            const attr = element.getAttribute('data-i18n-attr');
            if (attr) {
                setAttrs(element, attr, translation);
            } else if (element.getAttribute('data-i18n-html') === 'true') {
                // Explicit HTML mode: translations are trusted (our own JSON files)
                element.innerHTML = translation;
            } else if (element.tagName === 'SPAN') {
                element.textContent = translation;
            } else if (element.querySelector('.favorites-count, .notice-label, .notice-disclaimer')) {
                replaceTextNodes(element, translation);
            } else {
                element.innerHTML = translation;
            }
        }

        // Secondary translation attributes (data-i18n2, data-i18n-attr2)
        const key2 = element.getAttribute('data-i18n2');
        const attr2 = element.getAttribute('data-i18n-attr2');
        if (key2 && attr2) {
            const translation2 = stringAt(translations, key2);
            if (translation2) setAttrs(element, attr2, translation2);
        }
    });
}
