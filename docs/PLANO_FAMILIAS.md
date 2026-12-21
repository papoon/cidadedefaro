# Plano: Famílias com Crianças (lacuna 7.6)

Plano de implementação da lacuna 7.6 de [LACUNAS_DEZEMBRO_2026.md](LACUNAS_DEZEMBRO_2026.md): uma página
para quem tem filhos em Faro ou vem viver para cá com eles. Cobre creche gratuita, pré-escolar e escola,
apoios, saúde infantil e tempos livres.

Estado: **proposta** (1 dezembro 2026). Nada implementado.

---

## 1. Porquê, e o que já existe

**Porquê.**
- "Creche" não aparece em nenhuma página do site.
- **Creche gratuita (Creche Feliz)**: abrange as crianças nascidas a partir de 1/09/2021. **Desde abril de
  2026 a inscrição é feita só na Segurança Social Direta** (a app Creche Feliz acabou). No privado só há
  gratuitidade se não houver vaga na rede social da zona
  ([DECO](https://www.deco.proteste.pt/familia-consumo/bebes-criancas/noticias/creches-gratuitas-tudo-precisa-saber),
  [gov.pt](https://www.gov.pt/noticias/creche-feliz-vagas-alargadas-a-creches-geridas-por-entidades-publicas)).
  Há um formulário de manifestação de interesse para quem não encontra vaga.
- **O pré-escolar em Faro tem falta de vagas**: pais protestaram na Câmara depois do fecho de uma
  resposta de uma IPSS ([Barlavento](https://www.barlavento.pt/pais-de-criancas-sem-vagas-no-ensino-pre-escolar-protestam-em-faro/)).
  Há acordos Governo–Câmara para abrir salas novas
  ([gov.pt](https://portugal.gov.pt/gc25/comunicacao/comunicados/assinados-no-algarve-primeiros-acordos-com-municipios-para-abertura-de-vagas-de-pre-escolar)).
  Está prevista a abertura da creche Salta-Pocinhas em 2026/27.
- **Matrículas**: são feitas no Portal das Matrículas. Em 2026/27 o pré-escolar e o 1.º ano foram de
  **22/04 a 1/06** (só os pedidos até 1/06 têm prioridade), com listas no 1.º dia útil de julho
  (Despacho n.º 4472-A/2026). O despacho para 2027/28 deve sair na primavera de 2027.
- **Agrupamentos do concelho** (confirmados pelas transferências da Câmara): **João de Deus, Pinheiro e
  Rosa, Tomás Cabreira, D. Afonso III, Montenegro**. A EB1 da Culatra é gerida pelo AE Dr. Alberto Iria
  (Olhão) ([Postal](https://postal.pt/algarve/municipio-de-faro-reforca-apoio-as-escolas-com-transferencia-de-19-milhoes-de-euros)).
  A escola é atribuída em função da morada; não há dados abertos com as áreas de influência.
- **Parques infantis**: há **57** `leisure=playground` no OpenStreetMap na zona de Faro (só 5 com nome),
  consultado a 1/12/2026. Chega para uma camada no mapa.

**O que já existe:**

| Onde | O quê |
|---|---|
| `oque-fazer-hoje.html` | Etiqueta "Família": Ciência Viva, Parque Infantil, Jardim Manuel Bivar, Fórum |
| `viver-em-faro.html` › checklist | Inscrição no centro de saúde (número de utente) |
| `saude.html` / `saude-onde-ir-agora.html` | Hospital de Faro (com pediatria), SNS 24, triagem |
| `praias.html` | Praias, bandeiras, praia acessível |
| `mapa.html` | Camadas OSM via Overpass (padrão para os parques infantis) |

---

## 2. Decisão: página própria

**Recomendação: página nova `familias.html` ("Faro com Crianças")**, organizada pela idade da criança
(0–3, 3–6, 6+). É assim que os pais pensam ("o meu filho tem 2 anos, o que faço?"). O público é claro e
o tema não cabe em `viver-em-faro.html`.

---

## 3. Conteúdo da página

1. **Por idade** (três cartões no topo, cada um com o essencial e links para as secções abaixo):
   - **0–3 anos**: creche gratuita, licença parental (link oficial), abono pré-natal e abono de família,
     vacinas;
   - **3–6 anos**: pré-escolar (matrícula, falta de vagas, alternativas);
   - **6+ anos**: 1.º ano, AEC e CAF (prolongamento), refeições escolares e escalões, ATL e férias.
2. **Creche gratuita, passo a passo**: quem tem direito, como procurar vaga na Segurança Social Direta
   (pela morada de casa **ou** do trabalho), manifestação de interesse se não houver vaga, quando o
   privado é gratuito, amas certificadas. Link para a Carta Social (já usada em `idosos.html`).
3. **Pré-escolar e escola**:
   - Portal das Matrículas: autenticação (CC, CMD ou credenciais das Finanças), documentos, **datas do
     ano em curso** (do JSON, §4), prioridade a quem se inscreve dentro do prazo;
   - a escola é atribuída pela morada ou pelo local de trabalho; prioridades (irmãos, etc.);
   - **lista dos agrupamentos de Faro** com o site e o contacto de cada um, e a nota "confirme com o
     agrupamento qual a escola da sua morada" (sem pesquisa por morada; não há dados abertos);
   - falta de vagas no pré-escolar: o que fazer (inscrever dentro do prazo em várias opções, IPSS,
     manifestação de interesse, a Creche Feliz pode continuar se não houver vaga no pré-escolar — confirmar
     se continua em vigor);
   - crianças estrangeiras: equivalências e Português Língua Não Materna (link DGE).
4. **Apoios às famílias**: abono de família (escalões, link SS), Garantia para a Infância, ação social
   escolar (refeições, livros: os manuais gratuitos via MEGA), cartão Família Numerosa (APFN), apoios
   municipais de Faro (confirmar em F0: apoio à natalidade, material escolar, transporte escolar).
5. **Saúde infantil**: médico de família e enfermagem de saúde infantil no centro de saúde, Plano Nacional
   de Vacinação (gratuito), urgência pediátrica no Hospital de Faro (ligar primeiro para o SNS 24 se não
   for grave; reutilizar o texto de `saude-onde-ir-agora.html`), Linha SOS Criança 116 111 e o Centro
   Antivenenos (800 250 250), saúde oral (cheque-dentista).
6. **Tempos livres**:
   - parques infantis: link para a camada nova do mapa (§5);
   - atividades: Ciência Viva, Biblioteca Municipal (hora do conto), praias com nadador-salvador, ligação
     à etiqueta "Família" em `oque-fazer-hoje.html`;
   - campos de férias e ATL municipais: com datas de inscrição no JSON;
   - dias de chuva: ideias rápidas (link para o "fora de época").
7. **Mudar para Faro com crianças** (para quem vem de fora): número de utente para a criança, matrícula
   fora de prazo (é possível ao longo do ano, sujeita a vaga), documentos a trazer (boletim de vacinas,
   certificados escolares). Liga à checklist de `viver-em-faro.html`.
8. Fontes e data de verificação.

**Regras:** só factos com fonte oficial; datas com o ano letivo; nada de "a melhor escola"; sem `innerHTML`.

---

## 4. Dados: `assets/data/familias.json` (manual)

```json
{
  "verified": "2026-12-01",
  "school_year": "2026/2027",
  "enrolment": {
    "next_year": "2027/2028",
    "preschool_first_grade": { "from": null, "until": null, "lists": null, "source": null }
  },
  "school_groups": [
    { "id": "joao-de-deus", "name": "Agrupamento de Escolas João de Deus", "url": "https://…", "phone": "…" }
  ],
  "dates": [
    { "id": "ferias-verao-2027", "type": "holiday_camp", "from": "2027-05-01", "until": "2027-05-31",
      "source": { "name": "Câmara Municipal de Faro", "url": "https://…" } }
  ]
}
```
- `enrolment.*` a `null` até sair o despacho de 2027/28. Nesse caso o texto mostra o padrão do ano
  anterior ("em 2026/27 foi de 22 de abril a 1 de junho; as datas de 2027/28 ainda não foram publicadas").
- Os nomes dos agrupamentos não se traduzem (`translate="no"`).
- `src/data/familias.js`, com funções puras: `upcomingDates` e `isStale` (partilhadas com os planos
  7.3/7.4/7.5 em `src/utils/`) e `enrolmentStatus(enrolment, today)` →
  `not_published | upcoming | open | closed`, para o cartão "Matrículas: abertas até 1 de junho" a
  aparecer na época certa.
- `check-site`: aviso se `verified` tiver mais de 60 dias; aviso **a partir de 1 de abril** se
  `enrolment.preschool_first_grade.from` ainda for `null` (o despacho costuma sair por essa altura).

---

## 5. Parques infantis no mapa

- Nova camada em `src/data/mapa.js` com `nwr["leisure"="playground"]` (as três geometrias, com `center`
  para áreas). Segue o padrão das camadas Overpass que já existem (coworking, veterinários, parques para
  cães).
- Popup: nome se existir, senão "Parque infantil"; `wheelchair`/`surface`/`access` se existirem.
- O teste `tests/mapa-camadas.test.js` (já existe) cobre a camada nova.
- Esta camada é também a da lacuna 7.10; quem a fizer primeiro fecha as duas.
- Opcional: parâmetro `mapa.html?camada=parques-infantis` para o link a partir de `familias.html` abrir já
  com a camada ligada. Verificar se `mapa.js` já suporta isto; se não, é uma alteração pequena e útil para
  outras páginas.

---

## 6. Integração no resto do site
- `src/partials/navigation.html`: link no grupo Viver.
- `oque-fazer-hoje.html`: no filtro "Família", link "Guia para famílias".
- `viver-em-faro.html`: na checklist, um passo opcional "Tem filhos? Creche e escola", só com link.
- `saude.html`: link para a secção de saúde infantil.
- Destaque sazonal em `alertas.json`: em abril/maio, "Matrículas para o pré-escolar e 1.º ano abertas até
  …", gerado a partir do `enrolmentStatus` ou escrito à mão.

---

## 7. Checklist de nova página
- [ ] `familias.html` em `htmlPages` (`scripts/pages.mjs`)
- [ ] Link em `src/partials/navigation.html`
- [ ] `sitemap.xml` PT + `/en/` com os 3 alternates
- [ ] `<head>`: `hreflang` + `meta.familias.*` com `data-i18n`/`data-i18n-attr="content"`
- [ ] Chaves `families.*` em `pt.json` **e** `en.json` (o público inclui famílias estrangeiras: EN cuidado)
- [ ] `sw.js`: `./familias.html`, `./en/familias.html`, `./assets/data/familias.json`; **subir
      `CACHE_VERSION`**
- [ ] `fetch` através de `siteUrl()`
- [ ] `npm run check`, `npm test`, `npm run build`; `build-en.mjs --verbose` sem texto PT esquecido

---

## 8. Testes (`tests/`)
- `familias.test.js`:
  - JSON válido (datas ISO, `from <= until`, agrupamentos com `url` `https://`, `school_year` no formato
    certo);
  - `enrolmentStatus`: `null` → `not_published`; antes de `from` → `upcoming`; entre `from` e `until` →
    `open`; depois → `closed`;
  - render: com `not_published` aparece o texto do ano anterior; nenhum `innerHTML`.
- `mapa-camadas.test.js`: a camada de parques infantis está registada e gera a query certa.
- `check-site`: com a data simulada a 2/04 e o `from` a `null` → aviso.

---

## 9. Fases

| Fase | Entrega | Depende de |
|------|---------|-----------|
| **F0** | Confirmar: sites e contactos dos 5 agrupamentos e se há outros (Estoi, Santa Bárbara de Nexe); regras atuais da Creche Feliz (incluindo continuar na creche sem vaga no pré-escolar); apoios municipais de Faro (natalidade, material, transporte escolar, campos de férias e ATL); Garantia para a Infância; se a creche Salta-Pocinhas abriu. Registar em [VERIFICACAO_DADOS.md](VERIFICACAO_DADOS.md) | — |
| **F1** | `familias.html` estática (secções 1–8) + i18n PT/EN + checklist §7 | F0 |
| **F2** | Camada de parques infantis no mapa + teste (fecha parte da 7.10) | — (pode ir em paralelo) |
| **F3** | `familias.json` + `familias.js` (estado das matrículas, datas) + testes + avisos no `check-site` | F1 |
| **F4** | Ligações (§6) e destaque sazonal das matrículas | F1, F3 |

Esforço total: **Médio**. É sobretudo conteúdo e verificação; o código é pequeno (o estado das matrículas e
uma camada do mapa).

**Calendário sugerido:** publicar **antes de abril de 2027**, quando abrem as matrículas do pré-escolar e do
1.º ano. É a altura em que esta página vale mais.

---

## 10. Riscos

| Risco | Mitigação |
|-------|-----------|
| Pais tomarem a lista de agrupamentos como "a escola da minha morada" | Texto explícito: a escola é atribuída pela morada e é preciso confirmar com o agrupamento; sem pesquisa por morada |
| Datas de matrícula erradas ou do ano errado | `enrolment` a `null` até ao despacho; mostrar o ano letivo; aviso no `check-site` a partir de abril |
| Regras da Creche Feliz a mudar (mudaram em abril de 2026) | Data de verificação; link sempre para a SS; revisão semestral |
| Tema sensível (falta de vagas) | Factos e alternativas práticas, sem culpar entidades |
| Parques infantis no OSM incompletos ou desatualizados | "Dados OpenStreetMap; pode faltar algum"; link para corrigir no OSM |
