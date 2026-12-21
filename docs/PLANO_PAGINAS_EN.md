# Plano técnico: páginas EN reais em `/en/`

> Estado: **aplicado (2026-12-01).** Verificação no browser feita a 2026-12-21 (ver *Resultado*, no fim). Falta o Search Console. Item A1 de [PLANO_TRAFEGO.md](PLANO_TRAFEGO.md).

## Porquê

Hoje cada página tem um só HTML, em PT. A versão inglesa é `?lang=en`, e `src/intl/i18n.js` traduz no browser
depois de um `fetch`. O canonical de cada página aponta para o URL PT, e por isso o Google trata `?lang=en`
como duplicado. A descrição, o `og:*` e o `og:locale` ficam sempre em PT.

**Objetivo:** cada página passa a existir como HTML estático em PT (`/praias.html`) e em EN
(`/en/praias.html`). Cada versão tem canonical próprio, `hreflang` recíproco e entrada no sitemap. O site
continua 100% estático e sem backend.

**Antes de começar:** no Search Console, ver em *Páginas → Porque é que as páginas não estão indexadas* se os
`?lang=en` aparecem como "Duplicada, o Google escolheu um canónico diferente". Guardar os números atuais para
comparar depois.

## Decisões

| Decisão | Escolha | Porquê |
|---|---|---|
| Onde gerar o EN | **Pós-build:** `scripts/build-en.mjs` lê `dist/*.html` (já com os bundles com hash) e escreve `dist/en/*.html` | Não toca no Rollup. Os bundles JS/CSS são partilhados pelas duas línguas e não há um segundo build |
| Como traduzir | A lógica de `applyTranslations()` sai de `i18n.js` para um módulo puro, usado no browser e no build (com `jsdom`, que já é devDependency) | Uma só implementação. O HTML estático EN fica igual ao que o browser produzia |
| Estrutura de URLs | `/en/<página>.html` e `/en/` para a home | Funciona no GitHub Pages sem configuração e é o padrão que o Google recomenda (subpasta) |
| Seletor de língua | Passa de `<button>` a `<a href>` para a página irmã | Os links entre línguas ficam rastreáveis pelo Google, e funciona sem JS |
| `?lang=` antigo | Redireciona no cliente para o URL novo | Não parte links já partilhados |
| `npm run dev` | Mantém a troca de língua em runtime (sem `/en/`) | O `/en/` só existe depois do build. Em dev, o comportamento atual chega |

## Alterações

### 1. Extrair a tradução para um módulo puro: `src/intl/apply-translations.js` (novo)
- `export function applyTranslations(root, translations)` e `export function getNested(translations, key)`.
  Copiar a lógica atual de `i18n.js` (`data-i18n`, `data-i18n-attr`, `data-i18n-html`, `data-i18n2`/
  `data-i18n-attr2`, `replaceTextNodes`).
- Sem acessos globais: nada de `window`, `localStorage` ou `Node`. Trocar `Node.TEXT_NODE` por `3`. A função
  recebe o `document` (browser) ou o `dom.window.document` (jsdom).
- `src/intl/i18n.js` passa a importar o módulo e chama `applyTranslations(document, translations)`.
  Não há mudança de comportamento.

### 2. Metadados traduzíveis nas páginas (`*.html` na raiz)
- Acrescentar `data-i18n` + `data-i18n-attr="content"` a:
  - `meta name="description"` → `meta.<página>.description`
  - `og:title`, `twitter:title` → `meta.<página>.og_title`
  - `og:description`, `twitter:description` → `meta.<página>.og_description`
- Chaves novas em `assets/lang/pt.json` (copiar o texto atual) e em `en.json` (**tradução real**, ver
  [.claude/CLAUDE.md](../.claude/CLAUDE.md)). São cerca de 22 páginas × 3 chaves.
