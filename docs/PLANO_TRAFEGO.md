# Plano: funcionalidades para trazer mais tráfego

> Estado: **proposta, por aplicar.** Os passos de [MONETIZACAO.md](MONETIZACAO.md) e
> [PLANO_APOIOS_INSTITUCIONAIS.md](PLANO_APOIOS_INSTITUCIONAIS.md) dependem de ter números de tráfego. Este doc
> junta o que pode fazê-los crescer, ordenado por impacto e esforço.

Tudo aqui respeita a promessa do site: **sem publicidade, sem tracking e 100% estático.**

## Diagnóstico (novembro 2026)

### O problema principal: a versão inglesa é invisível no Google
- Todas as páginas têm um `<link rel="canonical">` fixo para o URL PT (ex. `praias.html`:
  `https://faroformoso.pt/praias.html`).
- Os `hreflang="en"` (no HTML e no `sitemap.xml`) apontam para `?lang=en`. Esse URL serve **o mesmo HTML em
  PT**. A tradução acontece só no browser, em `src/intl/i18n.js` (`initI18n()` lê `?lang=` e depois faz
  `fetch` do JSON).
- O Google lê o canonical do HTML inicial: "a página verdadeira é a PT". Por isso trata `?lang=en` como
  duplicado e não o indexa como página inglesa. A `meta description`, o `og:*` e o `og:locale="pt_PT"`
  também ficam sempre em PT.
- Para um guia de Faro, o público que pesquisa em inglês (turistas, expats, nómadas digitais) é
  provavelmente o maior. Hoje esse público quase não nos encontra.

### Outras lacunas
- Só `index.html` tem dados estruturados (JSON-LD `WebSite` e `Place`).
- Só a home tem `og:image`. As outras páginas partilham sem imagem (`twitter:card summary`), e no WhatsApp,
  Facebook ou Reddit isso rende menos cliques.

### O que já está bem
`sitemap.xml` com 22 URLs e alternates, `robots.txt`, títulos e descriptions únicos por página, PWA
instalável, páginas rápidas e sem scripts de terceiros.

---

## A. SEO técnico (maior impacto, sem conteúdo novo)

### A1. Páginas EN reais em `/en/` (impacto alto · esforço médio-alto)
**Plano técnico detalhado:** ver [PLANO_PAGINAS_EN.md](PLANO_PAGINAS_EN.md).

- Um passo de build em `vite.config.js`, junto da renderização EJS dos partials, gera
  `dist/en/<página>.html` para cada entrada de `htmlPages`. Aplica `assets/lang/en.json` aos `data-i18n` no
  HTML estático com a mesma lógica de `applyTranslations()` em `src/intl/i18n.js` (de preferência numa
  função partilhada, para não divergirem).
- Em cada página EN:
  - `<html lang="en">`, `<title>`, `meta description`, `og:title`/`og:description`/`og:url`,
    `og:locale="en_GB"`;
  - canonical **próprio**: `https://faroformoso.pt/en/praias.html`.
- Em cada página PT: o canonical mantém-se, e os `hreflang` passam a apontar para `/praias.html` e
  `/en/praias.html`, com `x-default` para PT.
- **Chaves em falta:** a `meta description` e as tags `og:*` não têm `data-i18n` hoje. Acrescentar chaves
  `meta.<página>_description` e `meta.<página>_og_title` em PT e EN.
- **Pontos de atenção:**
  - caminhos relativos (`assets/...`, `src/...`) dentro de `/en/`: usar `../` ou caminhos absolutos;
  - o seletor de língua passa a navegar entre `/x.html` e `/en/x.html`, em vez de só trocar o JSON;
    `?lang=en` deve redirecionar para `/en/`, para não partir links antigos;
  - `sitemap.xml`: uma entrada `<url>` por língua, cada uma com os dois alternates;
  - `sw.js`: acrescentar as páginas `/en/` a `HTML_PAGES` e fazer bump de `CACHE_VERSION`;
  - `scripts/check-site.mjs`: validar que cada página PT tem a sua irmã EN e os `hreflang` recíprocos.
- **Remendo, se A1 ficar para depois** (esforço baixo, resolve só em parte): tirar os `hreflang ?lang=en`
  que contradizem o canonical, para não mandar sinais contraditórios ao Google. Não traz tráfego EN, só
  limpa. A recomendação continua a ser fazer A1.

### A2. Dados estruturados (JSON-LD) por página (impacto médio · esforço baixo)
- `BreadcrumbList` em todas as páginas (Início → Secção), gerado num partial.
- `praias.html`: `Beach`/`TouristAttraction` para a Ilha do Farol, a Culatra, a Ilha Deserta e a Praia de Faro.
- `problemas-frequentes.html`: `FAQPage`. O Google mostra hoje FAQ rich results sobretudo a sites oficiais
  e de saúde, mas o markup ajuda a compreensão da página e as respostas de motores com IA.
