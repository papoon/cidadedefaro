// site-root.js - Resolve runtime paths against the site root.
//
// The build writes English pages to /en/, so a relative 'assets/x.json' would
// resolve to /en/assets/x.json (404). scripts/build-en.mjs sets
// <html data-root="../"> on /en/ pages and data-root="" on Portuguese ones;
// without the attribute (npm run dev) the root is the current directory.

export function siteRoot(doc = document) {
    return doc.documentElement.dataset.root || '';
}

export function siteUrl(path, doc = document, base = location.href) {
    return new URL(siteRoot(doc) + path, base).href;
}
