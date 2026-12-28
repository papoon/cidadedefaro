<p align="center">
  <a href="https://faroformoso.pt">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="assets/branding/logo/logo-horizontal-dark.svg">
      <img src="assets/branding/logo/logo-horizontal-light.svg" alt="Faro Formoso — viver, descobrir e participar" width="360">
    </picture>
  </a>
</p>

<p align="center">
  Guia gratuito para viver e visitar Faro, em português e inglês.<br>
  <a href="https://faroformoso.pt">faroformoso.pt</a> ·
  <a href="https://faroformoso.pt/en/">English</a> ·
  <a href="https://faroformoso.pt/sugestoes.html">Sugestões</a> ·
  <a href="https://github.com/papoon/cidadedefaro/issues">Issues</a>
</p>

<p align="center">
  <a href="https://github.com/papoon/cidadedefaro/actions/workflows/deploy.yml"><img src="https://github.com/papoon/cidadedefaro/actions/workflows/deploy.yml/badge.svg" alt="Deploy"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/licen%C3%A7a-ISC-0f5872" alt="Licença ISC"></a>
</p>

---

O Faro Formoso junta numa só página o que quem vive em Faro, ou está de passagem, costuma ter de procurar em
vários sítios: urgências e farmácias, autocarros e barcos para as ilhas, praias, o que fazer hoje, contactos da
Câmara e dos serviços públicos.

É um projeto independente e não oficial, sem ligação à Câmara Municipal de Faro. Não tem backend, publicidade nem
tracking: é um site estático, publicado no GitHub Pages, que também se instala como app (PWA).

## O que tem

- **Saúde e urgências**: onde ir agora, centros de saúde, farmácias, qualidade do ar e pólenes. Estas páginas e a
  inicial funcionam offline desde a primeira visita.
- **Deslocações**: transportes públicos, chegar do aeroporto, mobilidade, barcos e horários das ilhas.
- **Lazer**: praias (mar, índice UV), o que fazer hoje (com feriados e fora de época) e um planeador de atividades
  que propõe um roteiro conforme o tempo, o orçamento e quem vai.
- **Viver em Faro**: guias para novos residentes, estudantes da Universidade do Algarve e seniores; problemas
  frequentes e a quem os reportar.
- **Mapa** com camadas e "perto de mim" (a posição é arredondada a ~100 m antes de sair do browser).
- **Restaurantes e alojamento**, com filtros.
- Avisos do IPMA e alertas locais, pesquisa, favoritos guardados no dispositivo, modo escuro, alto contraste,
  tamanho de letra e navegação por voz.

## Fontes de dados

Os dados em tempo real vêm de APIs abertas. Contactos, moradas e horários são verificados à mão, com a fonte e a
data registadas em [docs/VERIFICACAO_DADOS.md](docs/VERIFICACAO_DADOS.md) (última revisão: novembro de 2026). O site
avisa quando um dado tem mais de 180 dias.

