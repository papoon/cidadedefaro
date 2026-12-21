# Plano: Estudantes em Faro / Universidade do Algarve (lacuna 7.5)

Plano de implementação da lacuna 7.5 de [LACUNAS_DEZEMBRO_2026.md](LACUNAS_DEZEMBRO_2026.md): uma página
para quem vem estudar para Faro, portugueses deslocados e internacionais (Erasmus e graus completos). Cobre
alojamento, como chegar aos campi, o passe, comer barato, bolsas e os primeiros passos.

Estado: **F1 publicada** (21 dezembro 2026): `estudantes.html`, sem passe nem datas. F0 quase completa (ver
[VERIFICACAO_DADOS.md](VERIFICACAO_DADOS.md)); falta o passe gratuito na Próximo. Inglês por rever por outra pessoa. F2–F5 por fazer.

---

## 1. Porquê, e o que já existe

**Porquê.**
- O preço do alojamento é, segundo o reitor, o principal travão à vinda de estudantes
  ([Postal](https://postal.pt/cultura/ensino/preco-do-alojamento-e-principal-travao-a-captacao-de-estudantes-diz-reitor-da-ualg/)).
  Um quarto custa em média ~339 €
  ([Postal](https://postal.pt/economia/quartos-para-estudantes-custam-em-media-339-euros-em-faro/)).
- A UAlg está a abrir **298 camas novas** em residências nos campi de Gambelas e da Penha em 2026/27
  ([Observador](https://observador.pt/2026/07/27/universidade-do-algarve-abre-298-novas-camas-em-residencias-universitarias-no-proximo-ano-letivo/)).
- Em 2026/27 entrou em vigor um **novo sistema de ação social**, aplicado por fases. O complemento de
  alojamento dos bolseiros deslocados passa para **30% do IAS (~161 €/mês)**. Considera-se deslocado,
  sem mais prova, quem mora a ≥ 50 km. A candidatura geral decorreu de 14/08 a 2/10/2026
  ([gov.pt](https://portugal.gov.pt/gc25/comunicacao/comunicados/novo-sistema-de-acao-social-no-ensino-superior-reforca-apoios-a-estudantes-a-partir-de-20262027-),
  [Portaria 331-B/2026](https://wwwcdn.dges.gov.pt/sites/default/files/portaria_n._331_b_2026_1.pdf),
  [RFM](https://rfm.pt/atualidade/23685/bolsas-de-estudo-20262027-descobre-os-novos-apoios-para-estudantes-universitarios)).
- **Passe gratuito para jovens até aos 23 anos** (estudantes ou não): há uma notícia gov.pt de 6/07/2026
  ([gov.pt](https://www.gov.pt/noticias/jovens-ate-aos-23-anos-ja-podem-usar-passe-gratuito)) e o
  regulamento da AMAL tem um "Passe Jovem Algarve" na rede VAMUS
  ([AMAL](https://amal.pt/images/Regul_Interm_Apoios_Mob_AMAL_6Alt_Proj_CI20260109_VF4.pdf)). **Falta
  confirmar como funciona na Próximo** (os urbanos de Faro).
- Há muitos estudantes internacionais
  ([Portugal Resident](https://www.portugalresident.com/hundreds-of-international-students-take-up-places-at-university-of-the-algarve/)),
  e a versão EN da página tem tanto peso como a PT.

**O que já existe:**

| Onde | O quê |
|---|---|
| `oque-fazer-hoje.html` | Cartões com a etiqueta "Estudantes": cafés para estudar, restaurantes económicos, gaming |
| `viver-em-faro.html` | Checklist (NIF, NISS, registo UE, AIMA, SNS), arrendamento sem burlas, trabalho remoto/SIM, Gambelas descrita como zona perto da UAlg |
| `mapa.html` | Coworking |
| GTFS Próximo (lacuna 7.1) | Linhas para os campi, confirmadas no feed: **Gambelas → 18 e 19** (paragens "Universidade - Gambelas Norte/Sul"); **Penha → 3 e 18** ("Universidade - Penha", "Estrada da Penha - Universidade"); **17** Penha ⇄ Gambelas ⇄ Praia de Faro, só no verão. Ao fim de semana há menos viagens: a 18 faz 49 viagens extra em período escolar |

---

## 2. Decisão: página própria

**Recomendação: página nova `estudantes.html` ("Estudar em Faro")**, que **liga** ao que já existe em vez
de o copiar (checklist, burlas, cafés). O público é claro, a pesquisa "student Faro accommodation" vale
uma página com meta próprio em EN, e é o ponto de entrada natural para quem chega em setembro.

---

## 3. Conteúdo da página

1. **Primeiros passos** (resumo de 5 linhas, com links):
   - nacionais: alojamento → bolsa/complemento → passe → inscrição no centro de saúde (se mudar de morada);
   - internacionais: Gabinete de Relações Internacionais e Mobilidade da UAlg (Campus de Gambelas,
     Edifício 5, `international@ualg.pt`, +351 289 244 455; confirmar em F0) → NIF → checklist de
     `viver-em-faro.html` com o perfil certo → ESN Faro (comunidade, grupo de casas, ESNcard).
2. **Alojamento**:
   - residências SASUAlg: onde ficam, preço para bolseiros e não bolseiros, quando e onde candidatar;
     as camas novas em Gambelas/Penha;
   - outras opções: residência da Santa Casa (feminina), Pousada da Juventude de Faro (quartos para
     estudantes), quartos no mercado privado com o preço médio de referência e a data;
   - **link para "Arrendar sem burlas"** (`habitacao.html` ou `viver-em-faro.html`, conforme a lacuna
     7.4), mais 3 dicas específicas para estudantes: não pagar sem ver a casa, contrato e recibos para o
     IRS dos pais e para o complemento de alojamento, desconfiar de quartos "Erasmus" anunciados só por
     WhatsApp com pagamento antecipado;
   - bairros perto dos campi: Gambelas, Montenegro e Penha, com o tempo até ao campus.
3. **Chegar aos campi**:
   - tabela simples: Centro/Terminal → Gambelas (18, 19), Centro → Penha (3, 18), Penha ⇄ Gambelas
     (17, no verão);
   - **widget "próximo autocarro"** da lacuna 7.1 com atalhos "→ Gambelas" e "→ Penha";
   - bicicleta: ciclovias (ligar a `mobilidade.html`), tempo a pé ou de bicicleta Penha ⇄ centro.
4. **Passe e transportes**: passe gratuito até aos 23 anos (como pedir, o que cobre na Próximo, na VAMUS e na
   CP), "Passe Algarve" (40 €, VAMUS), cartão jovem/DiscoverEU (link). Tudo **só depois de F0**.
5. **Comer**:
   - cantinas SASUAlg (Gambelas, Penha), horários e preço da refeição social;
   - Restaurante Universitário (aberto ao público);
   - link para os restaurantes económicos de `oque-fazer-hoje.html`.
6. **Bolsas e apoios**:
   - bolsa DGES e o novo sistema 2026/27: o que mudou (complemento de 30% do IAS, regra dos 50 km,
     complemento para não bolseiros até 50% do valor dos bolseiros), quando se candidatar e link DGES;
   - SASUAlg: apoio de emergência, se existir.
7. **Estudar e viver**: bibliotecas (UAlg, Biblioteca Municipal), coworking e cafés (links), saúde (SNS,
   apoio psicológico da UAlg se existir, SNS 24), trabalhar enquanto estuda (NISS, estatuto de
   trabalhador-estudante; para quem é de fora da UE, o que o visto permite).
8. **Datas importantes** (do JSON, §4): candidaturas a residências, bolsas DGES e semana de acolhimento.
   As que já passaram desaparecem sozinhas.
9. Fontes e data de verificação.

**Regras:** valores anuais (preços das residências, refeição, complemento) com o ano letivo indicado; não
copiar o que já existe noutras páginas, ligar; sem `innerHTML`.

---

## 4. Dados: `assets/data/estudantes.json` (manual, pequeno)

```json
{
  "verified": "2026-12-01",
  "academic_year": "2026/2027",
  "values": {
    "ias": 537.13,
    "housing_supplement_pct_ias": 0.30,
    "room_avg_private": { "value": 339, "source": { "name": "…", "url": "https://…" } },
    "residence_price": { "grantee": null, "non_grantee": null },
    "social_meal": null
  },
  "dates": [
    { "id": "dges-bolsas-2027-28", "from": "2027-06-25", "until": "2027-09-30",
      "source": { "name": "DGES", "url": "https://www.dges.gov.pt/…" } }
  ]
}
```
- `null` = ainda não confirmado → a linha não aparece. Isto deixa publicar a página antes de ter todos os
  valores.
- O texto está no i18n com marcadores, como nos planos 7.3/7.4. O complemento em euros
  (`ias × pct`) é calculado no JS, não escrito à mão.
- `dates[].until` filtra a lista sozinho; sem datas futuras, aparece "Próximas datas: consulte a DGES e os
  SASUAlg".
- Funções puras em `src/data/estudantes.js`: `upcomingDates(dates, today)`,
  `housingSupplement(ias, pct)` e `isStale` (a mesma de `src/utils/`, partilhada com 7.3/7.4).
- `check-site`: aviso se `verified` tiver mais de 60 dias **ou** se `academic_year` já tiver acabado (a
  partir de 1 de agosto do segundo ano).

---

## 5. Integração no resto do site
- `oque-fazer-hoje.html`: no filtro "Estudantes", link para `estudantes.html`.
- `viver-em-faro.html`: na checklist e no bloco "zonas da cidade", link "É estudante? Veja Estudar em Faro".
- `transportes.html` e `autocarros.html` (7.1): atalho "Campus de Gambelas / Penha".
- `habitacao.html` (7.4): cartão "Estudantes: residências e complemento de alojamento".
- `index.html`: atalho em "Viver" se houver espaço; em setembro pode entrar como destaque sazonal via
  `alertas.json` (de 1 a 30/09, tipo `info`).
- `mapa.html` (opcional): marcadores dos campi de Gambelas e Penha e das residências.

---

## 6. Checklist de nova página
- [ ] `estudantes.html` em `htmlPages` (`scripts/pages.mjs`)
- [ ] Link em `src/partials/navigation.html` (grupo Viver)
- [ ] `sitemap.xml` PT + `/en/` com os 3 alternates
- [ ] `<head>`: `hreflang` + `meta.estudantes.*` com `data-i18n`/`data-i18n-attr="content"`; título EN
      pensado para pesquisa ("Studying in Faro: student guide to the University of the Algarve")
- [ ] Chaves `students.*` em `pt.json` **e** `en.json`. Aqui a qualidade do EN é crítica: rever com
      `npm run check -- --warnings` (valores PT = EN)
- [ ] `sw.js`: `./estudantes.html`, `./en/estudantes.html`, `./assets/data/estudantes.json`; **subir
      `CACHE_VERSION`**
- [ ] `fetch` através de `siteUrl()`; o widget de autocarros (7.1) é importado, não copiado
- [ ] `npm run check`, `npm test`, `npm run build`; `build-en.mjs --verbose` sem texto PT esquecido

---

## 7. Testes (`tests/`)
- `estudantes.test.js`:
  - JSON válido (`academic_year` no formato `AAAA/AAAA+1`, datas ISO, `from <= until`, URLs `https://`);
  - `upcomingDates`: o que acabou ontem sai, o que acaba hoje fica, ordenado por `from`;
  - `housingSupplement(537.13, 0.30)` → 161,14;
  - render: com `social_meal: null` não aparece a linha; nenhum `innerHTML`.
- Se a 7.1 já existir: teste de que as paragens "Universidade - Gambelas Norte/Sul" e "Universidade -
  Penha" existem no `autocarros.json` (para os atalhos não partirem quando o GTFS mudar).

---

## 8. Fases

| Fase | Entrega | Depende de |
|------|---------|-----------|
| **F0** | Confirmar nos SASUAlg: preços das residências 2026/27, como e quando se candidatar, preço da refeição social e horários das cantinas, apoio de emergência e psicológico. No Gabinete Internacional: contactos e semana de acolhimento. ESN Faro: canais oficiais. Passe gratuito até 23 anos: se vale na Próximo e como pedir (Próximo / AMAL / gov.pt). Residência da Santa Casa e Pousada da Juventude: se continuam. Registar em [VERIFICACAO_DADOS.md](VERIFICACAO_DADOS.md) | — |
| **F1** | `estudantes.html` estática (secções 1–7) + i18n PT/EN + checklist §6 | F0 |
| **F2** | `estudantes.json` + `estudantes.js` (valores e datas) + testes + aviso no `check-site` | F1 |
| **F3** | Ligações (§5) e destaque sazonal de setembro | F1 |
| **F4** | Widget "próximo autocarro → Gambelas/Penha" | 7.1 (F3 do plano de autocarros) |
| **F5** (opcional) | Campi e residências no mapa | F1 |

Esforço total: **Médio**. É sobretudo conteúdo e verificação, e o EN tem de ficar bem escrito. O código é
pequeno se as peças partilhadas (`isStale`, widget de autocarros) já existirem dos planos 7.1/7.3/7.4.

**Calendário sugerido:** ter a página publicada **antes de julho de 2027**, quando começam as candidaturas
ao ensino superior e as pesquisas de alojamento. Fora disso, a ordem entre 7.5 e as outras lacunas
interessa pouco.

---

## 9. Riscos

| Risco | Mitigação |
|-------|-----------|
| Regras de bolsas a mudar (sistema novo aplicado por fases em 2026/27 e 2027/28) | Valores no JSON por ano letivo; aviso quando o ano letivo acaba; link sempre para a DGES |
| Passe gratuito mal explicado (a regra nacional e a da AMAL/Próximo podem ser diferentes) | Não publicar a secção sem F0; dizer por operador o que cobre |
| Preços das residências desatualizados | `null` até confirmar; ano letivo visível |
| Duplicar conteúdo de outras páginas | Regra "ligar, não copiar"; só 3 dicas próprias de estudantes nas burlas |
| EN fraco numa página para internacionais | Revisão do EN como critério de conclusão de F1 |