- O `<title>` já tem `data-i18n` (ex. `pages.beaches_title`). Confirmar que todas o têm.
- `hreflang` no `<head>` de cada página, igual nas duas versões:
  ```html
  <link rel="alternate" hreflang="pt" href="https://faroformoso.pt/praias.html">
  <link rel="alternate" hreflang="en" href="https://faroformoso.pt/en/praias.html">
  <link rel="alternate" hreflang="x-default" href="https://faroformoso.pt/praias.html">
  ```
  Na home: `https://faroformoso.pt/` e `https://faroformoso.pt/en/`. É uma troca mecânica dos `?lang=pt` e
  `?lang=en` atuais (`sed`), mais o `x-default` nas páginas que não o têm.
- Acrescentar `<meta property="og:locale:alternate" content="en_GB">` nas páginas PT.

### 3. Raiz do site para JS em runtime: `src/utils/site-root.js` (novo)
Dentro de `/en/`, os caminhos relativos resolvem contra `/en/` e partem:
- `fetch('assets/lang/en.json')` em `i18n.js:20`;
- `fetch('assets/data/...')` em `hoteis.js`, `farmacias.js`, `barcos.js` (`DATA_URL`) e `alertas.js`
  (`ALERTS_URL`);
- `new URL('assets/...', location.href)` em `restaurantes.js:24` e `dados-api.js:25`;
- **`new URL('./sw.js', location.href)` em `src/utils/pwa.js:9`**. Dentro de `/en/`, a página tentaria
  registar `/en/sw.js` (404) e a versão EN ficava sem offline.

O que fazer:
- `export function siteUrl(path)`: resolve `path` contra a raiz do site, lida de
  `document.documentElement.dataset.root` (`""` em PT e `"../"` em EN, posto pelo build) e com `""` por
  omissão. Devolve `new URL(root + path, location.href).href`.
- Trocar as chamadas acima por `siteUrl('assets/...')` e `siteUrl('sw.js')`. O SW continua na raiz com
  scope `/`, que já cobre `/en/`.
- Os links entre páginas (`praias.html`, `mapa.html?camada=...` em `search.js`, `voice-navigation.js` e na
  navegação) **ficam relativos de propósito**. Dentro de `/en/` continuam em EN.
- Antes de fechar, auditar `grep -rn "'assets/\|\"assets/\|location.href" src`.

### 4. `src/intl/i18n.js`: escolha da língua e seletor
- **Língua inicial:** se `<html data-static-lang="en|pt">` existir (posto pelo build em todas as páginas),
  é essa. `?lang=` e `localStorage` só contam em dev (`import.meta.env.DEV`), como hoje.
- **Redireções** (só em produção, com `location.replace`, antes de aplicar traduções):
  - `?lang=en` numa página PT → URL `/en/` equivalente. `?lang=pt` numa página EN → URL PT.
  - Preferência guardada `guiafaro-lang=en` numa página PT → `/en/`. O Googlebot não guarda
    `localStorage`, por isso não é afetado.
- **`switchLanguage(lang)`:** em produção, guarda a preferência e navega para `href` do link da outra língua.
  Em dev, mantém o `loadLanguage(lang)` atual.
- Nas páginas pré-renderizadas, continuar a carregar o JSON da língua, porque `t()` é usado por conteúdo
  dinâmico (listas, mapa, alertas) e pelos eventos `i18nLoaded`/`languageChanged`. Voltar a aplicar
  traduções já aplicadas não altera nada.

### 5. Seletor de língua: `src/partials/header.html` e `assets/styles/style.css`
- `<button data-lang="pt|en" onclick=...>` passa a `<a data-lang="pt|en" hreflang="pt|en" href="#">`. O build
  põe o `href` certo por página. Em dev, o `i18n.js` calcula-o a partir de `location.pathname`.
- `aria-pressed` passa a `aria-current="true"` na língua atual (é navegação, não um toggle).
- `style.css:411-424`: os seletores `#lang-switcher button` passam a `#lang-switcher a` (ou ficam os dois),
  mantendo o foco visível e o estado `.active`.

### 6. `scripts/build-en.mjs` (novo)
`package.json`: `"build": "vite build && node scripts/build-en.mjs"`. O CI (`deploy.yml`) já corre
`npm run build`, por isso não muda.

