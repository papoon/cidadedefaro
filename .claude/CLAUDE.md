# Faro Formoso — Project Guidelines

Free, public-utility PWA guide for living in and visiting Faro, Portugal. Bilingual (PT/EN), fully static frontend — no backend.

For any UI/design work (new pages, components, styling, colors), see
[.claude/skills/ui-modernization.md](skills/ui-modernization.md) — the project's single source of
truth for the Faro-inspired design system (palette, typography, spacing, components, a11y checklist).

## Stack

- Plain HTML5 + CSS3 + vanilla JavaScript (ES6+, `type: module`), no framework
- Vite (multi-page app) as build tool — see [vite.config.js](../vite.config.js)
- EJS partials injected into HTML pages at build time from `src/partials/` (header, navigation, footer, common meta/scripts)
- Service worker ([sw.js](../sw.js)) for offline support and caching
- Leaflet.js + OpenStreetMap for interactive maps
- Custom i18n system (`src/intl/i18n.js`) — no i18n library

## Structure

- `*.html` at repo root — one file per page (index, transportes, saude, ambiente, lazer, restaurantes, hoteis, mobilidade, etc.), each listed in `htmlPages` in `scripts/pages.mjs`
  (shared by `vite.config.js`, `scripts/build-en.mjs` and `scripts/check-site.mjs`)
- `src/core/` — app bootstrap
- `src/data/` — static data modules (e.g. `mapa.js`, `restaurantes.js`, `hoteis.js`, `mobilidade.js`, `farmacias.js`, `dados-api.js`)
- `src/ui/` — UI behavior (accessibility, alerts, UX helpers, voice navigation)
- `src/utils/` — search, favorites, PWA install helpers
- `src/intl/` — i18n
- `src/partials/` — shared EJS HTML fragments reused across pages
- `assets/` — styles, images, static assets

## Conventions

- New pages must be added to the `htmlPages` array in `scripts/pages.mjs` or they won't be built.
- Shared header/nav/footer/meta live in `src/partials/*.html` — edit there, not per-page, to change site-wide chrome.
  New scripts common to all pages go in `src/partials/scripts-common.html`; new global stylesheets go in
  `src/partials/meta-common.html`. Never add a manual `<script>`/`<link>` for something already included via
  `scriptsCommon`/`metaCommon` in a page — check first, or it double-loads.
- All user-facing strings must support both Portuguese and English via `src/intl/i18n.js` and
  `assets/lang/pt.json` / `assets/lang/en.json`. When adding a `data-i18n` key, add it to **both** files with an
  actual translation — don't copy the Portuguese string into `en.json` as a placeholder and forget it (this has
  shipped broken before, e.g. `guia_premium.*` keys). Prefer clean, semantic key names (`section.field_name`)
  over auto-generated accent-stripped slugs. Titles, buttons and labels are in sentence case in both languages
  (UI skill, Typography).
- Never render user-supplied or dynamic content via `innerHTML`/string-interpolated HTML (e.g. in `src/ui/alerts.js`).
  Build DOM nodes with `createElement`/`textContent` instead — this codebase had a real XSS bug from exactly this pattern.
  The two remaining templates that take translated text (`src/ui/accessibility.js`, `src/ui/voice-navigation.js`)
  wrap every value in `escapeHtml` from `src/utils/sanitize.js`.
- URLs that come from data (`assets/data/*.json`, OpenStreetMap tags, imported favourites) go through `isHttpUrl`
  (external links) or `isSameOriginUrl` (site pages) from `src/utils/sanitize.js` before becoming an `href`;
  anything else is shown as plain text. Favourites only ever link to this site.
- Translations are inserted with `innerHTML` (`src/intl/apply-translations.js`), so a value in `pt.json`/`en.json`
  may only contain `<strong>`, `<em>` and `<a href>` (https:, `mailto:`, `tel:` or a site page; `target="_blank"`,
  `rel="noopener noreferrer"`). `npm run check` fails on any other markup or attribute. Every leaf value must be a
  string — group with objects, never arrays/numbers: a non-string would skip the markup check, so the check
  rejects it and `applyTranslations` ignores it.
- Every page's CSP (`<meta http-equiv="Content-Security-Policy">`) has `script-src 'self'`, without
  `'unsafe-inline'`: no inline `<script>` (JSON-LD excepted), no `onclick=`/`on*=` attributes and no `javascript:`
  URLs — in pages, partials or HTML strings in `src/`. Put page logic in a module (e.g. `src/ui/<page>.js`, loaded
  with `<script type="module" src="…">`) and use `addEventListener`; `npm run check` enforces this
  (`scripts/check-content.mjs`). `img-src` is `'self' data: https://tile.openstreetmap.org`: a new external image
  host needs the CSP changed on every page. One page-level exception: `sugestoes.html` adds `https://tally.so/widgets/embed.js`
  (that exact file, not the whole host) to `script-src` and `https://tally.so` to `frame-src` (the Tally suggestions
  form, `src/ui/sugestoes.js`, form IDs in `TALLY_FORMS`); keep it on that page only. Anti-bot protection for that
  form lives in the Tally settings, not in the site: submissions go straight from the browser to Tally.
