# 🌟 Faro Formoso

<div align="center">

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)
![PWA](https://img.shields.io/badge/PWA-5A0FC8?style=for-the-badge&logo=pwa&logoColor=white)

**Faro Formoso — viver, descobrir e participar na cidade**

**Guia completo e gratuito para viver e visitar Faro, Portugal**

[🌐 Ver Site](https://faroformoso.pt) • [🐛 Reportar Bug](https://github.com/papoon/cidadedefaro/issues) • [✨ Sugerir Funcionalidade](https://github.com/papoon/cidadedefaro/issues)

</div>

---

## 📋 Sobre o Projeto

O **Faro Formoso** é uma Progressive Web App (PWA) de utilidade pública que oferece informações essenciais sobre a cidade de Faro, Portugal. Desenvolvido de forma independente e completamente gratuito, o guia reúne num único local tudo o que residentes e visitantes precisam saber sobre a cidade.

### 🎯 Objetivo Social

Este projeto tem como missão democratizar o acesso à informação sobre Faro, facilitando o dia a dia de moradores e turistas através de:

- 🚌 **Transportes públicos** e mobilidade urbana
- 🏥 **Serviços de saúde** e farmácias
- 🌿 **Informações ambientais** e sustentabilidade
- 🎭 **Cultura e turismo** com pontos de interesse
- 🍽️ **Restaurantes e hotéis** com informações úteis
- 🏠 **Guia prático** para novos residentes
- 👴👵 **Apoio à terceira idade** com informação acessível para seniores
- ❓ **Problemas frequentes** e suas soluções

---

## ✨ Funcionalidades Principais

- 🌐 **Bilíngue**: páginas em Português e em Inglês (versões estáticas em `/en/`, geradas no build)
- 📱 **PWA**: instalável como app; as páginas essenciais (início, saúde, urgências) funcionam offline desde a primeira visita
- 🌙 **Modo escuro e alto contraste**, tamanho de letra ajustável, aplicados antes do primeiro desenho da página
- ♿ **Acessibilidade**: compatível com leitores de ecrã, WCAG, [declaração de acessibilidade](declaracao-acessibilidade.html)
- 🎙️ **Navegação por voz** nos browsers que a suportam
- ⭐ **Favoritos** guardados só no dispositivo (com exportação e importação)
- 🔍 **Pesquisa global** em todas as páginas
- 🗺️ **Mapa interativo** com camadas e "perto de mim" (Leaflet.js + OpenStreetMap; a posição é arredondada a ~100 m)
- 🌤️ **Dados em tempo real**: tempo, avisos do IPMA, mar, índice UV, qualidade do ar e pólenes
- ⚠️ **Alertas locais** discretos (ver [docs/ALERTAS.md](docs/ALERTAS.md))
- 🗓️ **Planeador de atividades** e **O que fazer hoje**, com feriados e horários fora de época
- 💬 **Sugestões** através de um formulário (Tally) em `sugestoes.html`
- 🔒 **Sem backend, sem publicidade, sem tracking**: 100% estático, com CSP restrita em todas as páginas

---

## 💻 Tecnologias Utilizadas

### Frontend
- **HTML5** - Estrutura semântica e acessível
- **CSS3** - Design responsivo e moderno com flexbox e grid
- **JavaScript (ES6+)** - Funcionalidades interativas e dinâmicas

### PWA & Performance
- **Service Worker** - Cache inteligente e suporte offline
- **Web App Manifest** - Instalação como aplicação nativa
- **LocalStorage** - Armazenamento local de preferências e favoritos

### Bibliotecas & Ferramentas
- **Vite** - Build multi-página (bundles com hash) e servidor de desenvolvimento
- **EJS** - Partials partilhados (cabeçalho, navegação, rodapé, meta) injetados no build
- **Leaflet.js** - Mapas interativos (servido pelo próprio site, sem CDN)
- **OpenStreetMap** - Dados cartográficos abertos
- **Internacionalização (i18n)** - Sistema próprio de tradução (`src/intl/`), sem biblioteca
- **Vitest + jsdom** - Testes unitários

### Padrões & Boas Práticas
- **Responsive Design** - Adaptável a todos os dispositivos (barra de separadores no telemóvel)
- **WCAG Compliance** - Diretrizes de acessibilidade web
- **Progressive Enhancement** - Funcionalidade básica garantida em todos os navegadores
- **Semantic HTML** - Markup significativo para melhor SEO e acessibilidade
- **Segurança** - CSP sem `'unsafe-inline'`, sem `innerHTML` com dados dinâmicos, URLs validados (`src/utils/sanitize.js`)

---

## 🔌 APIs e Fontes de Dados

A informação é compilada a partir de fontes públicas e abertas. Dados em tempo real vêm de APIs abertas; contactos e moradas são verificados manualmente (última revisão: novembro de 2026).

| API/Fonte | Uso no site | URL |
|-----------|-------------|-----|
| 🌤️ **Open-Meteo** | Previsão do tempo (`src/data/tempo.js`) — licença CC BY 4.0 | [open-meteo.com](https://open-meteo.com) |
| 🌊 **Open-Meteo Marine** | Ondulação, temperatura da água e marés indicativas em `praias.html` (`src/data/mar.js`) — licença CC BY 4.0 | [open-meteo.com](https://open-meteo.com/en/docs/marine-weather-api) |
| ☀️ **Open-Meteo Air Quality (CAMS)** | Índice UV em `praias.html`, qualidade do ar e pólenes em `saude.html` (`src/data/ar-uv.js`) — licença CC BY 4.0 | [open-meteo.com](https://open-meteo.com/en/docs/air-quality-api) |
| ⚠️ **IPMA** | Avisos meteorológicos para o distrito de Faro (`src/data/avisos-ipma.js`) — dados abertos do IPMA | [api.ipma.pt](https://api.ipma.pt) |
| 🗺️ **OpenStreetMap / Overpass API** | Mapas e pontos de interesse (`src/data/mapa.js`); verificação de moradas, telefones e horários dos datasets em `assets/data/` — licença ODbL (© OpenStreetMap contributors) | [openstreetmap.org](https://www.openstreetmap.org) |
| 📊 **INE** | População do concelho (Censos 2021) em `assets/data/municipio-faro.json` | [ine.pt](https://www.ine.pt) |
| 🏨 **VisitPortugal** | Verificação de alojamentos em `assets/data/hoteis.json` | [visitportugal.com](https://www.visitportugal.com) |
| 💬 **Tally** | Formulário de sugestões em `sugestoes.html` (`src/ui/sugestoes.js`), embebido só nessa página — Tally BV, Bélgica | [tally.so](https://tally.so) |
| 🏛️ **Fontes oficiais** | Câmara Municipal de Faro, gov.pt / ePortugal, SNS, FAGAR – consultadas para verificar contactos | [cm-faro.pt](https://www.cm-faro.pt) · [gov.pt](https://www.gov.pt) |
| 🗓️ **Planeador de atividades** | Preços e horários de `assets/data/atividades.json`, lidos nas páginas oficiais e guardados com a fonte e a data (os não confirmados aparecem «a confirmar», com ligação): Museu Municipal (Câmara de Faro), Centro Ciência Viva do Algarve, Património Cultural (Milreu), Ilha Deserta (Animaris), horário dos barcos da Câmara; Turismo do Algarve e VisitPortugal para confirmar | [cm-faro.pt](https://www.cm-faro.pt/pt/menu/1802/museu-municipal-de-faro.aspx) · [ccvalg.pt](https://ccvalg.pt/web/cont.php?id=52) · [patrimoniocultural.gov.pt](https://bilheteira.patrimoniocultural.gov.pt/pt/monument/35) · [ilhadeserta.com](https://www.ilhadeserta.com/en/shuttle-ferry) · [visitalgarve.pt](https://visitalgarve.pt) |


---

## 🚀 Como Executar

As páginas HTML usam partials EJS (`<%- header %>`, …) que só são substituídos pelo Vite: abrir o `index.html`
diretamente ou servi-lo com um servidor estático simples (Python, PHP, `http-server`) **não funciona**.

### Opção 1: Com Docker (recomendado)

Não precisa de Node.js instalado na máquina.

```bash
git clone https://github.com/papoon/cidadedefaro.git
cd cidadedefaro
docker compose up
```

O site fica disponível em `http://localhost:5173`, com hot-reload. O container (`cidadedefaro-dev`, Node 24) monta o
repositório em `/app`, por isso as alterações ao código aparecem sem reconstruir a imagem.

Para correr outros comandos dentro do container:

```bash
docker exec cidadedefaro-dev sh -c "cd /app && npm run check"
docker exec cidadedefaro-dev sh -c "cd /app && npm test"
docker exec cidadedefaro-dev sh -c "cd /app && npm run build"
```

Para parar: `Ctrl+C` ou `docker compose down`.

### Opção 2: Com Node.js local

Requer **Node.js 22.12 ou mais recente** (o CI usa Node 24).

```bash
git clone https://github.com/papoon/cidadedefaro.git
cd cidadedefaro
npm ci
npm run dev
```

### Comandos

| Comando | O que faz |
|---------|-----------|
| `npm run dev` | Servidor de desenvolvimento em `http://localhost:5173` (inglês com `?lang=en`) |
| `npm run build` | Build de produção em `dist/`: `vite build` e depois `scripts/build-en.mjs`, que gera as páginas inglesas em `dist/en/` |
| `npm run preview` | Pré-visualização do build em `http://localhost:4173` |
| `npm run check` | Verificação de consistência: chaves PT/EN, sitemap, navegação, hreflang, service worker, CSP, links `tel:` |
| `npm test` | Testes unitários (Vitest + jsdom) em `tests/` |

### Deploy

Cada push para `main` publica o site no GitHub Pages (`.github/workflows/deploy.yml`): `npm ci --ignore-scripts`,
`npm run check`, `npm test` e `npm run build`. Se algum passo falhar, nada é publicado.

**URL de produção**: https://faroformoso.pt/

---

## 📁 Estrutura do Projeto

```
cidadedefaro/
│
├── *.html                             # Uma página por ficheiro (lista em scripts/pages.mjs)
│
├── src/
│   ├── partials/                      # Fragmentos HTML partilhados (EJS)
│   │   ├── meta-common.html           # Meta tags e folhas de estilo comuns
│   │   ├── header.html                # Cabeçalho
│   │   ├── navigation.html            # Navegação e índice
│   │   ├── footer.html                # Rodapé e barra de separadores (telemóvel)
│   │   ├── icons.html                 # Ícones SVG
│   │   └── scripts-common.html        # Scripts comuns
│   ├── core/main.js                   # Arranque da aplicação
│   ├── intl/                          # i18n (i18n.js, apply-translations.js)
│   ├── data/                          # Dados e APIs (tempo, mar, avisos IPMA, mapa, barcos, …)
│   ├── ui/                            # Comportamento das páginas (acessibilidade, alertas, planeador, …)
│   ├── utils/                         # Pesquisa, favoritos, PWA, sanitização, …
│   └── vendor/                        # Leaflet
│
├── assets/
│   ├── styles/                        # CSS (style.css, components.css, print.css, …)
│   ├── data/                          # JSON lidos em runtime (restaurantes, hotéis, farmácias, atividades, …)
│   ├── lang/                          # Traduções (pt.json, en.json)
│   ├── js/display-prefs.js            # Tema e tamanho de letra antes do primeiro desenho
│   ├── fonts/                         # Fontes tipográficas (OFL)
│   └── branding/                      # Logótipos (não licenciados, ver abaixo)
│
├── scripts/                           # Build das páginas inglesas e verificações (check-site.mjs, …)
├── tests/                             # Testes unitários (Vitest)
├── docs/                              # Roadmap, verificação de dados, alertas
├── manifest.json                      # Configuração PWA
├── sw.js                              # Service Worker
├── sitemap.xml                        # Sitemap (PT e /en/)
└── vite.config.js                     # Configuração do Vite com partials
```

### 🔧 Sistema de Partials

O projeto utiliza um **plugin EJS próprio** (em `vite.config.js`, com o pacote `ejs`) para reutilização de componentes HTML através de partials:

- **Partials** são fragmentos HTML reutilizáveis em `src/partials/`
- Durante o build, os partials são injetados nas páginas usando sintaxe EJS (`<%- nomePartial %>`)
- Elimina duplicação de código (header, footer, navigation, scripts)
- Facilita manutenção e garante consistência visual

**Exemplo de uso numa página:**
```html
<!DOCTYPE html>
<html lang="pt-PT">
<head>
    <title>Minha Página</title>
    <%- metaCommon %>
</head>
<body>
    <%- header %>
    <main>
        <!-- Conteúdo específico da página -->
    </main>
    <%- footer %>
    <%- scriptsCommon %>
</body>
</html>
```

---

## 🎨 Páginas Disponíveis

Todas as páginas existem em Português (`/pagina.html`) e em Inglês (`/en/pagina.html`).

### 🔴 Essencial (Uso Diário)
| Página | Descrição | Link |
|--------|-----------|------|
| 🏠 **Início** | Página principal com visão geral | `index.html` |
| 🏥 **Saúde** | Centros de saúde, hospitais, farmácias, qualidade do ar | `saude.html` |
| 🚨 **Saúde: onde ir agora** | Contactos de emergência e urgências | `saude-onde-ir-agora.html` |
| 🚌 **Transportes** | Transportes públicos | `transportes.html` |
| 🗺️ **Mapa** | Mapa interativo da cidade | `mapa.html` |

### 🟠 Serviços (Uso Frequente)
| Página | Descrição | Link |
|--------|-----------|------|
| 🍽️ **Onde comer** | Restaurantes e cafés | `restaurantes.html` |
| 🏨 **Onde ficar** | Hotéis e alojamentos | `hoteis.html` |
| 🛠️ **Problemas frequentes** | Problemas urbanos e soluções | `problemas-frequentes.html` |

### 🟢 Viver (Residentes)
| Página | Descrição | Link |
|--------|-----------|------|
| 🏠 **Viver em Faro** | Guia para novos residentes | `viver-em-faro.html` |
| 🎓 **Estudar em Faro** | Guia para estudantes da Universidade do Algarve | `estudantes.html` |
| 👴👵 **Faro para idosos** | Apoios, serviços e atividades para seniores | `idosos.html` |

### 🔵 Lazer e Turismo
| Página | Descrição | Link |
|--------|-----------|------|
| ✈️ **Chegar a Faro** | Do aeroporto ao centro | `chegar-a-faro.html` |
| 🏖️ **Praias e ilhas** | Barcos, horários, mar e índice UV | `praias.html` |
| 🎭 **Lazer** | Cultura e turismo | `lazer.html` |
| 📅 **O que fazer hoje** | Eventos e atividades, feriados, fora de época | `oque-fazer-hoje.html` |
| 🗓️ **Planeador de atividades** | Roteiro à medida do tempo, interesses, orçamento, grupo e mobilidade, com alternativas para mau tempo | `planeador.html` |
| 💬 **Frases úteis** | Frases em português para visitantes | `frases-uteis.html` |

### ⚪ Mais Informações
| Página | Descrição | Link |
|--------|-----------|------|
| 🌿 **Ambiente** | Sustentabilidade e reciclagem | `ambiente.html` |
| 🚴 **Mobilidade** | Mobilidade sustentável | `mobilidade.html` |
| 📖 **História** | História de Faro | `historia-faro.html` |
| ⭐ **Favoritos** | Os seus locais favoritos | `favoritos.html` |
| ✉️ **Sugestões** | Formulário para sugerir correções e novidades | `sugestoes.html` |
| ℹ️ **Sobre o projeto** | Informações sobre o projeto | `sobre-projeto.html` |
| 🔐 **Política de privacidade** | Que dados são usados e onde ficam | `politica-privacidade.html` |
| 📜 **Termos e condições** | Condições de utilização | `termos-condicoes.html` |
| ♿ **Declaração de acessibilidade** | Estado de conformidade WCAG | `declaracao-acessibilidade.html` |

Páginas técnicas: `offline.html` (sem ligação), `404.html` e `demo-alertas.html` (demonstração interna, só em PT).

### ➕ Adicionar uma página

1. Criar o `.html` na raiz, com os partials (`metaCommon`, `header`, `footer`, `scriptsCommon`)
2. Acrescentá-la a `htmlPages` em `scripts/pages.mjs`
3. Ligá-la em `src/partials/navigation.html` e acrescentar as duas entradas (PT e `/en/`) a `sitemap.xml`
4. Pôr as chaves de tradução em `assets/lang/pt.json` **e** `assets/lang/en.json`
5. Correr `npm run check`: lista o que ainda falta (hreflang, chaves `meta.*`, sitemap, …)

---

## 📚 Documentação

- [docs/ROADMAP.md](docs/ROADMAP.md) — prioridades, etapas e tarefas futuras
- [docs/VERIFICACAO_DADOS.md](docs/VERIFICACAO_DADOS.md) — cada dado confirmado, com fonte e data
- [docs/ALERTAS.md](docs/ALERTAS.md) — como publicar um alerta (`assets/data/alertas.json`)
- [CHANGELOG.md](CHANGELOG.md) — histórico de alterações
- [SECURITY.md](SECURITY.md) — como reportar uma falha de segurança

---

## 🤝 Como Contribuir

Contribuições são bem-vindas! Siga estes passos:

1. Faça **fork** do projeto
2. Crie uma **branch** para a sua funcionalidade (`git checkout -b feature/MinhaFeature`)
3. Faça **commit** das alterações (`git commit -m 'Adiciona MinhaFeature'`)
4. Faça **push** para a branch (`git push origin feature/MinhaFeature`)
5. Abra um **Pull Request**

### Diretrizes de Contribuição

- Siga os padrões de código existentes (HTML, CSS e JavaScript sem framework)
- Todo o texto visível tem tradução em PT **e** EN, com uma tradução real em `en.json`
- Nada de `<script>` inline, `onclick=` ou `innerHTML` com dados dinâmicos (a CSP e o `npm run check` rejeitam-nos)
- Garanta que o código é acessível (WCAG) e funciona em modo escuro
- Antes do pull request: `npm run check`, `npm test` e `npm run build` sem erros
- Ao alterar `package.json`, atualize também o `package-lock.json` (o CI usa `npm ci`)

---

## 📝 Licença

O **código-fonte** é aberto e distribuído sob a licença [ISC](LICENSE).

A licença ISC **não** cobre:
- **Nome, logótipos e identidade visual "Faro Formoso"** (`assets/branding/`) — não são licenciados para uso fora do projeto; ver [assets/branding/README.md](assets/branding/README.md).
- **Dados de terceiros** — mantêm a licença da fonte original: OpenStreetMap (ODbL), Open-Meteo (CC BY 4.0), IPMA, INE e restantes fontes oficiais, cada uma segundo os seus termos.
- **Fontes tipográficas** — SIL Open Font License (ver `assets/fonts/OFL-*.txt`).

O Faro Formoso é um projeto independente e **não oficial**, sem ligação à Câmara Municipal de Faro nem a qualquer entidade pública.

### Condições de Uso
✅ Consulta livre por qualquer pessoa  
✅ Código-fonte disponível para estudo e contribuição  
✅ Finalidade educacional e informativa  
✅ Dados de APIs externas sujeitos às respectivas licenças

---

## 👤 Autor

Desenvolvido e mantido de forma independente como projeto pessoal de utilidade pública.

**GitHub**: [@papoon](https://github.com/papoon)  
**Projeto**: [cidadedefaro](https://github.com/papoon/cidadedefaro)

---

## 💝 Apoiar o Projeto

Este projeto é **100% gratuito** e continuará sempre assim. Se lhe é útil, considere fazer uma doação voluntária:

☕ [Apoiar no Buy Me a Coffee](https://www.buymeacoffee.com/faroformoso)

A sua contribuição ajuda a manter o projeto ativo e a adicionar novas funcionalidades!

---

## 📞 Contacto

- 🐛 **Reportar Bugs**: [Abrir Issue](https://github.com/papoon/cidadedefaro/issues/new)
- 💡 **Sugestões**: [formulário de sugestões](https://faroformoso.pt/sugestoes.html) ou [Abrir Issue](https://github.com/papoon/cidadedefaro/issues/new)
- 📧 **Outras Questões**: Através do GitHub Issues
- 🔒 **Falhas de segurança**: em privado, como explicado em [SECURITY.md](SECURITY.md) (não abrir issue pública)

---

<div align="center">

**Feito com ❤️ para a comunidade de Faro**

⭐ Se este projeto lhe foi útil, considere dar uma estrela no GitHub!

</div>
