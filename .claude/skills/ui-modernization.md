# UI — Faro Formoso Editorial Design System

Single source of truth for frontend design decisions. The executable version lives in:

- [assets/styles/style.css](../../assets/styles/style.css) — tokens, fonts, base type, site chrome
  (masthead, nav, index, colophon), shared components (buttons, forms, tables, callouts, entries,
  search, favorites, home, weather, maps).
- [assets/styles/components.css](../../assets/styles/components.css) — page-family components
  (timeline, emergency, recycling bins, hotel/restaurant entries, simulators…).
- [src/partials/icons.html](../../src/partials/icons.html) — the inline SVG icon sprite.

If this document and the CSS disagree, fix the drift rather than picking one.

## Direction: a printed city guide, not an app template

The site reads like a well-edited pocket guide (think Monocle / Wallpaper* city guides, newspaper
layouts): **typography and rules do the work, not boxes, shadows and gradients.** It is still a
public-utility tool used by residents, tourists and elderly people, so legibility and quick access
to urgent information always beat decoration.

Things this design deliberately does **not** do (they were the "AI template" tells of the old UI):

- No emoji as icons — anywhere (HTML, i18n JSON, JS-generated markup, map markers).
- No gradients (`linear-gradient`) on chrome, buttons or cards. No decorative wave SVGs.
- No grids of identical shadowed rounded cards with icon + title + blurb.
- No hover "lift" (`translateY`) or scale effects. Hover = colour/underline change.
- No coloured `border-left: 4px` callout stripes.
- No floating circular buttons stacked down the right edge — tools live in the masthead.
- No fade-in-on-scroll for content.

## Tokens

All colour comes from tokens on `:root` (light) and `html.dark-mode` (dark). High contrast mode
(`html.high-contrast`, in `accessibility.css`) overrides the same tokens with black/white/yellow.
Both classes, and the saved font size, are set on `<html>` before the first paint by
`assets/js/display-prefs.js` (never on `body`). Never hardcode a hex in new CSS.

| Token | Light | Use |
|---|---|---|
| `--paper` | `#f6f1e7` | Page background |
| `--paper-2` | `#ede5d5` | Tinted bands, neutral callouts, hover |
| `--surface` | `#fbf8f2` | Inputs, dropdowns, modals |
| `--rule` | `#d6cbb7` | Hairline rules between items |
| `--rule-strong` | `#1d2428` | Heavy editorial rules (top of lists, under page headers) |
| `--ink` | `#1d2428` | Headings, strong text |
| `--ink-2` | `#353d42` | Body text |
| `--ink-3` | `#5d605a` | Meta / muted text (≥ 5:1 on paper) |
| `--ink-4` | `#8a867c` | Placeholders, disabled, input borders |
| `--ria` / `--ria-deep` / `--ria-tint` | `#0f5872` / `#0a3e51` / `#e0eae8` | Links and actions; info callouts |
| `--terra` / `--terra-tint` | `#a84f26` / `#f2dfd0` | **Numbering and highlights only** (section numbers, active nav underline, featured badge) |
| `--danger` / `--danger-tint` | `#a3301d` / `#f5ddd6` | Emergency numbers, destructive actions, errors |
| `--warn` / `--warn-tint` | `#7d5200` / `#f2e4c4` | Warnings |
| `--ok` / `--ok-tint` | `#2b6439` / `#dfece0` | Success / confirmation / contact channels — never decorative |
| `--color-focus-ring` | `#ffca4f` | Keyboard focus — never reuse for anything else |

Legacy names (`--color-ocean-700`, `--color-sand-100`, `--color-text`, …) are kept as aliases at the
bottom of `:root` so older stylesheets keep working. Use the new names in new CSS.

Radius is nearly square (`--radius-sm` 2px … `--radius-lg` 4px). Shadows (`--shadow-md/lg`) are only
for things that float above the page: dropdowns, the index panel, toasts, modals.

Stacking uses only the `--z-*` tokens on `:root` (style.css), never a raw number: `raised` 1 ·
`popover` 10 · `dropdown` 20 · `masthead` 100 · `tab-bar` 200 · `floating` 300 (back to top) · `bar`
400 (install bar, voice button) · `menu` 500 (accessibility menu, masthead with the Índice panel open) ·
`modal` 600 · `toast` 700 · `alert` 800 · `skip-link` 900. Maps (`#mapa`, `.map-container`…) are
`isolation: isolate`, so Leaflet's own z-indexes stay inside the map and never cover a dropdown.

## Typography