| Fonte | Uso | Licença |
|-------|-----|---------|
| [Open-Meteo](https://open-meteo.com) | Previsão do tempo (`src/data/tempo.js`) | CC BY 4.0 |
| [Open-Meteo Marine](https://open-meteo.com/en/docs/marine-weather-api) | Ondulação, temperatura da água e marés indicativas em `praias.html` (`src/data/mar.js`) | CC BY 4.0 |
| [Open-Meteo Air Quality (CAMS)](https://open-meteo.com/en/docs/air-quality-api) | Índice UV, qualidade do ar e pólenes (`src/data/ar-uv.js`) | CC BY 4.0 |
| [IPMA](https://api.ipma.pt) | Avisos meteorológicos para o distrito de Faro (`src/data/avisos-ipma.js`) | Dados abertos IPMA |
| [OpenStreetMap / Overpass](https://www.openstreetmap.org) | Mapa e pontos de interesse (`src/data/mapa.js`); verificação de moradas, telefones e horários em `assets/data/` | ODbL |
| [INE](https://www.ine.pt) | População do concelho, Censos 2021 (`assets/data/municipio-faro.json`) | — |
| [VisitPortugal](https://www.visitportugal.com) | Verificação de alojamentos (`assets/data/hoteis.json`) | — |
| [Câmara de Faro](https://www.cm-faro.pt), [gov.pt](https://www.gov.pt), SNS, FAGAR | Verificação de contactos | — |
| Páginas oficiais dos locais | Preços e horários do planeador (`assets/data/atividades.json`): [Museu Municipal](https://www.cm-faro.pt/pt/menu/1802/museu-municipal-de-faro.aspx), [Ciência Viva](https://ccvalg.pt/web/cont.php?id=52), [Milreu](https://bilheteira.patrimoniocultural.gov.pt/pt/monument/35), [Ilha Deserta](https://www.ilhadeserta.com/en/shuttle-ferry), barcos da Câmara; [Turismo do Algarve](https://visitalgarve.pt) para confirmar. O que não está confirmado aparece «a confirmar», com ligação. | — |
| [Tally](https://tally.so) | Formulário de sugestões, embebido só em `sugestoes.html` (Tally BV, Bélgica) | — |

## Desenvolvimento

As páginas usam partials EJS (`<%- header %>`) que só o Vite substitui, por isso abrir o `index.html` diretamente ou
servi-lo com `python -m http.server` não funciona.

Com Docker, sem Node.js instalado:

```bash
git clone https://github.com/papoon/cidadedefaro.git
cd cidadedefaro
docker compose up            # http://localhost:5173, com hot-reload
```

O container (`cidadedefaro-dev`, Node 24) monta o repositório em `/app`. Os outros comandos correm lá dentro:

```bash
docker exec cidadedefaro-dev sh -c "cd /app && npm run check && npm test"
```

Com Node.js 22.12 ou mais recente, `npm ci` e `npm run dev`.

| Comando | |
|---------|---|
| `npm run dev` | Servidor de desenvolvimento; o inglês vê-se com `?lang=en` |
| `npm run build` | Build em `dist/`, incluindo as páginas inglesas em `dist/en/` (`scripts/build-en.mjs`) |
| `npm run preview` | Serve o build em `http://localhost:4173` |
| `npm run check` | Chaves PT/EN, sitemap, navegação, hreflang, service worker, CSP, links `tel:` |
| `npm test` | Testes unitários (Vitest + jsdom) |

Cada push para `main` corre `npm ci --ignore-scripts`, `check`, `test` e `build`, e publica o resultado no GitHub
Pages ([deploy.yml](.github/workflows/deploy.yml)). Se um passo falhar, nada é publicado.

### Stack

HTML, CSS e JavaScript sem framework. Vite para o build multi-página, EJS para os partials partilhados
(`src/partials/`), Leaflet e OpenStreetMap para o mapa, um sistema de i18n próprio (`src/intl/`) e um service worker
para o modo offline. As páginas inglesas são HTML estático gerado depois do build, não traduções no browser.

### Estrutura

```
*.html             uma página por ficheiro, listadas em scripts/pages.mjs
src/partials/      cabeçalho, navegação, rodapé, meta e scripts comuns
src/core/          arranque (main.js)
src/data/          APIs e dados: tempo, mar, avisos, mapa, barcos, restaurantes, …
src/ui/            comportamento das páginas: acessibilidade, alertas, planeador, …
src/utils/         pesquisa, favoritos, PWA, sanitização, …
src/intl/          i18n
assets/data/       JSON lidos em runtime
assets/lang/       traduções (pt.json, en.json)
assets/styles/     CSS
scripts/           build das páginas inglesas e verificações
tests/             testes unitários
docs/              roadmap, verificação de dados, alertas
sw.js              service worker
```

### Adicionar uma página

1. Criar o `.html` na raiz com os partials (`metaCommon`, `header`, `footer`, `scriptsCommon`).
2. Acrescentá-la a `htmlPages` em `scripts/pages.mjs`.
3. Ligá-la em `src/partials/navigation.html` e pôr as duas entradas (PT e `/en/`) em `sitemap.xml`.
4. Pôr as chaves de tradução em `pt.json` e em `en.json`.
5. Correr `npm run check`, que lista o que ainda falta.

## Contribuir

Correções de dados, traduções e código são bem-vindas, por pull request ou pelo
[formulário de sugestões](https://faroformoso.pt/sugestoes.html). Antes de abrir um pull request:

- todo o texto visível tem tradução real em PT e em EN;
- nada de `<script>` inline, `onclick=` ou `innerHTML` com dados dinâmicos (a CSP e o `npm run check` rejeitam-nos);
- o que muda funciona com leitor de ecrã e em modo escuro;
- `npm run check`, `npm test` e `npm run build` passam;
- se mexer no `package.json`, o `package-lock.json` vai no mesmo commit (o CI usa `npm ci`).

Falhas de segurança reportam-se em privado, como explicado em [SECURITY.md](SECURITY.md).

Mais documentação: [ROADMAP](docs/ROADMAP.md) · [alertas](docs/ALERTAS.md) · [verificação de dados](docs/VERIFICACAO_DADOS.md) · [CHANGELOG](CHANGELOG.md)

## Licença

O código está sob a licença [ISC](LICENSE). Ficam de fora:

- o nome, os logótipos e a identidade visual "Faro Formoso" (`assets/branding/`), que não são licenciados para uso
  fora do projeto ([assets/branding/README.md](assets/branding/README.md));
- os dados de terceiros, que mantêm a licença da fonte (OpenStreetMap ODbL, Open-Meteo CC BY 4.0, IPMA, INE e
  restantes fontes oficiais);
- as fontes tipográficas, sob a SIL Open Font License (`assets/fonts/OFL-*.txt`).

---

Feito e mantido por [@papoon](https://github.com/papoon). O site é e continuará gratuito; se lhe for útil, pode
[apoiar no Buy Me a Coffee](https://www.buymeacoffee.com/faroformoso).