- `historia-faro.html`: `Place`/`LandmarksOrHistoricalBuildings` para os monumentos.
- Só dados verdadeiros e verificáveis. Nada de `Review`/`AggregateRating`.
- Validar com o Rich Results Test e o validador do schema.org.

### A3. Imagem de partilha por página (impacto médio · esforço baixo)
- Uma imagem 1200×630 por página principal em `assets/branding/og/` (paleta e Fraunces do design system,
  título da página e farol). Versão EN quando A1 existir.
- `og:image`, `og:image:width/height`, `og:image:alt` e `twitter:card="summary_large_image"`.

### A4. Search Console ✅ e Bing Webmaster Tools (impacto indireto · esforço baixo)
- Google Search Console: já configurado. Confirmar que o `sitemap.xml` está submetido e sem erros.
- Bing Webmaster Tools: por fazer. Dá para importar o site diretamente do Search Console. O Bing também
  alimenta o DuckDuckGo e o ChatGPT search.
- Ver que consultas já trazem impressões: indicam que páginas novas (secção B) valem a pena.
- Em **Páginas → Porque é que as páginas não estão indexadas**, ver se aparecem URLs `?lang=en` como
  "Duplicada, o Google escolheu um canónico diferente". Isso confirma o diagnóstico de A1.
- Atualizar o `lastmod` do sitemap só quando a página muda de facto.

**Base de comparação** (Search Console → *Desempenho*, últimos 28 dias; *Páginas* para a indexação):

| Data | Impressões | Cliques | Impressões em `/en/` | Cliques em `/en/` | Páginas indexadas | `/en/` indexadas | `?lang=en` duplicadas |
|---|---|---|---|---|---|---|---|
| 2026-12-21 | 1393 | 11 | 309 | 1 | _por preencher_ | _por preencher_ | _por preencher_ |

Somas da lista *Páginas principais* (50 URLs; período por confirmar): PT 1015 impressões e 5 cliques, `/en/`
309 e 1, URLs antigos `?lang=` 69 e 5. Podem não coincidir com o total do gráfico, que conta por propriedade.
Com mais impressões: `saude.html` (411, 1 clique), `historia-faro.html` (162, 2), `praias.html` (84, 0),
`en/saude-onde-ir-agora.html` (55, 0), `mobilidade.html` (52, 0).

Posição média por tema (2026-12-21, separador *Consultas*, 0 cliques em todas):

| Tema | Consultas de referência | Posição |
|---|---|---|
| USF pelo nome | `usf al gharb`, `usf faro`, `usf golfinho`, `usf ossonoba`, `usf ria formosa` (62 impressões) | 10,8 (de 8,4 a 13,3) |
| Farmácia do Patacão | `farmacia patacao` (16) | 8,3 |
| Horário dos barcos | `faro ferry timetable 2026 pdf` / `horarios barcos farol` | 8,0 / 27,3 |
| História | `historia de faro`, `faro historia` | 10,5 / 11,0 |
| Centro de saúde (genérico) | `centro saude faro` | 23,3 |
| Hospital | `hospital de faro` / `hospital faro` | 29,5 / 41,5 |
| Restaurantes e alojamento | `faro restaurants` / `alojamento faro` / `faro where to stay` | 31,6 / 27,3 / 64,0 |

---

## B. Páginas novas para pesquisas com muita procura

Cada página é uma porta de entrada nova. As escolhidas respondem a pesquisas recorrentes, sobretudo em inglês.
Seguir a checklist de nova página: `htmlPages` em `vite.config.js`, `src/partials/navigation.html`,
`sitemap.xml`, `sw.js` e i18n PT/EN (ver [.claude/CLAUDE.md](../.claude/CLAUDE.md)). Confirmar todos os
dados em fontes oficiais antes de publicar.