- GitHub Pages can't send HTTP headers, and `X-Frame-Options`, `frame-ancestors`, `X-Content-Type-Options` and HSTS
  are ignored in a `<meta>` — don't add them as metas. Clickjacking is handled by `src/utils/frame-guard.js` (first
  script in `src/partials/scripts-common.html`; it hides the page inside another site's iframe, not on localhost).
- The "perto de mim" Overpass query rounds the person's position to 3 decimals (~100 m, `aproximarCoordenada` in
  `src/data/mapa.js`), as the privacy policy says. Any new request that carries the user's position must be at
  least as coarse — and the policy (`privacy.*` keys + `politica-privacidade.html`) updated if what is sent changes.
- Every phone number is a `tel:` link (patterns in the UI skill: `.phone-link`, a plain `<a href="tel:…">` inside
  translations, `phoneLink()` for numbers from data). A number that is the whole content of an element needs no
  translation key: no `data-i18n` on it.
- The install invitation (`src/utils/pwa-install-prompt.js`) is a non-modal bar: from the second visit, once per
  visit, never on `saude.html`/`saude-onde-ir-agora.html`. It stores only whether the site was visited before, the
  "Agora não" date (30 days) and "Não mostrar novamente". If what it stores changes, update `privacy.local_data_item2`.
- Phones (≤768px) navigate with the tab bar in `src/partials/footer.html`: Início · Mapa · Saúde · Hoje · Índice. The
  masthead nav row is hidden there, so the tab bar's "Índice" button opens the same `#nav-index` panel as the
  masthead one (every `[aria-controls="nav-index"]` button is a toggle, `initNavIndex` in `src/core/main.js`);
  favourites are reached through that panel. One name per page across nav, index, tab bar and `<h1>`: "Lazer" for
  `lazer.html`, "O que fazer hoje" for `oque-fazer-hoje.html` (tab bar: "Hoje").
- Long pages get the "Nesta página" index with `<main … data-page-toc>` plus
  `<script type="module" src="src/ui/page-toc.js">` (today: `viver-em-faro.html`, `problemas-frequentes.html`). It lists
  each `main > section` with a leading `h2`/`h3` and a fixed `id` written in the HTML: ids are never generated from
  the heading text, so links work in both languages. A section without an id is left out (`tests/page-toc.test.js`
  checks both pages).
- Restaurant and hotel cards are built from `src/utils/listing-card.js` (meta line, description, details with
  icons). Values from the data ("Tradicional", "Centro"…) are shown through the matching filter key
  (`VALUE_KEYS` in `src/data/restaurantes.js` / `hoteis.js`): a new category or zone needs that key in both
  language files.
- Keep the site fully static — no backend/server-side logic. Data comes from public/open APIs and sources listed in the root [README.md](../README.md).
- Respect accessibility (WCAG) and dark-mode support already present in `src/ui/accessibility.js` and site-wide styles.
- Newer pages have gone in without being linked from `src/partials/navigation.html` and without a `sitemap.xml`
  entry (e.g. `saude-onde-ir-agora.html`) — when adding a page, add both, not just the `scripts/pages.mjs` entry.
  `npm run check` lists everything a new page still needs (sitemap PT + `/en/`, hreflang, meta keys).
- `assets/js/display-prefs.js` is a classic script in `<head>` (`src/partials/meta-common.html`; the build moves it
  after the stylesheets, `scripts/head-order.mjs`) that runs before the first paint: it sets `html.dark-mode`,
  `html.high-contrast` and the root font size from storage, plus `html.js`, `html.voice-nav-supported` and
  `html.notifications-unsupported`. It repeats the storage keys of `src/ui/ux.js`/`accessibility.js` and the support
  tests of `voice-navigation.js`/`push-notifications.js`: keep them the same. Theme classes live on `<html>`, never
  `body`. Controls the JS adds to the masthead fill slots in `src/partials/header.html` that keep their room from the
  first paint (`.tool-slot`, `.search-slot`): a new one needs a slot of the same size, or the page jumps when the JS
  arrives. The fonts are not preloaded, on purpose (UI skill, Typography).
- z-index only through the `--z-*` tokens on `:root` in `style.css` (the scale is in the UI skill), never a number.

## English pages are static HTML under `/en/`, generated after the Vite build