Self-hosted in `assets/fonts/` (SIL OFL, licences alongside), declared with `@font-face` at the top
of `style.css`. `font-display: swap`, latin + latin-ext subsets via `unicode-range`. Not preloaded on
purpose: measured on a slow connection, the preloads took bandwidth from the CSS and delayed the first
paint by ~0.2–0.3 s, to remove a small reflow when Fraunces arrives; `optional` would mean Chrome never
shows Fraunces (not even from the service worker cache).

- **Fraunces** (variable, `opsz` + `wght`) — `--font-display`: `h1`–`h3`, wordmark, ledes, entry
  titles, big numbers (temperatures, phone numbers, emergency numbers, timeline dates).
- **Atkinson Hyperlegible** — `--font-body`: all body text, UI, labels. Chosen for low-vision
  legibility (important for `idosos.html`).
- Small-caps label voice (`.kicker` and friends): body font, `--font-size-xs`, 700, `letter-spacing:
  .09em`, uppercase, `--ink-3`. Use it for section kickers, meta labels, column headings.
- Scale: `--font-size-xs` .8125 · `sm` .9375 · `base` 1.0625 · `lg` 1.25 · `xl` 1.5 ·
  `2xl` fluid ~1.6–2.25 · `3xl` fluid 2.5–4.5rem (page `h1`).
- Body line-height 1.65; long text capped at `--measure` (68ch).
- `h4` is body-font bold, not serif.
- **Sentence case** for every title, button, label and nav item, in PT and EN: only the first word and
  proper names take a capital ("Limpar filtros", "Onde ir agora", "Farmácias de serviço"; a document's
  own name, like "Política de Privacidade", may keep its capitals when quoted in running text).

## Layout

- `main` is centred at `--page-max` (1180px) with `--gutter` side padding.
- **Every content page opens with `<section class="hero">`** containing the page's only `<h1>` and a
  lede `<p>`. It is styled as an editorial page header (huge serif title, serif lede, heavy rule
  below). The masthead wordmark is not a heading.
- Top-level `main > section`s are separated by hairline rules. Their first `h2`/`h3` gets an
  automatic terracotta section number (`01`, `02`… via CSS counters, hidden from assistive tech).
  Add `.no-number` to opt out (disclaimers, link lists, the 404 page's links).
- **Heading outline**: `h1` (hero) → `h2` for each top-level section → `h3` for sub-headings inside it;
  levels never skip. Section titles are compact (1.375rem, a weak `:where()` rule in style.css); a display
  section opts in to a large title with a plain class rule (`.emergency-card`, `.tempo-section`,
  `.off-season`…). A section whose content needs no visible title still gets an `.sr-only` `h2`.
- "Article" sections (`.service-card`, `.transport-card`, `.info-section`, `.about-section`,
  `.privacy-section`, … or any section with `.is-article`) become a two-column layout ≥ 900px: sticky
  title on the left (4/12), content on the right (8/12).
- **"Nesta página"** (`.page-toc`, `src/ui/page-toc.js`) for long pages, opt-in with `<main data-page-toc>`:
  a folded block under the page header on phones; ≥ 900px `main.has-page-toc` turns the left column into
  a sticky index of the sections (current one in terracotta, `aria-current="location"`) and each section's
  title goes back above its text. Every listed section needs a fixed `id` in the HTML.
- Repeated items are **entries**, not cards: a 1px `--rule-strong` top border, serif title, muted
  meta, laid out in auto-fill columns (`.entry-grid`, or the page-family grids in
  `components.css`). Use `.entry` for new ones.

## Site chrome

- **Masthead** (`src/partials/header.html`): kicker + tool row (language, theme, notifications;
  `accessibility.js` and `voice-navigation.js` put their buttons in its `.tool-slot`s), serif wordmark +
  tagline, global search (`search.js` replaces `.search-slot`), then the nav between a heavy and a thin
  rule. The slots keep each control's room from the first paint (`html.js`, `html.voice-nav-supported`;
  "Room for the controls the JS adds" in style.css), so the masthead does not grow when the JS arrives —
  on a phone the search box alone pushed the page down 58 px, and with 130% text, when the tool row also
  wrapped, 138 px. A new control the JS adds to the masthead needs its own slot, the same size. The tool row
  wraps onto a second line with large text; keep it that way. On phones the masthead is
  compact: smaller wordmark, no tagline and no nav row (the tab bar replaces it). The skip link
  ("Saltar para o conteúdo", `.skip-link`) is the first element of the partial, so it is the first
  thing Tab reaches; it targets `#main-content`, which every page's `<main>` has.