Para cada página em `htmlPages` (importar a lista de um módulo partilhado, ver 8), exceto `demo-alertas.html`:
1. Ler `dist/<página>.html` com `new JSDOM(html)`, sem executar scripts.
2. `applyTranslations(document, en)` com o `assets/lang/en.json`.
3. `<html lang="en" data-static-lang="en" data-root="../">`.
4. Canonical e `og:url` → `https://faroformoso.pt/en/<página>` (home: `/en/`). `og:locale` → `en_GB`,
   `og:locale:alternate` → `pt_PT`.
5. **Reescrever URLs relativos de recursos:** em `src`, `href`, `srcset` e `content` de `link`, `script`,
   `img`, `source`, `a` e `meta[itemprop=image]`, todo o URL relativo que **não seja uma página** (o caminho
   não acaba em `.html` e não começa por `#`, `?`, `mailto:` nem `tel:`) leva o prefixo `../`. Exemplos:
   `./assets/main-<hash>.js` → `../assets/main-<hash>.js`, e `assets/docs/x.pdf` → `../assets/docs/x.pdf`.
   Os links para páginas ficam iguais.
   - O CSS com hash usa `url(./font-<hash>.woff2)`, relativo ao próprio CSS, por isso não precisa de mudança.
   - Se encontrar `style="...url(...)"` inline com caminho relativo, **falha o build** com uma mensagem clara.
     Hoje não há nenhum, e é preferível falhar a deixar passar.
6. Seletor: `a[data-lang=pt]` → `href="../<página>"` e `a[data-lang=en]` → `href="<página>"` com
   `class="active" aria-current="true"`.
7. JSON-LD da home: `url` → `https://faroformoso.pt/en/`, `description` em EN (chave `meta.index.description`).
8. Escrever em `dist/en/<página>.html`.
9. **Aviso de cobertura:** contar os nós de texto não vazios dentro de `<main>` que não estão debaixo de um
   elemento com `data-i18n`, e listar por página os que ficam em PT na versão EN. É só aviso, mas mostra o que
   falta traduzir (`--strict` faz falhar).

Na mesma passagem, nas páginas **PT** em `dist/`: `data-static-lang="pt" data-root=""` e o `href` do seletor
(`a[data-lang=en]` → `en/<página>`, `a[data-lang=pt]` → `<página>` ativo).

Funções puras exportadas para testes: `rewriteAssetUrl(url)` e `pageUrls(page)` (canonical PT/EN).

### 7. `sitemap.xml`
- Para cada página indexável, **duas** entradas `<url>`: PT e EN. Cada uma com os três `xhtml:link`
  (`pt`, `en`, `x-default`). Passa de 22 para 44 entradas.
- Manter à mão (como hoje). O `check-site` valida (ver 9).

### 8. `sw.js` e lista de páginas partilhada
- Mover `htmlPages` de `vite.config.js` para `scripts/pages.mjs` (`export const htmlPages = [...]`).
  Importar em `vite.config.js`, `build-en.mjs` e `check-site.mjs`, para que haja uma só lista.
- `sw.js`:
  - `PRECACHE_URLS`: acrescentar `'./en/index.html'` e `'./en/offline.html'`;
  - `HTML_PAGES`: acrescentar a versão `./en/` de cada página que já lá está;
  - fallback offline: se `new URL(request.url).pathname.startsWith('/en/')`, servir `./en/offline.html`,
    senão `./offline.html` (`sw.js:143`);
  - **bump de `CACHE_VERSION`** (`v14` → `v15`).

### 9. `scripts/check-site.mjs`
- Cada página indexável tem no `sitemap.xml` o URL PT **e** o URL `/en/`, com alternates recíprocos.
- Cada página tem `hreflang` `pt`, `en` e `x-default` no `<head>`, já no formato novo (sem `?lang=`).
- `meta.<página>.description/og_title/og_description` existem em PT e EN para cada página indexável.
- `sw.js` tem as versões `./en/` das páginas que exige em PT.

### 10. Testes (`tests/`, Vitest + jsdom)
- `apply-translations.test.js`: texto, atributo, modo HTML, `replaceTextNodes`, `data-i18n2`, chave em falta
  (o elemento fica igual).
- `build-en.test.js`: `rewriteAssetUrl` para `./assets/x.js`, `assets/x.pdf`, `praias.html`,
  `mapa.html?camada=a`, `#topo`, `https://...`, `mailto:`, `data:`; `pageUrls('index.html')` dá `/` e `/en/`.