- `npm run build` = `vite build && node scripts/build-en.mjs`. The post-build step reads each `dist/<page>.html`,
  translates it with `src/intl/apply-translations.js` (the same code the browser uses) and writes
  `dist/en/<page>.html` with its own canonical, `og:locale` and language switcher. It also sets
  `<html data-static-lang data-root>` on both versions. `/en/` exists only in `dist/`; `npm run dev` keeps
  translating in the browser (`?lang=en`).
- Only content with `data-i18n` is translated in `/en/`. Text in `<main>` without it stays Portuguese; the build
  prints a per-page count (`node scripts/build-en.mjs --verbose` lists it after a `vite build`).
- Every page's `<head>` needs `hreflang` `pt`/`en`/`x-default` pointing at `/page.html` and `/en/page.html`, and
  `data-i18n` + `data-i18n-attr="content"` on `description`, `og:title`/`og:description` and the `twitter:*`
  equivalents (keys `meta.<page_slug>.*`). Never link `?lang=` — it now only redirects.
- Runtime paths in JS (`fetch('assets/...')`, the SW URL, icons) must go through `siteUrl()` from
  `src/utils/site-root.js`; a bare relative path 404s from `/en/`. Links between pages stay relative on purpose
  (inside `/en/` they lead to the English pages).
- `sitemap.xml` has two `<url>` entries per page (PT and `/en/`), each with the three alternates.
- `<html lang="pt-PT">` in every page, `en-GB` in `/en/` (set by `build-en.mjs`; `HTML_LANG` in `src/intl/i18n.js`
  for the dynamic mode), so a screen reader does not pick a Brazilian or US voice.
- The Portuguese pages are translated at build time too (`pt.json` applied), so the browser only needs the keys the
  JS uses: the build writes `dist/assets/lang/<lang>.runtime.json` (`scripts/runtime-dictionary.mjs`, ~8 KB with
  gzip instead of ~68 KB) and the static pages load it; `npm run dev` and the `NO_EN` pages load the full file. A key
  used from JS must be written in the source: a quoted literal, or a template literal that starts with the key
  (`` t(`holidays.names.${id}`) ``), never one that starts with a variable (`` t(`${group}.level_${x}`) ``): the
  build cannot find it and the page shows the raw value (`tests/runtime-dictionary.test.js` rejects it).
- JS that adds children to an element with `data-i18n` loses them whenever that element is translated (dev mode,
  a language change): give the translated text its own `<span>` (the panel titles in `oque-fazer-hoje.html`, which
  get the «Aplica-se hoje» badge).
- `404.html`: GitHub Pages serves it for any missing path, at any depth, so the build makes its URLs absolute
  (`ROOT_RELATIVE_PAGES` in `build-en.mjs`, both languages). A missing `/en/…` path (unless the saved language is
  Portuguese), or any missing path when the saved language is English, is sent to `/en/404.html`
  (`redirectTarget()` in `i18n.js`). It is in `NOT_IN_SITEMAP` and `NOT_IN_NAV`.
- `sw.js` precaches only the pages that must work offline before their first visit: `index.html`, `offline.html`,
  `saude.html` and `saude-onde-ir-agora.html`, each as `./x` and `./en/x` (`SW_CORE` in `scripts/check-site.mjs`),
  plus `assets/js/display-prefs.js` and the two runtime dictionaries. Every other page is saved when it is opened
  with a connection, and `offline.html` lists only the pages that really are in the cache.

## The build actually bundles and hashes JS/CSS — don't assume it doesn't

This tripped up a prior session badly, so it's spelled out explicitly:

- `vite.config.js` builds a real multi-page Rollup app (`rollupOptions.input` = every page in `htmlPages`, from `scripts/pages.mjs`).
  Any `<script src="src/...">` or `<link href="assets/styles/...">` referenced **from an HTML entry page** gets
  bundled and renamed to a content-hashed file under `dist/assets/` (e.g. `assets/main-<hash>.js`,
  `assets/mapa-<hash>.js`, `assets/main-<hash>.css`). The built HTML is rewritten to point at these hashed files.
- Separately, `viteStaticCopy` (also in `vite.config.js`) copies `assets/`, `.well-known/`, `sw.js`, etc.
  **verbatim** into `dist/` too. `src/` is deliberately **not** copied (nothing requests it at runtime, so it only
  published the raw sources): never `fetch()` or link a `src/...` path at runtime. The verbatim
  `dist/assets/styles/*.css` copies are **not** what the built pages actually request — they're dead weight left
  over from the copy step. Verify against the actual built HTML's `<script src>`/`<link href>` first
  (`docker exec cidadedefaro-dev npm run build` then `grep` `dist/*.html`).