- **Nav** (`src/partials/navigation.html`): max 7 primary links + favourites + the **Índice** button,
  which opens a panel listing every page in numbered groups (behaviour in `src/core/main.js`:
  `aria-expanded`, Esc and click-outside close). Current page = terracotta underline via
  `aria-current="page"` (set in `main.js`). New pages go in the index panel; only promote to the
  primary row if it's top-7 important.
- **Tab bar** (phones, `src/partials/footer.html`): Início · Mapa · Saúde · Hoje · Índice. Its Índice button
  opens the same panel, which on phones sits just above the bar wherever the page is scrolled (focus
  moves into it; Esc returns to the button). Favourites are in the panel. Keep labels short and use the
  same name for a page everywhere ("Lazer", "O que fazer hoje" / "Hoje").
- **Colophon** (`src/partials/footer.html`): dark ink band, columns for mission, sources, project
  links, donation.
- **Icons**: `<svg class="icon" aria-hidden="true"><use href="#i-name"></use></svg>`, ids listed in
  `src/partials/icons.html` (Lucide-derived, ISC). Always pair with visible text or an
  `aria-label` on the control. Add new symbols to the sprite rather than inlining paths.
  ⚠ i18n: `data-i18n` on a non-`<span>` element replaces its `innerHTML` — put the key on a child
  `<span>` next to the icon, never on the element that contains the `<svg>`.

## Components (all in style.css unless noted)

- **Buttons**: `.btn` (ink outline, fills ink on hover), `.btn-primary` (solid Ria — one per view),
  `.btn-secondary`, `.btn-outline`. In-list text actions (`.btn-maps`, `.btn-map`, `.btn-website`,
  `.external-link`) are underlined links, not buttons. `.btn-call-large` is the urgent red call button.
  Min height 2.75rem (44px).
- **Callouts**: `.callout` + `--info | --warn | --urgent | --ok`, tinted background, small-caps
  heading, no side stripe. Legacy names (`.info-box`, `.warning-box`, `.tips-box`, `.contact-box`,
  `.schedule-box`, `.highlight-box`, …) map onto the same look.
- **Tags**: `.tag` (and legacy `.activity-tag`, `.servico-badge`, …) — 1px outline, small caps-ish,
  no fill.
- **Filters**: `.filter-btn` / `.filter-checkbox` — outline; selected = solid ink. Each group of
  filters is a `<fieldset>` with a `<legend>` (restaurants, hotels), so a screen reader names the group.
- **Search boxes**: one clear button only — the site's `×` (`#clear-search`, `.search-clear-btn`,
  `hidden` while the box is empty, shown with `.hidden = false`); the browser's own cancel button is
  hidden in those boxes.
- **Toasts** (`.notification`): ink background, paper text, `--radius-sm`, `--shadow-lg`, no coloured
  stripe (an error toast uses `--danger` as its background); `width: max-content` capped at
  `min(92vw, 28rem)` (with `left: 50%` alone it wraps at half the screen); above the tab bar on phones.
  Screen readers get the text from one persistent `role="status"` region, not from a new element each
  time (see `showToast` in `src/ui/voice-navigation.js`).
- **Tables**: plain semantic markup; ruled, small-caps header, tabular numerals. Wrap wide tables in
  `.table-scroll`.
- **Home** (`index.html`): `.urgent-line` first in `<main>`, right under the nav (112 / SNS 24 /
  pharmacies / where to go now — keep it there; it must be on the first screen at every size), then
  `.home-hero` (headline + Arco da Vila line drawing),
  `.fact-row` (weather + municipality), `.section-index` (numbered table of contents),
  `.home-closing`.
- **Phone numbers**: always a `tel:` link, so a phone can call with one tap. On its own after a
  label: `<a href="tel:289870870" class="phone-link" translate="no">289 870 870</a>`. Inside a
  translated sentence: a plain `<a href="tel:…">` in the `pt.json`/`en.json` value (on a `<span>`, add
  `data-i18n-html="true"`). Emergency grids: the whole `<a class="emergency-item" href="tel:…">` is the
  link. Numbers from data: `phoneLink()` from `src/utils/phone-link.js`. `npm run check` fails on a
  9-digit number without a link; short numbers (112, 1400) are up to you.
- **Install invitation** (`pwa-install.css`, `src/utils/pwa-install-prompt.js`): a bar at the
  bottom, above the tab bar — never a modal, never takes focus, never on the health pages.
- **Triage** (`.triage-now`, `saude-onde-ir-agora.html`): the page opens with "Qual é a gravidade?" —
  risk to life → 112 (red `.btn-call-large`) first, then SNS 24. The 112 button stays on the first phone
  screen; don't put anything above it but the page header.
