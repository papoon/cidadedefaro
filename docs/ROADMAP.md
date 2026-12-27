# Roadmap — Faro Formoso

Estado: **proposta** (27 dezembro 2026), com o que já está feito verificado no código nesse dia (ver
[Estado a 27 dezembro 2026](#estado-a-27-dezembro-2026)). As datas são metas, não compromissos.

Este documento junta num só sítio todos os planos, análises e issues que estavam em `docs/` (ISSUES, FEATURES_RECOMENDADAS,
LACUNAS_DEZEMBRO_2026, ANALISE_VISAO_PLATAFORMA, MONETIZACAO, SECURITY e os 15 `PLANO_*.md`). Esses ficheiros foram
apagados: o que tinham de útil para o trabalho está aqui. Ficam ao lado dois documentos de referência que não são planos:

- [VERIFICACAO_DADOS.md](VERIFICACAO_DADOS.md): cada dado confirmado, com fonte e data. Registar lá cada verificação.
- [ALERTAS.md](ALERTAS.md): como funciona e como se publica um alerta (`assets/data/alertas.json`).

Os códigos `FF-xx` identificam as tarefas; os `#nn` são issues que já existem no GitHub.
**Tipo:** `verificar` (confirmar dados, sem código) · `conteúdo` · `código` · `decisão` · **Esforço:** B baixo · M médio · A alto

---

## 1. Prioridades

1. **Primeiro quem precisa de ajuda:** apoio social, emergências, água, habitação e famílias.
2. **Primeiro o que não precisa de backend.** O backend só entra na etapa 5.
3. **Nada se publica sem contactos confirmados.** Cada tema começa por uma tarefa de verificação.
4. **Respeitar os prazos reais:** matrículas em abril, barcos em maio, candidaturas da UAlg em julho.
5. **Manter a promessa do site:** gratuito, sem publicidade, sem tracking, 100% estático, PT e EN.

O limite real é manter os dados e moderar, não o código. Por isso: quem verifica contactos, e com que frequência?
Sem resposta, o diretório envelhece depressa (revisão semestral, aviso automático aos 180 dias).

## 2. Etapas

| Etapa | Meta | O que o público ganha | Tarefas |
|---|---|---|---|
| **0. Bases** | jan 2027 | Pesquisa que encontra tudo, formato único de contactos, segurança da conta e do domínio | FF-01 a FF-08, FF-50 |
| **1. Ajuda essencial** | fev–mar 2027 | "Precisa de ajuda?", emergências e água | FF-09 a FF-18 |
| **2. Casa e família** | abr 2027 | Matrículas e creche, direitos do inquilino, apoios à renda | FF-19 a FF-24 |
| **3. Mover-se em Faro** | mai–jul 2027 | Horários de autocarro e barco, mapa mais completo, guia do estudante | FF-25 a FF-33 |
| **4. Página inicial e vida local** | set 2027 | Atalhos por necessidade, reportar problemas, roteiros, agenda | FF-34 a FF-39 |
| **5. Participação** | a partir de out 2027 | Formulário de sugestões e notificações reais | FF-40 a FF-43 |
| **Contínuo** | — | Tráfego, financiamento, segurança e qualidade técnica | FF-44 a FF-49, FF-51, FF-52 |

Se faltar tempo, cortar pela ordem inversa: a etapa 5 e os extras saem primeiro. A etapa 1 não se corta.

### Estado a 27 dezembro 2026

Verificado contra o código, os commits até `3b5dea9` e o DNS público. ✅ feito · 🟡 em parte · ⬜ por fazer

| Etapa | ✅ | 🟡 | ⬜ |
|---|---|---|---|
| 0. Bases | FF-01, FF-02, FF-03 | FF-05 (base de comparação, restaurantes em EN), FF-50 (falta configurar GitHub e DNS) | FF-04, FF-06, FF-07, FF-08 |
| 1. Ajuda essencial | — | FF-09 (3 contactos confirmados), FF-12 (falta tsunami), FF-17 (falta FAGAR) | FF-10, FF-11, FF-13 a FF-16, FF-18 |
| 2. Casa e família | — | — | FF-19 a FF-24 |
| 3. Mover-se em Faro | FF-26 | FF-31 (faltam algumas camadas), FF-32 (passe, ESN, revisão do EN) | FF-25, FF-27 a FF-30, FF-33 |
| 4. Página inicial e vida local | FF-37 (rever piscinas) | FF-36 (formato FF-04, FindMyPet) | FF-34, FF-35, FF-38, FF-39 |
| 5. Participação | — | — | FF-40 a FF-43 |
| Contínuo | — | — | FF-44 a FF-49, FF-51, FF-52 |

Por commitar, fora das tarefas: só strings em `pt.json`/`en.json` (`translationValueProblems` no `npm run check` e
`stringAt` em `applyTranslations`), e `sourceLine` em `live-data.js` só cria link se o URL for http(s).

## 3. Datas que não dependem de nós

| Quando | O quê | Tarefa |
|---|---|---|
| 1 jan 2027 | A página das praias passa a avisar que o horário dos barcos é de 2026 (aviso automático, já existe) | FF-25 |
| jan 2027 | Muda o tarifário da FAGAR: rever o link e o texto "Tarifário de 2026" em `ambiente.html#agua` | FF-17 |
| ~fev 2027 | Reabertura das piscinas municipais, por confirmar (falta a Assembleia votar a concessão) | FF-37 |
| abr 2027 | Abrem as matrículas do pré-escolar e do 1.º ano (em 2026: 22/04 a 1/06, listas no 1.º dia útil de julho) | FF-19 a FF-21 |
| 1 mai 2027 | Recomeçam os barcos para o Farol, se a época for igual à de 2026 | FF-25 |
| jul 2027 | Candidaturas ao ensino superior e procura de alojamento | FF-32 |
| set 2027 | Chegada dos estudantes: destaque sazonal | FF-33 |
| Sem data | Nova lei do arrendamento (PL 104/XVII) e substituição do apoio à renda (PAER) | FF-22 a FF-24 |
| 1 nov 2027 | Tem de haver coeficiente das rendas para 2028 (sai em outubro no DR) | FF-23 |
| 31 dez 2027 | Expira o ficheiro de horários da Próximo (GTFS) | FF-27 |

## 4. O que bloqueia o quê

| Bloqueio | Trava | Quem resolve |
|---|---|---|
| Autorização da Próximo para usar os horários | Publicar autocarros (FF-29, FF-30) | Pedido por escrito: FF-06 |
| Formato único dos contactos | Apoio social e tudo o que vem a seguir | FF-04 |
| Verificar contactos, um a um | Cada página nova | Pessoa, não código |
| Conta Cloudflare | Estatísticas (FF-07), cabeçalhos (FF-51) e etapa 5 | Responsável do projeto |
| Resposta da Faro em Ação | Reportar problemas (FF-08, FF-35) | Contacto direto |
| 1 a 2 meses de números de tráfego | Apoios institucionais (FF-47) e afiliados (FF-52) | FF-07 |
| Resposta da FAGAR | Piquetes e tarifa social (FF-17) | Pergunta direta |
| Resposta do SMPC sobre tsunami | Percursos e sinalética na Praia de Faro (FF-13) | smpc@cm-faro.pt |

## 5. Decisões tomadas

Os documentos antigos nem sempre coincidiam. Fica assim, salvo decisão em contrário:

- **Contactos:** um JSON (`assets/data/servicos.json`) que o build escreve no HTML. Uma só fonte, e a página continua a
  funcionar sem JavaScript nem rede. Enquanto FF-04 não estiver feito, os blocos usam `data-verified` no HTML (já validado
  pelo `npm run check`).
- **"Não sei onde pedir ajuda"** é o índice "Preciso de…" da página de apoio social. Não são duas ferramentas. Perguntas
  com botões, não texto livre nem IA: são situações delicadas e uma resposta errada faz mal.
- **Reportar problemas:** ligar à Faro Resolve em vez de criar outra plataforma. Só se ela não servir, um assistente que
  prepara o email (FF-35).
- **Base de dados:** Cloudflare D1, não Supabase (issue #90).
- **Emprego e voluntariado** são secções do apoio social, não páginas novas. Não criar bolsa de emprego: ligar ao IEFP.
- **Camada de parques infantis:** aparecia em dois planos; faz-se uma vez, em FF-31.
- **Água:** secção em `ambiente.html` (`#agua`), não página nova.
- **Habitação, famílias, emergências, apoio social, autocarros:** páginas próprias (`habitacao.html`, `familias.html`,
  `emergencias.html`, `apoio-social.html`, `autocarros.html`).
- **Idosos:** melhorar `idosos.html`, não criar outra página. **Jovens:** começar pelos estudantes.
- **Nomes no menu:** "Preciso de ajuda", "Mapa"; não "Faro Ajuda/Perto/Acontece/Reporta", que obrigam a adivinhar.
- **Identidade:** já existe um design system inspirado em Faro ([ui-modernization.md](../.claude/skills/ui-modernization.md)).
  Evoluir, não refazer. Slogan possível para a home: "Faro, mais perto de todos.", quando os conteúdos de apoio existirem.
- **Monetização:** primeiro doações (FF-46) e apoios institucionais (FF-47). Afiliados (FF-52) só depois de medir o
  tráfego, e nunca em páginas de serviço público.

## 6. Critérios comuns (valem para todas as tarefas)

- [ ] Textos em PT **e** EN, com tradução real
- [ ] `npm ci`, `npm run check`, `npm test` e `npm run build` passam no container
- [ ] Funciona com teclado, em modo escuro e a 360 px; sem `innerHTML` com conteúdo dinâmico
- [ ] Factos com fonte e data em [VERIFICACAO_DADOS.md](VERIFICACAO_DADOS.md); dados que mudam com `data-verified` ou num
      JSON com `verified`, e `isStale` de `src/utils/stale.js`
- [ ] Linguagem simples, frases curtas, sem tom político; só factos de fonte oficial

**Página nova** (o `npm run check` lista o que falta):
- [ ] `scripts/pages.mjs`, `src/partials/navigation.html`, rodapé se fizer sentido
- [ ] `sitemap.xml` (PT e `/en/`, com os 3 alternates), `hreflang` pt/en/x-default, chaves `meta.<slug>.*` com
      `data-i18n` + `data-i18n-attr="content"`
- [ ] `sw.js`: `./página.html` e `./en/página.html` (e o JSON de `assets/data/` se houver); **subir `CACHE_VERSION`** (hoje `v24`)
- [ ] `fetch` através de `siteUrl()`; lógica num módulo `src/ui/<página>.js` ou `src/data/<tema>.js` com funções puras
      exportadas para testes; CSP sem `'unsafe-inline'`
- [ ] Entrada na pesquisa (`src/utils/search.js`); `node scripts/build-en.mjs --verbose` sem texto PT esquecido

Padrão para dados mantidos à mão (água, habitação, famílias, estudantes): JSON pequeno em `assets/data/` com `verified`
e `source` por valor; `null` = não confirmado, e a linha não aparece; texto no i18n com marcadores (`{max}`, `{date}`)
preenchidos com `fill()`, como em `barcos.js`; aviso no `check-site` quando `verified` tiver mais de 60 dias.

---

## Etapa 0 — Bases (jan 2027)

### FF-01 · Pesquisa: encontrar todas as páginas e ignorar acentos ✅
`código` · **B** — Feito: páginas em falta no índice, acentos ignorados, títulos em EN, teste que falha se uma página de
`htmlPages` não estiver no índice.

### FF-02 · Pesquisa: encontrar farmácias, restaurantes e hotéis pelo nome ✅
`código` · **B** — Feito: JSON carregado só quando a pesquisa abre (`siteUrl()`), "Almeida" encontra a Farmácia Almeida,
funciona sem rede para as páginas.

### FF-03 · Verificação automática de telefones e datas antigas ✅
`código` · **B** — Feito: erro em `tel:`/`sms:` mal formados, aviso em `data-verified` com mais de 180 dias, `isStale`
única em `src/utils/stale.js`, testes com data simulada.

### FF-04 · Decidir o formato único dos contactos
`decisão` + `código` · **M** · Depende de: nada
- [ ] Decidir entre JSON escrito pelo build (proposta) e datas no HTML
- [ ] Campos: nome, descrição, morada, telefone, email, horário, site, condições, documentos, coordenadas, fonte, data de verificação
- [ ] Protótipo com 3 serviços já verificados, a funcionar sem JavaScript
- [ ] `npm run check` valida os campos obrigatórios
- Alimenta a pesquisa, o apoio social, o mapa e as páginas de idosos e saúde.

### FF-05 · Versão inglesa no Google e Bing ✅
`verificar` · **B** — Feito. As páginas `/en/` estão no ar desde 1/12/2026 e foram verificadas no browser a 21/12/2026.
Bing importado do Search Console. Falta só preencher a base de comparação (abaixo).

**Base de comparação** (Search Console, últimos 28 dias):

| Data | Impressões | Cliques | Impressões `/en/` | Cliques `/en/` | Páginas indexadas | `/en/` indexadas | `?lang=en` duplicadas |
|---|---|---|---|---|---|---|---|
| 2026-12-21 | 1393 | 11 | 309 | 1 | _por preencher_ | _por preencher_ | _por preencher_ |

Mais impressões: `saude.html` (411), `historia-faro.html` (162), `praias.html` (84), `en/saude-onde-ir-agora.html` (55),
`mobilidade.html` (52). Posição média por tema (0 cliques em todos): USF pelo nome 10,8 · farmácia do Patacão 8,3 · horário
dos barcos 8,0 (EN) / 27,3 (PT) · história 10,5 · centro de saúde 23,3 · hospital 29,5 · restaurantes e alojamento 27–64.
Comparar ao fim de 4 a 8 semanas. Atualizar o `lastmod` do sitemap só quando a página muda de facto.

- [ ] Preencher as colunas da base de comparação que faltam
- [ ] `/en/restaurantes.html`: as etiquetas dos cartões, o contador e as descrições estão em português. Confirmado a
      27/12: `src/data/restaurantes.js` ainda tem `'Morada'`, `'Zona'` e `'Preço'` fixos em `infoRow`. Passar para i18n

### FF-06 · Pedir autorização à Próximo para usar os horários
`verificar` · **B** · Depende de: nada. É o maior bloqueio da etapa 3, por isso o pedido sai já.
- [ ] Enviar a `proximo@proximo.pt` (289 899 760), com cópia para a TRENMO (`info.gtfs@trenmo.com`)
- [ ] Comparar as linhas 16, 18 e 2 com os horários afixados ou a app
- [ ] Registar a resposta e a data. Se for negativa, ficam só os links (estado atual)

Rascunho:
> Olá. Mantenho o Faro Formoso (faroformoso.pt), um guia gratuito e sem fins lucrativos sobre Faro. Gostaria de usar o
> GTFS da Próximo publicado no Mobility Database para mostrar os horários planeados (offline, com indicação da fonte e
> ligação para a vossa app em tempo real). Podem confirmar se o podemos fazer, e com que atribuição? Existe um URL
> estável para o feed?

### FF-07 · Estatísticas de visitas sem cookies
`código` · **B** · Depende de: conta Cloudflare. **Rever se FF-51 avançar**: com o proxy ligado, a Cloudflare já vê todo o
tráfego, e as estatísticas do próprio proxy dispensam o script e as mudanças na CSP.

Modo previsto: **beacon JS** (o DNS não muda; a Cloudflare só recebe o pedido de medição). Sem cookies nem
armazenamento, por isso sem banner. A política diz hoje "nem ferramentas de análise": **código e política no mesmo commit.**
- [ ] Cloudflare → Web Analytics → Add a site → copiar o token (é público, pode ir no HTML)
- [ ] No fim de `src/partials/scripts-common.html`:
      `<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token": "<TOKEN>"}'></script>`
- [ ] CSP de todas as páginas: `https://static.cloudflareinsights.com` em `script-src`, `https://cloudflareinsights.com`
      em `connect-src` (POST `/cdn-cgi/rum`). Contar as páginas no momento (os números antigos estão desatualizados).
      O `check-content.mjs` aceita um host concreto em `script-src` (só rejeita `'unsafe-*'`, `*`, `data:`, `http:`, `https:`)
- [ ] `sw.js`: passthrough (`fetch(request)`) para `static.cloudflareinsights.com` e `cloudflareinsights.com`, junto do
      ramo de `overpass-api.de`/`api.ipma.pt`, para o beacon não ficar em cache; subir `CACHE_VERSION`
- [ ] Política (PT e EN, e fallback em `politica-privacidade.html`): `privacy.cookies_desc` (tirar "nem ferramentas de
      análise"), nova `privacy.external_apis_analytics` (Cloudflare, Inc., EUA; contagem agregada de página, referrer,
      país e navegador; sem cookies; bloqueadores impedem a medição), `privacy.legal_basis_item1` (medição agregada como
      interesse legítimo, art. 6.º, n.º 1, f), `privacy.transfers_desc` (Cloudflare ao lado de GitHub e Google),
      `privacy.last_updated`. Os textos "sem tracking" mantêm-se: estatística agregada não é rastreio individual
- [ ] Decidir se a página de apoio social fica sem estatísticas. Recomendação: sim, e nunca eventos de cliques nela
- Verificar: `grep -L static.cloudflareinsights.com dist/*.html` vazio; no preview, beacon carrega, POST devolve 204,
  sem erros de CSP, beacon fora da Cache Storage; visitas no dashboard depois do deploy.

### FF-08 · Faro Resolve: confirmar, contactar e ligar
`verificar` · **B** · Depende de: nada

A [Faro Resolve](https://resolve.faroemacao.pt), da associação juvenil Faro em Ação (abril 2026), faz reporte, validação
por voluntários, envio às entidades e acompanhamento. É quase o "Faro Reporta" da visão. Não é da Câmara.
- [ ] Confirmar que a app está ativa e que entidades respondem
- [ ] Verificar se Faro aderiu à plataforma nacional [A Minha Rua](https://www.gov.pt/servicos/comunicar-ocorrencias-no-espaco-publico-a-minha-rua)
      (a Câmara tem também `faro.city-platform.com/app/gso/`)
- [ ] Contactar a associação sobre uma parceria (ou só um link?)
- [ ] Se estiver ativa, ligar em `problemas-frequentes.html`, dizendo que **não é da Câmara**

### FF-50 · Segurança da conta e do domínio (em parte)
`verificar` · **B** · Depende de: nada

Feito no repositório (commit `aa6a488`): `SECURITY.md` (PT e EN), `.well-known/security.txt` (expira a 1/12/2027),
CSP sem `'unsafe-inline'` validada pelo `npm run check`, `frame-guard.js`, Dependabot com 7 dias de espera, actions
fixadas por SHA e permissões mínimas no workflow. Falta a configuração fora do código:
- [ ] GitHub → Settings → Security: ativar **Private vulnerability reporting** (é para lá que apontam o `SECURITY.md` e o
      `security.txt`). Não foi possível confirmar a 27/12 se já está ativo
- [ ] GitHub → Settings (da conta) → Pages → **Verified domains**: verificar `faroformoso.pt` com um registo TXT. Impede
      que outro site GitHub Pages use o domínio se este repositório ou o Pages forem desligados. A 27/12 não existe o
      registo `_github-pages-challenge-papoon.faroformoso.pt`
- [ ] DNS: registo CAA `0 issue "letsencrypt.org"`. A 27/12 não há nenhum CAA (os nameservers são `dns1–4.host-redirect.com`)
- [ ] Antes de 1/12/2027: renovar o `Expires` do `security.txt`
- HSTS, `Permissions-Policy` e `frame-ancestors` só funcionam como cabeçalhos HTTP: ver FF-51.

---

## Etapa 1 — Ajuda essencial (fev–mar 2027)

### Apoio social: página `apoio-social.html` ("Precisa de ajuda?")

**Porquê.** O apoio social está só em `idosos.html` e a APAV escondida em `problemas-frequentes.html`. Não há nada sobre
emprego, apoio alimentar, sem-abrigo, migrantes, LGBTI+, saúde mental, apoio jurídico ou voluntariado. O NPISA de Faro
acompanha cerca de uma centena de pessoas sem-abrigo, e o número sobe. O Banco Alimentar do Algarve tem sede em Faro mas
não atende pessoas: quem precisa vai pela Segurança Social, IPSS ou Refood. Isto confunde e vale a pena explicar.

**O que já existe e se liga (não copiar):** APAV 116 006 e Violência Doméstica 800 202 148 em `problemas-frequentes.html`;
Segurança Social, Santa Casa, Ação Social da Câmara (289 870 869), Carta Social e Linha do Cidadão Idoso em `idosos.html`;
`btn-call-large` de `saude-onde-ir-agora.html`; NISS, AIMA e checklist em `viver-em-faro.html`.

#### FF-09 · Apoio social: verificar contactos
`verificar` · **M** · Depende de: FF-04
- [ ] Confirmar, em fonte oficial ou por contacto direto, cerca de 15 entidades: Segurança Social Faro (atendimento e apoio
      alimentar), Refood Faro, NPISA/Ação Social, gabinete da APAV em Faro, CNAIM Algarve (horário; Loja de Cidadão do
      Mercado, 1.º andar; Linha de Apoio a Migrantes 808 257 257), IEFP / Serviço de Emprego de Faro (morada e marcação),
      linha do ICAD, SOS Voz Amiga, associações LGBTI+ ativas (Associação Xis, aeQuum, MAPS) e que linha nacional funciona
      (a da ILGA está suspensa), MAPS, consulta jurídica da Ordem dos Advogados em Faro
- [ ] Já confirmados: Linha 1411 (prevenção do suicídio, 24 h), SNS 24 opção 4 (psicólogos, também em inglês), Ação Social
      da Câmara 289 870 869
- [ ] Contacto local por confirmar não se publica; usa-se o nacional equivalente
- [ ] **Nunca recolher nem publicar moradas de casas de abrigo** ou de respostas confidenciais

#### FF-10 · Página "Precisa de ajuda?"
`conteúdo` · **M** · Depende de: FF-09
- [ ] **Topo fixo "Em perigo agora?"**: 112, Linha Nacional de Emergência Social **144** (24 h, grátis), Violência
      Doméstica **800 202 148 / SMS 3060**, com botões `tel:`/`sms:` grandes e o botão "Sair rápido" (FF-11)
- [ ] Cartão "Tem mais de 65 anos? Veja Faro para Idosos" no topo do índice
- [ ] Índice **"Preciso de…"** com 12 situações, só botões:
  1. **…comida** (`#comida`): Segurança Social para avaliação e encaminhamento (cantina social ou cabaz), IPSS, Santa
     Casa, Refood, junta. O Banco Alimentar só ajuda através de instituições; não se recebem dois apoios alimentares ao
     mesmo tempo
  2. **…um sítio para dormir / vi alguém na rua** (`#sem-abrigo`): 144, Ação Social / NPISA; em vaga de frio os espaços
     são anunciados pela Câmara e Proteção Civil (→ `emergencias.html`); despejo → `habitacao.html`
  3. **…ajuda porque estou em perigo em casa** (`#violencia`): 800 202 148 / SMS 3060 (anónimo, 24 h), APAV, PSP/GNR,
     estatuto de vítima, casas de abrigo só pelas linhas
  4. **…falar com alguém** (`#saude-mental`): SNS 24 opção 4, 1411, SOS Voz Amiga, médico de família, Psicologia da UAlg
     para estudantes; risco imediato: 112
  5. **…trabalho ou formação**: IEFP, Garantia Jovem, subsídio de desemprego (SS Direta), Centros Qualifica, Português
     Língua de Acolhimento
  6. **…ajuda como imigrante** (`#migrantes`): CNAIM, 808 257 257, AIMA, aulas de português, checklist de `viver-em-faro.html`
  7. **…apoio LGBTI+**: associações e linha ativas (depois de FF-09), CIG, como fazer queixa por discriminação
  8. **…apoio por deficiência ou doença**: Balcão da Inclusão, Prestação Social para a Inclusão, atestado multiusos,
     estatuto de cuidador informal
  9. **…ajuda com dependências**: linha do ICAD, MAPS (VIH, testes), equipas de tratamento
  10. **…apoio jurídico**: apoio judiciário (pedido na SS, inclui advogado), Ordem dos Advogados, Julgado de Paz,
      Provedor de Justiça, livro de reclamações
  11. **…dinheiro para despesas básicas**: RSI, tarifas sociais (água, luz, gás), apoios pontuais da Câmara
  12. **Quero ajudar**: voluntariado (Banco Alimentar, Refood, Santa Casa, MAPS), doações, o que fazer ao ver alguém na
      rua com frio (144)
- [ ] Título neutro no separador ("Apoio e Ajuda em Faro"); chaves `social_support.*`; números com `translate="no"`;
      EN cuidado (migrantes)
- [ ] Linguagem sem julgamento, "você" direto. Cada bloco com fonte e `data-verified`
- [ ] Teste estático: existem as âncoras `#violencia`, `#sem-abrigo`, `#comida`, `#saude-mental`, `#migrantes`
- [ ] Ligações: link discreto "Precisa de ajuda?" no rodapé; navegação; `problemas-frequentes.html` (violência →
      `#violencia`); `idosos.html` ("Outros apoios sociais"); `saude-onde-ir-agora.html` (→ `#saude-mental`); checklist
      fora da UE (→ `#migrantes`); `habitacao`, `emergencias`, `estudantes`

#### FF-11 · Botão "Sair rápido"
`código` · **B** · Depende de: FF-10, publicar ao mesmo tempo
- [ ] Botão fixo (≥ 44 px) e **Esc duas vezes em menos de 1 s** chamam `location.replace('https://www.ipma.pt/')` (ou outro
      site neutro); `replace` impede o "Voltar"
- [ ] `src/ui/sair-rapido.js`, botão com `createElement`, só nesta página (opcional: secção de violência de
      `problemas-frequentes.html`). Sem JS, só o texto sobre janela privada
- [ ] Texto honesto: "Este botão leva-o para outro site. Para não deixar rasto, use uma janela privada ou apague o
      histórico". A página fica no histórico e na cache do SW: dizê-lo também na política de privacidade
- [ ] Testes (jsdom): clique chama `location.replace`; Esc duas vezes sim, uma vez não; é um `<button>` com nome acessível

### Emergências: página `emergencias.html` ("Emergências e Proteção Civil")

**Porquê.** Faro é o concelho do Algarve com mais ocorrências em chuva forte. Em julho de 2026 a depressão Cláudia voltou
a alagar a Baixa; os pontos críticos são o Largo de São Francisco, a Av. da República e a Rua de São Luís. Há risco de
incêndio rural (Santa Bárbara de Nexe, Estoi), calor, sismo e tsunami. "Proteção civil" não aparece em nenhuma página.

#### FF-12 · Emergências: verificar contactos e fontes (quase feito)
`verificar` · **B** — Feito a 21/12/2026 (ver [VERIFICACAO_DADOS.md](VERIFICACAO_DADOS.md), *Emergências e proteção civil*):
SMPC 289 870 078 (não é linha de 24 h), central de operações e Sapadores 289 888 000, queimas 808 200 520, avisos por SMS
(`ProCiv-Faro` com inscrição; `AvisoPROCIV` automático), PMEPC de 2011, níveis de perigo de incêndio, kit da ANEPC.
- [ ] Sinalética, sirenes ou percursos de tsunami na Praia de Faro: nada encontrado, perguntar ao SMPC (smpc@cm-faro.pt).
      **Até responder, não publicar percursos, sirenes nem pontos de encontro**

#### FF-13 · Página de emergências
`conteúdo` · **M** · Depende de: FF-12 · Resolve também a issue #19 (contactos rápidos)
- [ ] Ordem, a mais urgente primeiro: (1) barra de contactos (112, 289 888 000, SNS 24) com `btn-call-large`; (2) "Hoje
      em Faro" (FF-14); (3) "O que fazer em caso de…" em `<details>` com Antes/Durante/Depois; (4) alertas oficiais por
      SMS e como aderir; (5) kit (FF-15); (6) fontes e data
- [ ] Blocos: **cheias** (ruas que costumam inundar, com fonte; não entrar em garagens ou caves; não atravessar água a pé
      nem de carro; desligar água, gás e luz; fotografar estragos; comunicar à FAGAR ou Proteção Civil), **calor** (3
      linhas e link para `idosos.html#heat-title`), **incêndio rural** (período crítico por despacho anual, queimas só com
      registo, gestão de combustível, 808 200 520), **sismo** ("Baixar, Proteger, Aguardar"; depois sair com cuidado,
      desligar o gás, sem elevadores), **tsunami** (sinais naturais: sismo forte ou longo, mar a recuar; ir a pé para
      terreno alto ou 3.º andar ou mais de betão armado; não esperar pelo alerta; não voltar antes do fim), **mar agitado**
      (link para `praias.html`)
- [ ] Fontes: folheto de sismos da ANEPC, guia de tsunami do CERU/UNESCO, folheto de inundações (2007: só o consensual;
      não copiar "soltar os animais" nem "caminhar com um pau"), caderno de incêndios da ENB, avisos 11 e 12/2026 do SMPC
- [ ] **Disponível offline** (precache PT e EN) e legível sem JavaScript; os blocos dinâmicos falham em silêncio
- [ ] Chaves `emergency.*`, `fire_risk.*`; o IPMA diz "**perigo** de incêndio rural", não "risco"
- [ ] Ligações: navegação (perto de Saúde); `saude-onde-ir-agora.html`; `idosos.html`; `praias.html` ("Tsunami e mar
      agitado"); `problemas-frequentes.html` (rua inundada → FAGAR / Proteção Civil); atalho na home se houver espaço

#### FF-14 · Emergências: avisos e perigo de incêndio do dia
`código` · **B** · Depende de: FF-13
- [ ] `src/data/risco-incendio.js`: `RCM_URLS` (`api.ipma.pt/open-data/forecast/meteorology/rcm/rcm-d0.json` e `rcm-d1.json`),
      `DICO_FARO = '0805'`, `parseRcm(json, dico)` → `{ level 1..5, date } | null`, `isCurrent(result, todayLisbon)`
- [ ] Níveis: 1 Reduzido · 2 Moderado · 3 Elevado · 4 Muito Elevado · 5 Máximo; escala de 5 cores com **texto e número
      sempre ao lado** (contraste AA em claro e escuro)
- [ ] Dados que não sejam de hoje nunca aparecem como atuais ("sem dados atualizados"); sem rede: "Consulte ipma.pt"
- [ ] Lista dos avisos IPMA ativos dentro da página, reutilizando `selectFaroWarnings` sem duplicar o `fetch`
- [ ] Testes com fixture da API real (2–3 concelhos): nível de `0805`; sem `0805` → `null`; nível fora de 1–5 → `null`;
      `dataPrev` de ontem → não atual
- Opcional: alerta em todo o site com nível ≥ 4; sismos recentes (`observation/seismic/7.json`); pontos de cheia no mapa
  só se o SMPC publicar dados georreferenciados

#### FF-15 · Emergências: kit com checklist e impressão
`código` · **B** · Depende de: FF-13
- [ ] Generalizar `src/ui/checklist.js`: chave vinda de `data-checklist` (`faroGuide_checklist_<nome>`), **mantendo a
      chave antiga** do novo residente; perfis opcionais
- [ ] Itens (ANEPC): primeiros socorros, medicação, água (mínimo 1,5 L por pessoa por dia, 3 dias; não publicar "3 L"),
      comida não perecível, higiene, muda de roupa, rádio, lanterna, apito, powerbank, contactos em papel, cópias de
      documentos, dinheiro, combinar ponto de encontro da família, saber desligar água/gás/luz. Rever de 6 em 6 meses.
      Kit para animais: Passaporte da Câmara, p. 25
- [ ] `@media print`: contactos e kit numa folha
- [ ] Testes: a chave antiga continua; checklist sem perfis mostra tudo; checklists diferentes não partilham estado

#### FF-16 · Avisos do IPMA com link "O que fazer"
`código` · **B** · Depende de: FF-10, FF-13
- [ ] Opção `link: { href, text }` em `src/ui/alerts.js`, com `createElement('a')`; rejeita `javascript:` (usar
      `isSameOriginUrl`)
- [ ] Em `toAlert()` de `avisos-ipma.js`: laranja e vermelho de chuva, vento, mar, calor e trovoada → `emergencias.html#<risco>`;
      frio laranja/vermelho → `apoio-social.html#sem-abrigo`. `href` relativo (funciona em `/en/`)
- [ ] Testes em `alerts.test.js` e `avisos-ipma.test.js`

### Água: secção `ambiente.html#agua`

#### FF-17 · Água: contactos, tarifa social e o que fazer sem água (secção feita)
`verificar` + `conteúdo` · **B** — Secção `#agua` publicada. Confirmado: 289 860 900 (atendimento) e valores da tarifa social
(Tarifário 2026). O 808 289 808 é linha de **informações**, não de avarias (corrigido).
- [ ] Perguntar à FAGAR: piquete de água 962 800 111, piquete de saneamento 965 584 223 (só agregadores), se a tarifa
      social é automática em Faro (DL 147/2017, art. 3.º e 6.º) e que documentos pede, documentos das famílias numerosas
- [ ] Em janeiro de 2027, atualizar o tarifário

#### FF-18 · Água: estado da seca e ligações
`código` · **B** · Depende de: FF-03, FF-17
- [ ] `assets/data/agua.json` (manual, como `barcos.json`): `verified`; `reservoirs` (`percent`, `date`, `source`; 74% a
      29/09/2026); `restrictions.urban` ∈ `none | alert | contingency` (texto em `water.restrictions_<valor>`);
      `wells.campina_faro_restricted` (APA, nota 63/2026, de 16/05/2026). Só se mostra o que tiver fonte
- [ ] `src/data/agua.js`: cartão de estado com cor e texto, aviso visível ao fim de 90 dias, `createElement`, falha em
      silêncio. Precache de `agua.json`, subir `CACHE_VERSION`. Ver primeiro se o SNIRH tem um ficheiro utilizável
- [ ] Testes: JSON válido (ISO, valores permitidos, 0–100, `https://`), `isStale` aos 89/90/91 dias, render sem `reservoirs`
- [ ] Ligações: `problemas-frequentes.html` ("Sem água / rotura / esgoto"), passo `water` da checklist (tarifa social),
      bloco de cheias de `emergencias.html`, opcional "A água da torneira é potável?" em `frases-uteis.html`
- [ ] Atualizar `meta.ambiente.description` para mencionar a água

---

## Etapa 2 — Casa e família (abr 2027)

### Famílias: página `familias.html` ("Faro com Crianças")

**Porquê.** "Creche" não aparece no site. Creche Feliz gratuita para nascidos a partir de 1/09/2021; desde abril de 2026
a inscrição é só na Segurança Social Direta. Há falta de vagas no pré-escolar (protestos na Câmara).

#### FF-19 · Famílias: verificar escolas, creches e apoios
`verificar` · **M** · Depende de: FF-04
- [ ] Contactos e sites dos 5 agrupamentos (João de Deus, Pinheiro e Rosa, Tomás Cabreira, D. Afonso III, Montenegro);
      se há outros em Estoi e Santa Bárbara de Nexe. A EB1 da Culatra é do AE Dr. Alberto Iria (Olhão)
- [ ] Regras atuais da Creche Feliz (incluindo continuar na creche sem vaga no pré-escolar), Garantia para a Infância
- [ ] Apoios municipais (natalidade, material, transporte escolar, campos de férias, ATL); se a creche Salta-Pocinhas abriu

#### FF-20 · Página "Faro com Crianças"
`conteúdo` · **M** · Depende de: FF-19 · **Prazo: antes de abril**
- [ ] Três cartões por idade: **0–3** (creche, licença parental, abono pré-natal e de família, vacinas), **3–6**
      (pré-escolar, falta de vagas, alternativas), **6+** (1.º ano, AEC, CAF, refeições e escalões, ATL e férias)
- [ ] Creche gratuita passo a passo (vaga pela morada de casa ou do trabalho, manifestação de interesse, quando o privado
      é gratuito, amas certificadas, Carta Social)
- [ ] Pré-escolar e escola: Portal das Matrículas (CC, CMD ou Finanças), documentos, datas, prioridades; **a escola
      depende da morada e confirma-se no agrupamento** (sem pesquisa por morada: não há dados abertos); crianças
      estrangeiras (equivalências, PLNM)
- [ ] Apoios: abono, Garantia para a Infância, ação social escolar, manuais gratuitos (MEGA), cartão Família Numerosa
- [ ] Saúde infantil: centro de saúde, Plano Nacional de Vacinação, urgência pediátrica (SNS 24 primeiro), SOS Criança
      116 111, Antivenenos 800 250 250, cheque-dentista
- [ ] Tempos livres: parques infantis no mapa (FF-31), Ciência Viva, Biblioteca (hora do conto), etiqueta "Família" de
      `oque-fazer-hoje.html`, dias de chuva. Mudar para Faro com crianças (utente, matrícula fora de prazo, documentos)
- [ ] Sem "a melhor escola"; nomes dos agrupamentos com `translate="no"`; chaves `families.*`
- [ ] Ligações: navegação (Viver), filtro "Família", passo opcional na checklist, `saude.html`

#### FF-21 · Famílias: estado das matrículas
`código` · **B** · Depende de: FF-03, FF-20
- [ ] `assets/data/familias.json`: `school_year`, `enrolment.preschool_first_grade` (`from`/`until`/`lists`/`source`, a
      `null` até ao despacho de 2027/28), `school_groups`, `dates` (campos de férias, ATL)
- [ ] `enrolmentStatus(enrolment, today)` → `not_published | upcoming | open | closed`; com `not_published`, mostrar o
      padrão do ano anterior ("em 2026/27 foi de 22 de abril a 1 de junho")
- [ ] `npm run check` avisa **a partir de 1 de abril** se `from` ainda for `null`
- [ ] Destaque sazonal em `alertas.json` em abril/maio
- [ ] Testes: JSON válido, os quatro estados, render

### Habitação: página `habitacao.html` ("Arrendar e Habitação em Faro")

**Porquê.** É o tema mais noticiado de Faro em 2026 (manifestações em novembro, revisão da Estratégia Local de Habitação).
A secção "Arrendar Casa sem Burlas" de `viver-em-faro.html` muda-se para a página nova, com as mesmas chaves `rental.*`.

#### FF-22 · Habitação: confirmar a lei em vigor
`verificar` · **M** · Depende de: nada. Obrigatória: a lei está a ser revista.
- [ ] Estado da Proposta de Lei 104/XVII no DR e no Parlamento (aprovada em CM a 9/07/2026; não se sabe se só na
      generalidade; acordo PSD/Chega para alterar cauções e rendas antecipadas). Propostas: acabar com o limite de caução
      (hoje 2 rendas, art. 1076.º CC), até 3 rendas antecipadas, fim do limite de 2% nos novos contratos
- [ ] PAER (até 200 €/mês, contratos anteriores a 15/03/2023, taxa de esforço > 35%): anunciada a substituição em fev. 2026
- [ ] Já conhecidos: coeficiente 2027 **1,0256** (Aviso n.º 24199/2026/2); dedução IRS 900 € (2026) e 1 000 € (2027)
- [ ] Na Câmara: concursos abertos (cerca de 411 fogos em arrendamento apoiado; último concurso de custos controlados: 90
      fogos, sorteio, 5 anos de residência), programa municipal de apoio, protocolo com a DECO (2019), Julgado de Paz

#### FF-23 · Página de habitação
`conteúdo` + `código` · **M** · Depende de: FF-03, FF-22
- [ ] Secções: arrendar sem burlas (movida); direitos do inquilino (contrato e recibos, caução e devolução, aumentos uma
      vez por ano com aviso escrito de 30 dias, obras, fim do contrato, mudar fechaduras ou cortar água/luz é crime,
      assédio); apoios (Porta 65 Jovem/65+, PAER ou o novo programa, Ação Social); habitação municipal; onde pedir ajuda
      (DECO, Julgado de Paz, apoio judiciário, BAS e o que significa uma notificação de despejo); **"O que está a mudar"**
      (bloco datado, sem opinião); "não é aconselhamento jurídico"
- [ ] Mover as burlas mantendo a âncora antiga (`viver-em-faro.html#rental-title`) com cartão-resumo e link
- [ ] `assets/data/habitacao.json`: `verified`, `law_in_force_on`, `rent_update_coefficients`, `irs_rent_deduction`,
      `deposit_max_rents`, `paer` (`status` ∈ `active | replaced | ended`), `calls` (concursos com `until`: desaparecem
      quando fecham; sem concursos, "Confirme na Câmara"), `sources`. HTML com os valores escritos para funcionar sem JS
- [ ] `src/data/habitacao.js`: `maxRent`, `earliestUpdate`, `coefficientFor`, `openCalls`, `isStale`
- [ ] **Erro** no `npm run check` se faltar o coeficiente do ano seguinte depois de 1 de novembro
- [ ] Ligações: `viver-em-faro`, `idosos` (Porta 65+), `problemas-frequentes`, `estudantes`, `apoio-social`
- [ ] Revisão completa quando a nova lei for publicada

#### FF-24 · Calculadora do aumento de renda
`código` · **B** · Depende de: FF-23
- [ ] Renda atual e data da última atualização → "pode subir, no máximo, para X € (+Y €), a partir de [data]"; data
      mínima = última atualização + 12 meses, aviso 30 dias antes; se já passou, "a partir da próxima renda"
- [ ] Coeficiente do ano da atualização; nota sobre coeficientes acumulados (3 anos sem atualizar)
- [ ] Arredondar ao cêntimo; `Intl.NumberFormat` pt-PT / en-GB; `<label>`, `inputmode="decimal"`, resultado em `aria-live`
- [ ] "Valor máximo legal; o senhorio pode aplicar menos ou nada". Não guarda nem envia dados
- [ ] Testes: 500 € × 1,0256 = **512,80 €**; 15/03/2026 → 15/03/2027; ano sem coeficiente → "ainda não publicado"

---

## Etapa 3 — Mover-se em Faro (mai–jul 2027)

### FF-25 · Horário dos barcos de 2027
`verificar` · **B** · Depende de: publicação pela Câmara · **Prazo: antes de 1 de maio**
- [ ] Procurar o PDF de 2027 a partir de fevereiro (o nome muda por ano: `horário farol_<ano>.pdf`)
- [ ] Atualizar `barcos.json` (horários, preços, `year`), o ano em `pages.beaches_title`, `meta.praias.*` e `praias.html`
      (PT e EN), e os testes, que assumem 2026
- [ ] Até lá, confirmar que o aviso de horário antigo aparece a partir de 1 de janeiro

### FF-26 · Transportes de dia ✅
`conteúdo` · **B** — Feito: `transportes.html#dia` com linhas urbanas, comboios, regionais e ligações a Montenegro,
Gambelas e Estoi, só com links oficiais. Telefones corrigidos (CP 210 900 032, Próximo 289 899 760; Rede Expressos sem
telefone confirmado, fica o link).

### Autocarros a partir do GTFS da Próximo (`autocarros.html`)

**O feed** (verificado a 1/12/2026): [MobilityData `tld-4321`](https://mobilitydatabase.org/feeds/gtfs/tld-4321), oficial,
publicado pela TRENMO; versão 20260914, válida de 15/09/2026 a **31/12/2027**; sem erros de validação (o selo de
fiabilidade foi perdido a 9/09/2026). Download: cópia MobilityData
`https://files.mobilitydatabase.org/tld-4321/tld-4321-202609150040/tld-4321-202609150040.zip`; alternativa do produtor no
Google Drive (`id=1xNHjM7yl-SS1jCkGrvIBBlOhUkFfNBjY`). **Licença não publicada** (FF-06).
- 14 linhas (1, 1A, 2, 3, 4N, 4P, 5, 5A, 14, 15, 16, 17, 18, 19). Mais úteis: **16** Terminal ⇄ Aeroporto ⇄ Praia de Faro,
  **14** Atalaia ⇄ Aeroporto ⇄ Praia, **17** Praia ⇄ Penha (verão), **18/19** Terminal ⇄ Gambelas, **3/18** Penha.
- 189 paragens (61 nomes repetidos, uma de cada lado); `wheelchair_boarding` vazio; 746 viagens em só 36 padrões.
- Calendários: A todo o ano, E período escolar, V8 verão, SE-1NOV; sufixos U, S, DF. **Os feriados já vêm em
  `calendar_dates.txt`** (não usar `feriados.js`). Horas até `24:26:00`: a última 16 do Aeroporto sai às **24:10**.
- Só 4 027 de 18 846 horários são `timepoint`; o resto é interpolado ("≈ 14:32"). `trip_headsign` vazio: destino = última
  paragem. Tarifas a bordo: C1 1,35 €, C2 2,00 €, L 2,85 € (confirmar).

#### FF-27 · Autocarros: converter os horários oficiais
`código` · **M** · Depende de: nada (publicar depende de FF-06)
- [ ] `scripts/gtfs-proximo.mjs <pasta>` escreve `assets/data/autocarros.json`; `npm run gtfs:update` descarrega,
      faz `unzip` e converte, **sem dependências novas**. O JSON fica no repositório (o build não depende do feed)
- [ ] CSV com aspas, BOM e `\r\n`; falha com feed expirado, viagens sem `stop_times`, horas a andar para trás, ids
      desconhecidos; corta exceções anteriores à data de geração
- [ ] Formato compacto (~40 KB): `feed`, `fares`, `routes` (com cor e cor de texto recalculada para AA; a 15 `#eaab00`
      fica com texto escuro), `stops` como arrays, `services`, `patterns` (índices, `offsets`, `timed`, `to`), `trips`
      `[padrão, serviço, minutos]`
- [ ] `npm run check`: **erro** se `feed.end` passou, aviso a 60 dias. Registar cada atualização em VERIFICACAO_DADOS
- [ ] Testes do conversor com fixture mínima (2 linhas, 4 paragens, 1 feriado, viagem às 24:10)

#### FF-28 · Autocarros: calcular as próximas partidas
`código` · **M** · Depende de: FF-27
- [ ] `src/data/autocarros.js`: `servicesOn`, `departures` (agrupa paragens com o mesmo nome; inclui viagens do dia
      anterior ≥ 24:00), `lastDeparture`, `firstDepartureTomorrow`, `timetable`, `feedStatus` (`ok | expiring | expired`)
- [ ] Generalizar `lisbonNow` de `barcos.js` para `src/utils/lisbon-time.js`
- [ ] Horários expirados não aparecem (só o link para a Próximo)
- [ ] Testes: `servicesOn('20261201')` → A-DF + E-DF; `20270715` → A-U + V8-U; à 00:05 ainda aparece a 16 das 24:10

#### FF-29 · Página de autocarros
`código` + `conteúdo` · **A** · Depende de: FF-06, FF-28
- [ ] Atalhos com próximo autocarro: Aeroporto → Centro (16), Centro → Praia de Faro (14/16), Centro → Gambelas (18/19)
- [ ] Procurar paragem (combobox acessível, sem acentos): próximas 3 partidas por linha/destino e o **último de hoje**
- [ ] Opcional: "paragens perto de mim" só a pedido, sem a localização sair do dispositivo (dizê-lo na política)
- [ ] Linhas em chips; tabela do dia em `<details>` (Hoje / Amanhã / Sábado / Domingo e feriados)
- [ ] **Aviso fixo: horários planeados (versão de dd/mm/aaaa), não em tempo real; tempo real na app Próximo**
- [ ] Nomes de paragens com `translate="no"`; `aria-live="polite"`; atualizar por minuto só com o separador visível
- [ ] Opcional depois: paragens no mapa (a partir do JSON), paragem favorita, Action mensal que abre PR

#### FF-30 · "Próximo autocarro" nas outras páginas
`código` · **B** · Depende de: FF-29
- [ ] Widget `renderNextBus(container, { stopName, routes })` em `chegar-a-faro.html` (16 do Aeroporto, última às 24:10),
      `praias.html` (14/16, 17 no verão), `transportes.html` (troca `transport.last_buses_info`), `estudantes.html`

### FF-31 · Mapa: novas camadas e todo o concelho (em grande parte)
`código` · **M** · Depende de: nada

Feito no mapa interativo (commit `289ec75`, `SERVICOS_PERTO` em `src/data/mapa.js`): serviços à volta do centro, da
pessoa (posição ao vivo, raio de 1,5 km, nova pesquisa a cada 500 m, seta-bússola) ou do local de uma ligação, o que
cobre o concelho todo a partir de onde a pessoa está. Categorias: farmácias, hospitais, multibancos, bancos,
supermercados, mercearias, jardins, **parques infantis**, **bebedouros e fontes**, **casas de banho**, **correios** e
**paragens**. **Lista "Mais perto"** em texto, com a contagem anunciada a leitores de ecrã; **pesquisa** em todos os locais
carregados; ficha com contactos, acessibilidade, horário e favorito; `mapa.html?local=…&cat=…` abre com a categoria.
Testes em `mapa-perto.test.js` e `mapa-camadas.test.js`.
- [ ] Faltam: escolas, creches, ecopontos, bibliotecas, desporto, desfibrilhadores (`emergency=defibrillator`) e
      carregadores elétricos. Contar primeiro os dados OSM de cada uma; as quase vazias não entram
- [ ] As camadas temáticas (coworking, WC acessíveis, estacionamento PMR, parques caninos, veterinários) continuam num
      raio fixo de 6 km do centro (`RAIO_CAMADAS_M`): deixa de fora Estoi, Santa Bárbara de Nexe e as ilhas
- [ ] Ligação de `familias.html` aos parques infantis: confirmar que `?cat=parques_infantis` sem `local` abre a categoria
- [ ] "Dados OpenStreetMap; pode faltar algum", com link para corrigir no OSM
- Sem fonte aberta: pontos de monos e instituições sociais (levantamento à mão); percursos acessíveis (terreno).

### Estudantes: página `estudantes.html` ("Estudar em Faro") — publicada a 21/12/2026

#### FF-32 · Página "Estudar em Faro" (falta pouco)
`verificar` + `conteúdo` · **M** · **Prazo: antes de julho**
Confirmado na UAlg: residências, preços 2026/27, cantinas, refeição social, contactos. A página liga ao que já existe.
- [ ] Passe gratuito até 23 anos na Próximo (a página manda perguntar na bilheteira); confirmar com a Próximo / AMAL
      ("Passe Jovem Algarve" na VAMUS) e o que cobre por operador
- [ ] ESN Algarve (sem contacto oficial encontrado), Santa Casa e Pousada da Juventude (se têm quartos para estudantes)
- [ ] **Inglês revisto por outra pessoa**: é critério para fechar (`npm run check -- --warnings`)

#### FF-33 · Estudantes: valores, datas e ligações
`código` · **B** · Depende de: FF-03, FF-32
- [ ] `assets/data/estudantes.json`: `academic_year`, `values` (IAS 537,13, complemento 30% do IAS calculado no JS →
      161,14 €; preço médio de quarto ~339 €), `dates` (residências, bolsas DGES, semana de acolhimento)
- [ ] Valores por confirmar (`null`) não aparecem; datas passadas desaparecem; sem datas futuras, "consulte a DGES e os SASUAlg"
- [ ] Aviso no `check-site` quando o ano letivo acaba (a partir de 1 de agosto); destaque de 1 a 30/09 em `alertas.json`
- [ ] Ligações: filtro "Estudantes" de `oque-fazer-hoje.html`, checklist e zonas de `viver-em-faro.html`, `transportes`,
      `habitacao`; opcional: campi e residências no mapa
- [ ] Teste: as paragens "Universidade - Gambelas Norte/Sul" e "Universidade - Penha" existem no `autocarros.json`

---

## Etapa 4 — Página inicial e vida local (set 2027)

### FF-34 · Página inicial por necessidade
`código` + `conteúdo` · **M** · Depende de: FF-10, FF-13, FF-23
- [ ] Atalhos: preciso de ajuda, reportar um problema, encontrar serviços, habitação, o que fazer hoje
- [ ] Só atalhos para o que já funciona; manter 112, SNS 24 e farmácias no topo

### FF-35 · Assistente para reportar problemas por email
`código` · **M** · Depende de: resposta de FF-08. Só se a Faro Resolve não servir.
- [ ] Categoria, local e descrição geram um email para a entidade certa (Câmara, FAGAR, E-REDES); quem envia é o cidadão
- [ ] Alternativa "copiar texto"; não guarda dados nem promete acompanhamento
- Fotografias e localização de cidadãos trazem RGPD e moderação: mais uma razão para a parceria.

### FF-36 · Idosos, animais e saúde: preencher falhas (quase feito)
`verificar` + `conteúdo` · **M** · Resolve a parte informativa da issue #86
Feito: idosos (`idosos.html#apoio-domiciliario`, `#cuidadores`), animais (`viver-em-faro.html#animais`: CROAF, adoção,
animal perdido, urgência 24 h), saúde (`saude.html#saude-mental`).
- [ ] Passar os contactos para o formato de FF-04
- [ ] FindMyPet da OMV deu 503: rever se volta e pôr o link
- [ ] Opcional: praias que aceitam cães (lista com fonte); horários das 13 farmácias

### FF-37 · Vida na cidade: participação, pragas, piscinas e serviços digitais ✅
`verificar` + `conteúdo` · **B** — Feito: `viver-em-faro.html#participar` (orçamento participativo, reuniões, voto de
estrangeiros, juntas), `problemas-frequentes.html#pragas`, `lazer.html#piscinas`, `viver-em-faro.html#online`.
- [ ] Rever as piscinas quando a Assembleia Municipal votar a concessão. Depois fechar a issue #31

### FF-38 · Roteiros e passeios de um dia
`conteúdo` · **M** · Depende de: FF-05

Já existe `planeador.html` (`src/ui/planeador.js`), que sugere atividades conforme o tempo, os gostos e o orçamento, com
mapa, duração, preços e alternativas para chuva. Os roteiros podem partir dos mesmos dados (`assets/data/atividades.json`)
em vez de uma lista nova.
- [ ] Faro em 1 dia, num fim de semana e com crianças: pontos do mapa em lista ordenada, tempos estimados, link que abre
      o mapa com os pontos destacados
- [ ] Passeios de um dia: Olhão, Tavira, Loulé, Ria Formosa ("day trips from Faro", "Faro to Tavira train")
- [ ] Confirmar no Search Console que há procura

### FF-39 · Feriados, mercado e agenda
`conteúdo` + `código` · **M** · Depende de: decisão sobre quem mantém a agenda
- [ ] Feriados nacionais e municipal (7 de setembro), com o que abre e fecha (liga a "Domingo e Fora de Época")
- [ ] Horário e o que há no mercado municipal
- [ ] **Agenda só se houver quem a atualize todas as semanas** (uma agenda vazia é pior do que nenhuma): `eventos.json`
      com fonte por evento, filtros hoje / fim de semana / mês, eventos passados escondidos. Não há API da Câmara.
      Submissão por associações só depois. Opcional: página própria de estacionamento, se o Search Console o pedir

---

## Etapa 5 — Participação (a partir de out 2027)

**Arquitetura:** não migrar. O site fica no GitHub Pages e acrescentam-se GitHub Actions agendadas (0 €, repositório
público) e um Cloudflare Worker + D1 (plano Free: 100 000 pedidos/dia, 10 ms de CPU, 100 000 linhas escritas/dia, 5 GB;
acima do limite os pedidos falham, não são cobrados). O Worker usa `*.workers.dev` (ou `api.faroformoso.pt` se FF-51
avançar). **Se o Worker cair, o site continua igual.** Contas de utilizador ficam de fora. Cada fase é útil por si.

Só o responsável pode: criar a conta Cloudflare e a base D1; `wrangler login` e publicar o Worker; guardar os segredos
(GitHub: `VAPID_PRIVATE_KEY`, `ADMIN_TOKEN`; Worker: `ADMIN_TOKEN`). As sugestões (FF-41) já não precisam do Worker: usam o
Tally.

### FF-40 · Verificação automática das fontes
`código` · **M** · Depende de: nada (pode ser antecipada) · Responde à issue #120; o PR #121, fechado, pode servir de base
- [ ] `.github/workflows/atualizar-dados.yml` (semanal + `workflow_dispatch`) corre `scripts/verificar-fontes.mjs`
- [ ] Farmácias, restaurantes e hotéis comparados com o OSM (Overpass); PDF dos barcos por hash e aviso quando `year`
      deixa de ser o atual; mais tarde, o conversor GTFS abre um PR (o merge manual dispara o deploy)
- [ ] Mantém **uma única issue** com as diferenças; não altera os dados sozinho
- [ ] Testes com respostas Overpass guardadas

### FF-41 · Formulário de sugestões
`código` · **S** · Depende de: formulários no Tally · **Feito (dez 2026) com o Tally, sem Worker nem D1**
- [x] `sugestoes.html` + `src/ui/sugestoes.js`: formulário do Tally (tally.so, Bélgica, dados na UE) embebido com fundo
      transparente, sem título e altura dinâmica (`embed.js` do Tally); campos ocultos `lang` e `origem` (só o caminho
      da página deste site de onde a pessoa veio)
- [x] CSP só nesta página: só o ficheiro `https://tally.so/widgets/embed.js` em `script-src`, `https://tally.so` em
      `frame-src`; restantes páginas sem alterações. iframe em `sandbox` sem `allow-top-navigation`; redirecionamentos
      do formulário (`Tally.FormRedirect`) para fora do site travados; `tally.so` nunca guardado na cache do `sw.js`
- [x] Sem rede ou se o Tally não carregar em 15 s: link direto para o formulário e para as issues do GitHub
- [x] Ligada na navegação, no rodapé, em "Sobre o projeto", na pesquisa, no sitemap e no `sw.js`
- [x] Política de privacidade (`#sugestoes`): Tally como subcontratante, o que se guarda, 12 meses, como apagar
- [ ] **Responsável:** criar os formulários PT e EN no Tally (tipo, descrição obrigatória, página relacionada, email
      opcional, campos ocultos `lang` e `origem`) e pôr os IDs em `TALLY_FORMS` (`src/ui/sugestoes.js`)
- [ ] **Responsável:** apagar no Tally as respostas com mais de 12 meses (o plano grátis não o faz sozinho)
- [ ] **Responsável, contra bots (nas definições do Tally, nos dois formulários):** "Prevent duplicate submissions"
      por Respondent ID; limite de caracteres na descrição (ex.: 2000) e no campo de página; "Self email
      notifications" ligadas para ver logo picos de spam; **"Respondent email notifications" desligadas** (senão o
      formulário serve para mandar emails a qualquer endereço); sem "Redirect on completion"; 2FA na conta Tally
- [ ] Se aparecer spam: bloco `/recaptcha` (reCAPTCHA v2, grátis) antes do botão Enviar, **e** atualizar antes a
      política (`privacy.*`): a Google (EUA) passa a receber dados de quem abre o formulário
- [ ] Tratar o conteúdo das respostas (incluindo `lang` e `origem`) como texto não fiável: não abrir links sem
      confirmar, e nunca criar issues públicas no GitHub automaticamente a partir delas

### FF-42 · Notificações com a app fechada: envio
`código` · **M** · Depende de: conta Cloudflare (o Worker nasce aqui: FF-41 passou a usar o Tally)
- [ ] Worker: `POST /subscribe` e `/unsubscribe` (endpoint, chaves, língua); só endpoints de Google, Mozilla, Apple e
      Microsoft; `/admin/*` com token (listar, registar envios, apagar expiradas 404/410)
- [ ] `.github/workflows/enviar-push.yml` a cada 30 min corre `worker/scripts/enviar-push.mjs` com `web-push` (a cifra
      gasta CPU de mais para o Worker Free). Envia avisos IPMA **laranja e vermelhos** e alertas com `active`,
      `notify: true` e não expirados; cada `id` só uma vez (tabela `sent`); logs sem endpoints; modo `--dry-run`
- [ ] Reutilizar `selectFaroWarnings` e `toAlert`; o arranque de `avisos-ipma.js` só corre com `document`

### FF-43 · Notificações com a app fechada: no site
`código` · **M** · Depende de: FF-42 · Cobre a issue #73 para avisos; eventos só depois da agenda
- [ ] O sino (`src/utils/push-notifications.js`) chama `pushManager.subscribe` e regista no Worker; cancela ao desligar;
      com push ativo, `checkNewAlerts` e o `periodicsync` não notificam; se falhar, fica o comportamento atual
- [ ] `sw.js`: handler `push` com `tag` = id do alerta; subir `CACHE_VERSION`; Worker em `connect-src` de todas as páginas
- [ ] Testado em Android e em iPhone com a app instalada (no iPhone só funciona assim)
- [ ] Texto claro: as Actions podem atrasar-se, **não substitui os avisos oficiais de emergência**; o GitHub desliga os
      agendamentos após 60 dias sem atividade

---

## Contínuo

### FF-44 · Partilha e dados para motores de busca
`código` · **M** · Depende de: FF-05
- [ ] Botão "Partilhar" (`navigator.share`) ou "Copiar link" (`navigator.clipboard`), num partial comum; `ui.share`,
      `ui.share_copied`
- [ ] Imagem de partilha 1200×630 por página principal em `assets/branding/og/` (paleta, Fraunces, farol), PT e EN;
      `og:image` (+ `width`/`height`/`alt`) e `twitter:card="summary_large_image"`
- [ ] JSON-LD verdadeiro e validado (Rich Results Test): `BreadcrumbList` num partial, `Beach`/`TouristAttraction` em
      `praias.html`, `FAQPage` em `problemas-frequentes.html`, `LandmarksOrHistoricalBuildings` em `historia-faro.html`.
      Nada de `Review`/`AggregateRating`
- [ ] Distribuição (sem spam): responder em r/algarve, r/portugal, grupos de expats e TripAdvisor com o link certo;
      pedir links a juntas, UAlg e Turismo do Algarve; README com captura e `topics`; melhorar os dados de Faro no OSM

### FF-45 · Cartaz com QR e widget dos barcos
`código` · **M** · Depende de: FF-25 e contacto com alojamentos · Substitui a issue #89
- [ ] Cartaz para imprimir (`print.css`) com QR gerado no build ou SVG estático, sem serviço externo (ex. "Barcos para as
      ilhas → `praias.html`") para alojamentos, cafés e juntas
- [ ] `widget-barcos.html`: próximo barco e último regresso a partir de `barcos.json`, com link para o site, para
      `<iframe>` noutros sites. **Atenção:** `frame-guard.js` esconde a página dentro de molduras de outros sites, e
      FF-51 põe `frame-ancestors 'self'`: o widget precisa de exceção nos dois

### FF-46 · GitHub Sponsors
`código` · **B** · Depende de: perfil aprovado (https://github.com/sponsors/papoon dá 404 até lá)
- Pré-requisito: github.com/sponsors → Set up para `papoon`, Stripe Connect, níveis (ex. 2, 5, 10 €/mês), W-8BEN.
  O Sponsors (sem comissão) serve o apoio mensal; o Buy Me a Coffee fica para doações pontuais.
- [ ] `.github/FUNDING.yml`: `github: papoon` e `buy_me_a_coffee: faroformoso`
- [ ] Rodapé (`.donation-container`): segundo `a.donation-button` com ícone `#i-heart` (novo `<symbol>` em
      `src/partials/icons.html`, junto de `i-coffee`), wrapper flex com `gap` e `flex-wrap`
- [ ] `sobre-projeto.html` ("Apoiar o Projeto"): link `about.contact_sponsor_link`; `terms.donations_p2` passa a incluir
      o GitHub Sponsors
- [ ] Chaves: `footer.sponsor_button` (Apoio mensal / Monthly support), `ui.sponsor_aria_label`, `about.contact_sponsor_link`
- [ ] Política e `sw.js` não mudam. Verificar: botões lado a lado no desktop e quebra a 360 px, modo escuro, foco, EN
- Outras melhorias às doações: pedido discreto a quem instala a PWA ou volta muitas vezes; página de custos e apoiantes.

### FF-47 · Apoios institucionais
`decisão` · **M** · Depende de: FF-07 com 1 a 2 meses de dados
- [ ] Dossier de uma página (PT e EN): o que é, utilidade pública, princípios (sem publicidade, sem tracking, WCAG, ISC),
      números de tráfego, o que se pede e o que a entidade ganha
- [ ] Tipo de pedido, do mais fácil ao mais difícil: divulgação ou parceria de dados → apoio em espécie (domínio,
      tradução, revisão) → dinheiro (valor anual ou candidatura a fundo)
- [ ] Alvos: Câmara (divulgação, dados abertos, pequeno apoio), juntas, Região de Turismo do Algarve, UAlg (estágios,
      projetos de alunos, validação de dados), Portugal Inovação Social, Fundação Calouste Gulbenkian, Algarve 2030.
      Confirmar contactos e prazos no momento; não guardar contactos pessoais no repositório
- [ ] Muitos fundos só aceitam pessoas coletivas: decidir entre criar uma associação ou candidatar com uma parceira
- [ ] Autorização por escrito para nome e logótipo; **acordo escrito de que o apoio não dá controlo editorial**
- Quando houver apoio: secção "Apoiado por" em `sobre-projeto.html` (antes de "Contacto"), linha opcional
  `footer.supported_by` no rodapé (só texto), logótipos em `assets/apoios/` (estáticos, legíveis em modo escuro),
  "Apoiado por X, mas não é um site oficial de X" em `footer.unofficial`, `terms.service_highlight` e
  `privacy.controller_desc`, `terms.institutional_support_p1`; chaves `about.supporters_title`/`_intro`. Nunca parecer o
  site da entidade.

### FF-48 · Acessibilidade: passar a WCAG 2.2 AA
`código` · **M** · Depende de: nada; repetir no fim de cada etapa
- [ ] Auditoria página a página com leitor de ecrã real (contraste, foco, teclado, `alt`, labels)
- [ ] Atualizar a declaração (hoje: conformidade **parcial** com WCAG **2.1** AA) com o resultado verdadeiro

### FF-49 · Testes no browser e lista offline automática
`código` · **M** · Depende de: nada. Vale mais antes da etapa 2, porque cada página nova mexe à mão em `sw.js`
- [ ] Testes E2E (ex. Playwright) de mapa, pesquisa, favoritos e modo offline
- [ ] Lista de páginas do `sw.js` gerada a partir de `scripts/pages.mjs` (ou `vite-plugin-pwa` com `injectManifest`)

### FF-51 · Cabeçalhos HTTP de segurança com a Cloudflare à frente do GitHub Pages
`código` + `verificar` · **M** · Depende de: conta Cloudflare, acesso ao registo `.pt` e FF-50

**Porquê.** O GitHub Pages não deixa definir cabeçalhos. Hoje há CSP em `<meta>` e `frame-guard.js`. Faltam: **HSTS**
(a primeira visita por `http://` pode ser intercetada numa Wi-Fi pública; `.pt` não está na lista de pré-carregamento),
**`frame-ancestors`** (`frame-guard.js` não corre num `<iframe sandbox>` sem `allow-scripts`; impacto hoje quase nulo, mas
depende disso continuar verdade), **`nosniff`, `Permissions-Policy`, `Referrer-Policy`** (em `<meta>` são ignorados).

**Proposta:** DNS de `faroformoso.pt` na Cloudflare (Free) com proxy ligado; o site e o deploy ficam no GitHub Pages.
Custo 0 €. *Alternativa:* alojar no Cloudflare Pages com um ficheiro `_headers` no repositório (entra no `viteStaticCopy`);
muda o deploy (`wrangler pages deploy` e um token nos segredos), o `CNAME` deixa de servir e a política muda mais.
Reavaliar se a opção principal correr mal.

- [ ] **Antes:** listar todos os registos DNS atuais, sobretudo os de email (`info@faroformoso.pt`: MX, SPF, DKIM,
      DMARC); `curl -sI https://faroformoso.pt/ > antes.txt`; confirmar em Settings → Pages que o certificado está emitido
      e "Enforce HTTPS" ativo
- [ ] **Zona:** Add a site → Free; comparar registos importados; com proxy: os quatro `A` do GitHub Pages
      (`185.199.108.153`, `.109.153`, `.110.153`, `.111.153`) e os `AAAA` se existirem, `www` `CNAME` para
      `papoon.github.io`; email **sem proxy**; nada de wildcards (domain takeover)
- [ ] **TLS:** `Full (strict)`, Always Use HTTPS, TLS mínimo 1.2. **HSTS por fases, só depois de tudo em HTTPS:**
      `max-age=300` sem `includeSubDomains` → uma semana depois `max-age=31536000` com `includeSubDomains` → `preload`
      opcional e quase irreversível
- [ ] **Transform Rules → Modify Response Header** (todos os pedidos de `faroformoso.pt` e `www`), *Set*:

  | Cabeçalho | Valor |
  |---|---|
  | `Content-Security-Policy` | `frame-ancestors 'self'` (só esta diretiva; a `<meta>` continua a principal) |
  | `X-Frame-Options` | `SAMEORIGIN` |
  | `X-Content-Type-Options` | `nosniff` |
  | `Referrer-Policy` | `strict-origin-when-cross-origin` (importa por `mapa.html?local=…` levar coordenadas) |
  | `Permissions-Policy` | `geolocation=(self), microphone=(self), camera=(), payment=(), usb=(), browsing-topics=()` |
  | `Cross-Origin-Opener-Policy` | `same-origin` |

  Fora, de propósito: `Cross-Origin-Embedder-Policy` (parte os mosaicos do OSM) e toda a CSP em cabeçalho (cada página
  tem um `connect-src` diferente e o `npm run check` valida as `<meta>`).
- [ ] **Nameservers:** trocar no registo `.pt` (até 24 h de propagação)
- [ ] **Certificado do GitHub:** com o proxy, o GitHub pode dar o domínio como mal configurado e deixar de renovar. Vigiar
      nas semanas seguintes; se deixar, passar a `Full` sem `strict` ou à alternativa Cloudflare Pages
- [ ] **No mesmo commit que liga o proxy:** política de privacidade (PT/EN e fallback): `privacy.external_apis_hosting`
      (Cloudflare como rede de distribuição e proteção: recebe IP, user-agent e URL de cada pedido, incluindo `?local=`),
      `privacy.transfers_desc`, `privacy.legal_basis_item1` (confirmar que cobre a CDN), `privacy.last_updated`;
      `.claude/CLAUDE.md` (cabeçalhos na Cloudflare, não no repositório; continuar sem os pôr em `<meta>`;
      `frame-guard.js` fica como segunda barreira); `SECURITY.md` ("Já conhecido", PT e EN)
- [ ] Sem cookies novos: Bot Fight Mode desligado e nenhuma regra de *challenge* (`__cf_bm`, `cf_clearance`)
- [ ] **Verificar:** `dig +short` dá IPs da Cloudflare; `server: cloudflare` e `cf-ray`; cabeçalhos em `/`,
      `/en/mapa.html`, `/assets/data/alertas.json` e `/sw.js`; `http://` dá 301 e `www` redireciona; uma página local com
      `<iframe sandbox="allow-forms" src="https://faroformoso.pt/">` fica em branco com erro de `frame-ancestors`; "perto
      de mim", voz, instalação e offline sem erros; email para `info@` chega; securityheaders.com ou Mozilla Observatory
- [ ] **Reverter:** proxy desligado (nuvem cinzenta) tira os cabeçalhos, mas o HSTS fica nos browsers até o `max-age`
      expirar (por isso começa em 5 min). Voltar aos nameservers antigos só se a Cloudflare sair de todo
- Efeito noutras tarefas: FF-07 pode usar as estatísticas do proxy; FF-42 pode usar `api.faroformoso.pt`; FF-45 precisa
  de exceção para o widget.

### FF-52 · Links de afiliado (hotéis e atividades)
`decisão` + `código` · **M** · Depende de: FF-07 com tráfego medido e decisão de mudar a promessa "sem publicidade"

Opção "possível, com cuidado". Rascunho colaborativo no [Claude Docs](https://claude.ai/artifact/EqPd54o6KDDinSzoJHMphs).
**Princípios:** utilidade pública primeiro (saúde, farmácias, alertas, água, ambiente, serviços municipais e emergência
**nunca** têm afiliados); cada link pago identificado como "Parceiro" junto ao link; a comissão não muda a ordem, a escolha
nem o `destaque`; o website oficial nunca é trocado pelo link do parceiro; só links simples, sem widgets nem scripts de
terceiros (CSP e política de cookies iguais).

**Conflito:** o site diz "sem publicidade" em `footer.mission`, `about.author_support` e `home.closing_description`. Com o
primeiro link real, mudar no mesmo commit (ex. "gratuito, sem anúncios nem tracking; alguns links de reserva são de
parceiros").

- [ ] **Fase 1 (pode ir sem programa aprovado):** campo opcional `booking` (`provider`, `url`, `urlEn`) em `hoteis.json`;
      códigos num só sítio, `src/data/afiliados.js`, juntados com `URL`/`searchParams`, com sub-ID por página; em
      `renderHoteis` um `a.btn-reservar` só se `isHttpUrl` aceitar, `rel="sponsored noopener noreferrer"`,
      `target="_blank"`, selo `listings.partner_badge` com `title` `listings.partner_note`, `urlEn` em `/en/`; passar
      "Ver no mapa" e "Website" para i18n; secção nos termos (programas, preços do parceiro, contrato com o parceiro) e
      parágrafo na política (cookies só no site do parceiro, depois do clique); teste Vitest
- [ ] **Fase 2:** candidaturas ao Booking.com e GetYourGuide (Civitatis tem entrada mais fácil); links em `hoteis.html` e
      `lazer.html` (Ria Formosa, ilhas; HTML estático com `data-i18n`); nota de parceiro no topo; mudar os textos da missão
- [ ] **Fase 3:** TheFork em `restaurantes.html`; transfers e aluguer em `transportes.html`/`mobilidade.html`; retirar
      programas que não rendem
- Chaves: `listings.book_now`, `listings.book_table`, `listings.partner_badge`, `listings.partner_note`,
  `listings.view_map`, `listings.website`, `terms.affiliates_*`, `privacy.affiliates_*`. Revisão dos links de 180 em 180 dias.
- Fiscal: comissões são rendimento (atividade nas Finanças, isenção do art. 53.º do CIVA a ver): confirmar com um contabilista.

---

## Ideias sem tarefa

- Calendário de recolha de lixo por zona, com "a minha zona" em `localStorage` (falta fonte de dados).
- Simulador de custo de vida em `viver-em-faro.html` (soma os valores do `.cost-grid`, tudo no cliente).
- Patrocínio local sem tracking: logótipo e link estáticos com o rótulo "Patrocinador"; evitar a área da saúde.
- B2B para alojamentos: QR para o quarto ou versão com a marca deles; o conteúdo continua grátis. White-label para outras
  cidades (licença ISC). Só se o tráfego o justificar.
- Obras e cortes de trânsito: sem fonte aberta; usar `alertas.json` à mão.
- Fases opcionais dos planos (sismos recentes, paragens no mapa, campi no mapa).

## Fora do roadmap

- **Adiar até haver equipa ou parceiros:** votações (pouco representativas, fáceis de manipular, podem parecer consulta
  oficial), painel de gestão com permissões (o Git já dá histórico e revisão), submissões por instituições, "Como está
  Faro?", mais línguas (FR/ES/DE: a estrutura `/<lang>/` serve, falta tradução profissional), audioguia por voz.
- **Não fazer:** publicidade tipo AdSense (banner de consentimento, lento, contradiz a missão), funcionalidades pagas,
  destaques pagos, avaliações de locais, gamificação, notícias, rádio.

## Issues abertas no GitHub: o que fazer

| Issue | Sugestão | Porquê |
|---|---|---|
| #19 Contactos rápidos | Manter até FF-13 | A página de emergências resolve |
| #30 Vida prática | Fechar | Checklist e custos já existem em `viver-em-faro.html` |
| #31 Utilidade pública | Fechar depois de rever as piscinas (FF-37) | O resto está feito |
| #36 AdSense | Fechar | Contradiz "sem publicidade" |
| #37 Parceiros | Manter, sem data | Só com as regras de FF-52 |
| #71 Previsão do tempo | Fechar | Feito (Open-Meteo) |
| #72 Avaliações de locais | Fechar | Exige contas e moderação |
| #73 Push para eventos | Manter até FF-43 | |
| #86 Animais | Manter até FF-36 | Só a parte informativa; anúncios com fotos exigem moderação |
| #87 Notícias | Fechar | Trabalho editorial diário; os alertas cobrem o essencial |
| #88 Gamificação | Fechar | Não resolve uma necessidade concreta |
| #89 QR turísticos | Substituir por FF-45 | |
| #90 Supabase | Substituir por FF-41 | Sugestões com o Tally; Cloudflare D1 só se FF-42 avançar |
| #91 Rádio | Fechar | Fora da missão; direitos de autor |
| #120 Dados automáticos | Substituir por FF-40 | |

## Já feito

Páginas em inglês estáticas em `/en/` (com hreflang, sitemap, seletor por link e redireção de `?lang=`); pesquisa
completa, sem acentos e por nome; avisos do IPMA; tempo, UV, pólenes e mar; barcos 2026 com próximo barco; chegar a
Faro; checklist do novo residente; frases úteis; arrendar sem burlas; trabalho remoto e coworking; acessibilidade e
animais no mapa; domingo e fora de época; tempos de espera nas urgências (link); atalhos da PWA; alertas em produção
(`alertas.json`, ver [ALERTAS.md](ALERTAS.md)); validação de i18n, `tel:` e datas antigas no CI; testes unitários;
transportes de dia; secção da água; página de estudantes; idosos, animais e saúde mental; participação, pragas, piscinas
e serviços online.

Também feito, sem tarefa própria: **mapa interativo** com "perto de mim", lista por distância, pesquisa e ficha de cada
local (ver FF-31); **planeador de atividades** (`planeador.html`); bloco **"Faro agora"** na página inicial (avisos, praias
e tempo de hoje, `src/ui/faro-agora.js`); **favoritos** renovados (página própria, locais do mapa, aviso quando um favorito
deixa de existir, `src/utils/favorites-availability.js`); **segurança** (CSP sem `'unsafe-inline'`, `frame-guard.js`,
URLs de dados validados por `sanitize.js`, `SECURITY.md`, `security.txt`, Dependabot, actions fixadas por SHA).

## Como manter

Rever no fim de cada etapa. Ao fechar uma tarefa, marcar aqui o estado e registar os dados confirmados em
[VERIFICACAO_DADOS.md](VERIFICACAO_DADOS.md). Antes de mexer em `sw.js` ou dependências, ler as notas de
[.claude/CLAUDE.md](../.claude/CLAUDE.md) sobre o bundling do Vite e o `package-lock.json`.