- Practical implication for `sw.js`: you **cannot** statically list the real JS/CSS bundle URLs in
  `PRECACHE_URLS`/`DATA_FILES` — their filenames are hash-derived and unknown until build time. Don't add raw
  `src/*.js` or `assets/styles/*.css` paths there. Instead rely on the runtime "Cache First" fetch handler
  (already in `sw.js`, matches any `.css`/`.js`/`.json` request) to opportunistically cache the real hashed
  bundles as pages are visited. Only precache things requested at their literal, unhashed path: the core page HTML
  (see `/en/` above), `assets/js/display-prefs.js`, `assets/lang/*.runtime.json` and JSON files fetched at runtime
  via `fetch()` from `assets/data/*.json` (these are not part of the HTML import graph, so Vite doesn't touch them).
- Whenever you touch `sw.js`'s cached asset lists, bump `CACHE_VERSION` — otherwise already-installed clients can
  keep serving a stale cache under the same cache name indefinitely.

## Dependencies — keep `package.json` and `package-lock.json` in sync

- CI (`.github/workflows/deploy.yml`) runs `npm ci --ignore-scripts`, which installs **strictly** from
  `package-lock.json` and fails hard on any drift from `package.json`. No dependency install script runs (today only
  the optional macOS-only `fsevents` has one): a new dependency that really needs its postinstall must get an
  explicit step in the workflow, not a dropped `--ignore-scripts`. If you edit `devDependencies`/`dependencies` in `package.json`,
  you must regenerate the lockfile in the same change (`npm install` inside the dev container, see below), or
  the next push breaks the GitHub Pages deploy.
- `ejs` is a direct dependency (used in `vite.config.js` for partial rendering) — it must be declared in
  `package.json`. It has shipped before as an undeclared, install-order-dependent leftover in `node_modules`,
  which works locally by accident but fails under `npm ci` in CI with
  `Error [ERR_MODULE_NOT_FOUND]: Cannot find package 'ejs'`. If `vite.config.js` ever imports a new package
  directly, declare it as a `devDependency`.
- Before considering a dependency change done, verify with the CI-equivalent sequence, not just `npm install`:
  `npm ci --ignore-scripts` (clean install from lock) followed by `npm run build`. A change that only passes
  `npm install` can still break CI.
- The workflow's actions are pinned by commit SHA with a `# vX.Y.Z` comment, and permissions are least-privilege
  (`contents: read` at the top; only the deploy job gets `pages: write`/`id-token: write`). Keep both when editing
  it. Dependabot (`.github/dependabot.yml`, 7-day cooldown) proposes npm and action updates.

## Running commands — use the Docker dev container, not the host

- The user's host Node version is older than this project requires (Vite 8 needs Node 20.19+/22.12+; vitest 5, jsdom 31 and vite-plugin-static-copy 4 need Node 22+ — the container runs Node 24, same as CI); running
  `npm`/`vite` directly on the host fails or gives misleading errors. Always run through the existing container
  instead of installing/upgrading anything on the host:
  `docker exec cidadedefaro-dev sh -c "cd /app && <command>"` (container name `cidadedefaro-dev`, defined in
  `docker-compose.yml`, bind-mounts the repo at `/app` so host edits are live — no rebuild needed for code
  changes, only if `Dockerfile`/base image itself changes). If the container isn't running, ask before starting
  one rather than trying to install tooling on the host.
- Don't run `rm -rf node_modules` inside the container — the named volume mount can report "Resource busy".
  `npm ci` clears and reinstalls `node_modules` itself, so it's unnecessary anyway.

## Commands

- `npm run dev` — start Vite dev server
- `npm run build` — production build
- `npm run preview` — preview production build locally
- `npm run check` — consistency check (`scripts/check-site.mjs`): PT/EN i18n keys, `data-i18n` keys used in HTML,
  and every `htmlPages` entry present in `sitemap.xml` and navigation/footer; `sw.js` must precache the core pages
  (`SW_CORE`) and may only name pages that exist. Runs in CI; `--warnings` lists
  values identical in PT and EN. It also fails on malformed `tel:`/`sms:` links (digits and a leading `+` only), on
  9-digit phone numbers without a `tel:` link (in HTML, and in translations used as an element's content), on a
  `<span data-i18n>` whose translation has markup but no `data-i18n-html="true"` (it would show as text), and
  warns about `data-verified="YYYY-MM-DD"` blocks older than 180 days (rules in `scripts/check-content.mjs`; use
  `isStale` from `src/utils/stale.js` for the age of any hand-verified data). Page exceptions are the `NOT_IN_*` sets at the top of the script.
- `npm test` — Vitest unit tests in `tests/` (jsdom). Logic files export their classes/functions for tests
  (`export { FavoritesManager }` etc.) — they're already loaded as `type="module"`, so exports are harmless.

(Run all of the above via `docker exec cidadedefaro-dev sh -c "cd /app && <command>"`, not directly on the host.)