| # | Página | Pesquisas-alvo | Reutiliza | Esforço |
|---|---|---|---|---|
| B1 | **Roteiros:** Faro em 1 dia, em fim de semana, com crianças (= 3.1 de [FEATURES_RECOMENDADAS.md](FEATURES_RECOMENDADAS.md)) | "things to do in Faro", "Faro itinerary", "Faro 1 day" | pontos do `mapa.html`, `historia-faro.html`, `praias.html` | Médio |
| B2 | **Passeios de um dia a partir de Faro:** Olhão, Tavira, Loulé, Ria Formosa, costa de Lagoa | "day trips from Faro", "Faro to Tavira train" | `chegar-a-faro.html`, `transportes.html` | Médio |
| B3 | **Agenda de eventos** com filtro hoje / fim de semana / mês (= 3.4, `assets/data/eventos.json`) | eventos sazonais: Festival F, Feira de Santa Iria, Concentração de Motos | `oque-fazer-hoje.html`, `localAlerts` | Médio |
| B4 | **Feriados e horários especiais:** feriados nacionais e o municipal (7 de setembro), o que abre e o que fecha | "feriado Faro", "Faro public holiday open" | `oque-fazer-hoje.html` (secção "Domingo e Fora de Época") | Baixo |
| B5 | **Mercado municipal e compras:** horários, o que há, onde fica | "mercado municipal Faro horário" | `mapa.html` | Baixo |
| B6 | **Estacionamento em Faro** como página própria, se a secção de `mobilidade.html` não aparecer no Search Console | "parking Faro centro", "estacionamento Faro" | `src/data/mobilidade.js` | Baixo |

B4 e B3 trazem **visitas repetidas**: as pessoas voltam todos os anos ou todos os meses.

---

## C. Partilha e visitas repetidas (sem tracking)

### C1. Botão "Partilhar" (esforço baixo)
- `navigator.share` em telemóvel. Quando não existe, "Copiar link" com `navigator.clipboard`.
- Num partial comum, incluído via `scriptsCommon`. Construir o DOM com `createElement`/`textContent`, nunca
  com `innerHTML`.
- Chaves i18n `ui.share`, `ui.share_copied` (PT/EN).

### C2. Cartaz com QR para imprimir (esforço baixo)
- Uma página `print`-friendly (já existe `assets/styles/print.css`) com um QR para uma página escolhida, ex.
  "Barcos para as ilhas → `praias.html`", para alojamentos locais, cafés e juntas afixarem.
- O QR é gerado no build ou em SVG estático, sem serviço externo.
- Traz tráfego direto e liga à opção 6 (B2B para alojamentos) de [MONETIZACAO.md](MONETIZACAO.md).

### C3. Widget incorporável "Próximo barco para as ilhas" (esforço médio)
- Uma página mínima (`widget-barcos.html`) que lê `assets/data/barcos.json` e mostra o próximo barco e o
  último regresso, com o link "Faro Formoso" para o site.
- Outros sites (alojamentos, blogs) usam um `<iframe>`, o que dá backlinks e visitas.
- A CSP está numa `<meta>`, e aí o browser ignora `frame-ancestors`. Só funciona como header HTTP, que o
  GitHub Pages não deixa definir. Por isso, hoje qualquer página pode ser incorporada noutro site, e o widget
  funciona sem mudanças. Para impedir o embed das outras páginas, seria preciso um CDN à frente (ex. Cloudflare,
  com um header `frame-ancestors 'none'` exceto em `widget-barcos.html`).

### C4. Instalação da PWA
O prompt já existe (`src/utils/` e `pwa-install-modal.css`). Não é preciso código novo. Basta acompanhar se
as instalações sobem com os outros pontos (Cloudflare Analytics não mede isto diretamente; ver
[PLANO_CLOUDFLARE_ANALYTICS.md](PLANO_CLOUDFLARE_ANALYTICS.md)).

---

## D. Distribuição (não é código, mas é onde nascem os primeiros backlinks)

- **Comunidades:** r/algarve, r/portugal, grupos de expats no Facebook, fórum de Faro no TripAdvisor.
  Responder a perguntas concretas ("último barco da Culatra?") com o link da página certa. Sem spam, sem
  publicações em massa.
- **Entidades locais:** juntas de freguesia, Universidade do Algarve, Turismo do Algarve. Pedir um link na
  secção de "links úteis" deles (liga a [PLANO_APOIOS_INSTITUCIONAIS.md](PLANO_APOIOS_INSTITUCIONAIS.md)).
- **GitHub:** README com descrição, captura de ecrã, link do site e `topics` (faro, algarve, pwa,
  open-data).
- **OpenStreetMap:** o site usa dados do OSM. Melhorar os dados de Faro no OSM melhora o próprio site.

---

## Ordem recomendada

1. **A4**: registar o Bing (o Search Console já está) e guardar os números atuais como base de comparação.
2. **A1** (páginas EN reais): o maior ganho isolado.
3. **A2 + A3** (JSON-LD e imagens de partilha): baratos e somam a A1.
4. **B1 / B2** (roteiros, passeios de um dia): as pesquisas EN com mais procura.
5. **C1** (botão Partilhar), depois **B4** e **B3**.
6. **C2 / C3** quando houver contacto com alojamentos.

Medir no Search Console antes e depois de cada passo (impressões, cliques e consultas por língua).