- `site-root.test.js`: `siteUrl('assets/x.json')` com `data-root` `""` e `"../"`.

## Fora deste plano
- Mais línguas (FR/ES/DE, item 5.3 de FEATURES_RECOMENDADAS). Esta estrutura serve para elas: um
  `/<lang>/` e um JSON a mais.
- Traduzir o conteúdo que hoje não tem `data-i18n` (o aviso do passo 6.9 dá a lista).
- Imagens de partilha EN (item A3 de PLANO_TRAFEGO).

## Ordem de implementação (commits pequenos)
1. Extrair `apply-translations.js` e `site-root.js`, trocar os caminhos em runtime e criar os testes. Não
   muda nada visível.
2. Chaves `meta.*` e `data-i18n` nos metadados das páginas.
3. `scripts/pages.mjs`, `build-en.mjs` e o script `build`.
4. Seletor como link, redireções em `i18n.js` e CSS.
5. `hreflang`, `sitemap.xml`, `sw.js` (bump) e `check-site.mjs`.

## Verificação
- `docker exec cidadedefaro-dev sh -c "cd /app && npm run check && npm test && npm run build"`
- No `dist/`:
  - `ls dist/en/*.html | wc -l` = número de páginas menos `demo-alertas`;
  - `grep -L 'lang="en"' dist/en/*.html` não lista nada;
  - `grep -l 'href="./assets\|src="./assets' dist/en/*.html` não lista nada (tudo com `../`);
  - `grep -c 'rel="canonical" href="https://faroformoso.pt/en/' dist/en/*.html` dá 1 em cada.
- `npm run preview`, abrir `/en/praias.html`:
  - o conteúdo, `<title>` e a description estão em EN *com o JS desligado* (DevTools → Disable JavaScript);
  - o separador Network não tem 404 (JSON de dados, `en.json`, bundles, `sw.js` registado na raiz);
  - o seletor leva a `/praias.html` e volta;
  - `/praias.html?lang=en` redireciona para `/en/praias.html`;
  - modo offline: `/en/mapa.html` visitado antes abre, e uma página EN nunca visitada mostra `en/offline.html`;
  - mapa, restaurantes, barcos, alertas IPMA e favoritos funcionam em EN;
  - foco por teclado e modo escuro no seletor.
- Depois do deploy: no Search Console, *Inspeção de URL* de `https://faroformoso.pt/en/praias.html` →
  "Testar URL publicado" (o HTML renderizado está em EN, e o canonical declarado e o escolhido pelo Google
  coincidem). Pedir a indexação das páginas principais, reenviar o `sitemap.xml` e comparar com os números
  guardados ao fim de 4 a 8 semanas.

### Resultado (2026-12-21, em https://faroformoso.pt, Chrome)

| Ponto | Resultado |
|---|---|
| 44 URLs do sitemap: resposta 200, `lang`, canonical, `og:url`, `og:locale` e `hreflang` | ✅ sem erros |
| `/en/praias.html` com o JavaScript desligado | ✅ título, description e texto em inglês |
| Pedidos com erro (46 páginas) | ⚠️ `print.css` era bloqueado pela CSP em quase todas as páginas: corrigido em `vite.config.js`. `favicon.ico` dá 404 em `/en/offline.html` (sem efeito visível) |
| `sw.js` registado na raiz | ✅ |
| Seletor de língua, ida e volta (mantém a query e a âncora) | ✅ |
| `?lang=en` e `?lang=pt` antigos | ✅ redirecionam |
| Offline (build local) | ✅ páginas em cache abrem; as que não estão mostram a página offline da língua certa |
| Barcos, mar, UV, mapa e avisos do IPMA | ✅ |
| Favoritos | ⚠️ a lista não aparecia, em PT e EN: corrigido em `src/utils/favorites.js` |
| Restaurantes | ⚠️ funciona, mas em `/en/` as etiquetas dos cartões (Morada, Zona, Preço…), o contador e as descrições estão em português |
| Foco por teclado e modo escuro no seletor | ✅ |