- **Map page** (`mapa.html`): map first on phones — only the title, the buttons and one sideways-scrolling
  row of category chips (`.filtros-chips`) come before it; status, intro, search, list and layers follow.
  ≥ 1024px: controls and list on the left, the map sticky on the right (`#mapa-section` grid).
- **Listing cards** (restaurants, hotels — `src/utils/listing-card.js`): small-caps meta line
  (`.listing-meta`: type · category · zone · price), serif name, the description in body ink
  (`.listing-description`), then address / hours / phone with sprite icons (`.listing-details`, labels for
  screen readers only). No label/value tables; prices in ink.
- **Long filter sets** fold into `<details class="filters-section">`; the summary shows how many are on
  (`.filters-active-count`), so a folded panel still tells the list is filtered.
- **Alerts** (`alerts.css`, `src/ui/alerts.js`): only `warning`/`important` get `role="alert"`
  (interrupts a screen reader); the rest are `role="status"`.
- **Map pins**: `.map-pin` with `--pin` colour + sprite icon, used in Leaflet `divIcon`s.
- Page families (`components.css`): timeline, emergency numbers, recycling bins (the one place
  literal colour is information), hotel/restaurant entries, simulators, premium guide, offline.

## Dark mode

Token-driven only: `html.dark-mode` redefines the tokens and everything re-themes. **Do not add
`html.dark-mode .component { … }` rules** — if something looks wrong in dark mode, it's using a
hardcoded colour; switch it to a token. The only exceptions are the colophon background and text on
saturated fills (`.btn-call-large`, `.map-pin`, `.favorites-count`).

## Accessibility checklist

- [ ] Contrast ≥ 4.5:1 body / 3:1 large text & UI, in light, dark **and** high-contrast modes.
- [ ] One `<h1>` per page (in `.hero`); heading levels never skip.
- [ ] Visible `:focus-visible` (global rule; don't override).
- [ ] Keyboard: Índice panel, a11y menu, search results, modals all operable with Tab/Enter/Esc.
- [ ] Icon-only controls have `aria-label`; decorative SVGs have `aria-hidden="true"`.
- [ ] Touch targets ≥ 44×44px.
- [ ] Dynamic updates use `aria-live` (see `alerts.js`, weather widget).
- [ ] Respect `prefers-reduced-motion` (global rule in `style.css`).
- [ ] Works at 200% zoom and with the a11y font-size control (it scales the root `font-size`).
- [ ] `hidden` really hides: a global `[hidden] { display: none !important }` in `style.css` beats
  any component `display`, so no per-component `X[hidden]` rules are needed.

## Rules

**Do**
- Use tokens for every colour, space, radius and shadow.
- Reuse `.hero`, `.entry`, `.callout`, `.btn`, `.tag`, table/form base styles.
- Test at 1280, 768 and 375px; light, dark and high contrast; PT and EN.
- Add new pages to `htmlPages` in `scripts/pages.mjs`, the Índice panel in `navigation.html`, and
  `sitemap.xml`.
- Add PT **and** EN strings for every new `data-i18n` key, with real translations.

**Don't**
- Add a `<style>` block or `style=""` attribute to a page — put it in `components.css`.
- Use emoji, gradients, hover lifts, or a new accent colour.
- Use `innerHTML` / string-built HTML for dynamic or data-driven text — build nodes with
  `createElement` + `textContent` (see `renderHoteis` in `src/data/hoteis.js`,
  `renderFavoritesList` in `src/utils/favorites.js`).
- Use green decoratively or reuse `--color-focus-ring`.

## New-page checklist

1. [ ] Uses `metaCommon`, `header`, `footer`, `scriptsCommon` partials.
2. [ ] Opens with `<section class="hero">` + single `<h1>` + lede.
3. [ ] Listed in `htmlPages` (`scripts/pages.mjs`), the Índice panel, and `sitemap.xml`.
4. [ ] No inline styles; only tokens; only shared components (or a new family in `components.css`).
5. [ ] PT + EN strings.
6. [ ] Accessibility checklist above.
7. [ ] Offline: every page is saved by the service worker once it has been opened with a connection.
   Only a page that must work offline before its first visit (like the health pages) goes in `sw.js`
   `PRECACHE_URLS`, PT and `/en/`, with `CACHE_VERSION` bumped.
8. [ ] Verified with a real build: `docker exec cidadedefaro-dev sh -c "cd /app && npm run build"`.
