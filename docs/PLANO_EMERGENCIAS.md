# Plano: Preparação para Emergências (lacuna 7.2)

Plano de implementação da lacuna 7.2 de [LACUNAS_DEZEMBRO_2026.md](LACUNAS_DEZEMBRO_2026.md): uma página
que diz a quem vive em Faro ou a visita o que fazer antes, durante e depois de cheias, calor extremo,
incêndio rural, sismo e tsunami, com os avisos e riscos do dia e os contactos certos. Tudo estático e
disponível offline.

Estado: **F0 feita a 21/12/2026**, exceto a sinalética de tsunami, por confirmar com o SMPC. Resultados e fontes em
[VERIFICACAO_DADOS.md](VERIFICACAO_DADOS.md) (secção *Emergências e proteção civil*). Página por implementar.

---

## 1. Porquê, e o que já existe

**Porquê.** Faro é o concelho do Algarve com mais ocorrências quando chove muito. Em julho de 2026 a
depressão Cláudia voltou a alagar "ruas que costumam inundar sempre" na Baixa
([Postal](https://postal.pt/algarve/depressao-claudia-alaga-ruas-de-faro-e-provoca-quedas-de-arvores-no-algarve/)).
O presidente da Câmara identificou como pontos críticos o **Largo de São Francisco, a Av. da República e a
Rua de São Luís** ([Postal](https://postal.pt/algarve/pina-avalia-projeto-de-5-milhoes-para-resolver-inundacoes-na-baixa-de-faro/)).
A Praia de Faro já foi invadida pelo mar (tempestade de 1941, [Territorium](https://impactum-journals.uc.pt/territorium/article/download/9042/7884)).
O Algarve faz simulacros de sismo seguido de tsunami
([Postal](https://postal.pt/algarve/simulacro-de-sismo-seguido-de-tsunami-testa-prontidao-da-protecao-civil-do-algarve/)).
"Proteção civil" não aparece em nenhuma página do site.

**O que já existe e se reaproveita:**

| Peça | Onde | Uso aqui |
|---|---|---|
| Avisos IPMA amarelo+ em todas as páginas | `src/data/avisos-ipma.js` → `window.localAlerts` | Mostrar os avisos ativos no topo da página nova e ligar os avisos laranja/vermelho à página |
| Secção "Calor Extremo" | `idosos.html` (`seniors.heat_*`) | Base do bloco Calor; a página nova liga para lá e não duplica |
| Checklist com progresso local | `src/ui/checklist.js` | Kit de emergência (é preciso generalizar, ver §3.4) |
| Botões de chamada grandes | `saude-onde-ir-agora.html` (`btn-call-large`) | Contactos de emergência |
| Hora de Lisboa sem fuso do browser | `parseLisbonTime` em `avisos-ipma.js` | Datas do risco de incêndio |

---

## 2. Fontes de dados

### 2.1 Dinâmicas (APIs abertas do IPMA, verificadas a 1/12/2026, `Access-Control-Allow-Origin: *`)
| Dado | URL | Notas |
|---|---|---|
| Avisos meteorológicos | `api.ipma.pt/open-data/forecast/warnings/warnings_www.json` | Já integrado (área `FAR`) |
| **Risco de incêndio rural (RCM)** hoje / amanhã | `api.ipma.pt/open-data/forecast/meteorology/rcm/rcm-d0.json` e `rcm-d1.json` | **Faro = DICO `0805`** (lat 37.0146, lon −7.9331). Campo `local["0805"].data.rcm`, de 1 a 5 (Reduzido, Moderado, Elevado, Muito Elevado, Máximo; nomes confirmados. O IPMA diz "perigo", não "risco"). `dataPrev` é a data a que se refere |
| Sismos recentes (opcional) | `api.ipma.pt/open-data/observation/seismic/7.json` | Lista de sismos no continente. Útil para "último sismo sentido perto de Faro"; valor baixo, fica para a fase opcional |

### 2.2 Estáticas (texto, com fonte e data de verificação)
- ANEPC: [Sismos – Prepare-se e Proteja-se](https://prociv.gov.pt/media/ovjbpe1c/sismos-prepare-se-e-proteja-se.pdf)
  (7 passos, kit, plano familiar) e o
  [guia de evacuação em caso de tsunami](https://prociv.gov.pt/media/yq0nelnl/ct_28_guia-de-referência-para-planeamento-de-evacuação-em-caso-de-tsunami.pdf)
  (conceitos de zona de refúgio e de local de abrigo).
- Kit: usar a lista oficial da ANEPC (10 pontos, em VERIFICACAO_DADOS.md). Água: no mínimo 1,5 L por dia
  durante 3 dias, rever de 6 em 6 meses (Câmara de Faro). Os "3 L por dia" não têm fonte oficial.
- Calor: reutilizar o texto de `idosos.html`.
- Incêndio rural: período crítico (definido todos os anos por despacho), queimas e queimadas só com
  registo/autorização (ICNF), gestão de combustível à volta das casas e SOS Ambiente e Território / GNR.

### 2.3 Contactos (confirmados em F0)
| Contacto | Valor | Estado |
|---|---|---|
| Emergência | 112 | Certo |
| SNS 24 | 808 24 24 24 | Já usado no site |
| Central Municipal de Operações de Socorro e Sapadores Bombeiros | 289 888 000 | Confirmado (Câmara, 2026) |
| Serviço Municipal de Proteção Civil de Faro | 289 870 078 · smpc@cm-faro.pt · Rua Dr. João Lúcio 8/10 | Confirmado (Câmara); horário não publicado, não é uma linha de emergência |
| Queimas, queimadas e incêndio rural | 808 200 520 | Confirmado (IPMA e Câmara); não usar o nome "SOS Ambiente e Território" sem confirmar na GNR |
| FAGAR (esgotos/inundações na via pública) | 289 860 900 | Já usado em `ambiente.html` |

---

## 3. Arquitetura

### 3.1 Página nova `emergencias.html` ("Emergências e Proteção Civil")
**Ordem das secções** (a mais urgente primeiro, para quem chega em pânico):

1. **Barra de contactos**: 112 em destaque, a central de Proteção Civil/Bombeiros e o SNS 24, com botões
   `tel:` grandes (reutilizar `btn-call-large`).
2. **Hoje em Faro** (dinâmico):
   - avisos IPMA ativos para o distrito (os mesmos dados de `avisos-ipma.js`, mas em lista dentro da
     página, não só como alerta no topo);
   - risco de incêndio hoje e amanhã para o concelho, com uma escala de 5 cores e o texto do nível
     (nunca só a cor);
   - sem rede: "Sem ligação. Consulte ipma.pt quando puder", e a data dos últimos dados vistos, se
     estiverem em cache.
3. **O que fazer em caso de…**: um bloco por risco, cada um com *Antes / Durante / Depois*, em
   `<details>` para não ficar comprido (o primeiro aberto se houver aviso desse tipo):
   - **Cheias e chuva forte**: as ruas que costumam inundar (lista de texto com a fonte), não entrar
     em garagens ou caves, não atravessar água a correr a pé ou de carro, desligar a eletricidade se a
     água entrar em casa; depois, fotografar os estragos para o seguro e comunicar à FAGAR ou à Proteção
     Civil.
   - **Calor extremo**: resumo de 3 linhas com link para `idosos.html#heat-title`.
   - **Incêndio rural**: zonas de serra do concelho (Santa Bárbara de Nexe, Estoi), período crítico,
     queimadas, o que fazer se o fogo se aproximar de casa.
   - **Sismo**: "Baixar, Proteger, Aguardar"; depois, sair com cuidado, desligar o gás e não usar
     elevadores.
   - **Tsunami** (Praia de Faro, ilhas, Ria Formosa): sinais naturais (sismo forte ou longo, o mar a
     recuar), ir já para terreno alto ou para um andar alto de um edifício sólido, não esperar pelo
     alerta oficial, não voltar até ser seguro. Se houver sinalética ou rotas oficiais, indicá-las.
   - **Agitação marítima** (curto): ligado aos avisos IPMA do tipo `sea`, com link para `praias.html`.
4. **Alertas oficiais por SMS**: os da ANEPC chegam sozinhos (remetente `AvisoPROCIV`); os da Câmara pedem
   inscrição gratuita (remetente `ProCiv-Faro`). Explicar como reconhecer e como aderir.
5. **Kit de emergência e plano familiar**: checklist com progresso guardado só no dispositivo (§3.4),
   e um botão "Imprimir" com CSS de impressão (contactos + kit numa folha).
6. **Fontes e data da última verificação.**

**Regras de conteúdo:** só factos confirmados em fonte oficial, cada bloco com a sua fonte; não inventar
rotas nem pontos de encontro; datas variáveis (período crítico) com "em AAAA:" e data de verificação.

### 3.2 Lógica: `src/data/risco-incendio.js` (funções puras exportadas para testes)
- `RCM_URLS = { d0, d1 }`, `DICO_FARO = '0805'`.
- `parseRcm(json, dico)` → `{ level: 1..5, date: 'YYYY-MM-DD' } | null` (ignora níveis fora de 1–5 e
  JSON malformado).
- `isCurrent(result, todayLisbon)`: o `dataPrev` de d0 tem de ser hoje; se não for, mostra "sem dados
  atualizados" em vez do nível antigo.
- Render com `createElement`/`textContent`; textos `fire_risk.level_1..5` no i18n.
- Fase opcional: quando o RCM for ≥ 4 (muito elevado), mostrar um `localAlerts.show()` em todo o site,
  com o mesmo padrão de `avisos-ipma.js`.

### 3.3 Avisos IPMA: ligar à página
- `src/ui/alerts.js` aceita hoje só texto. Acrescentar uma opção **`link: { href, text }`** construída com
  `createElement('a')` (nada de HTML na mensagem; manter a regra anti-XSS).
- `avisos-ipma.js` → `toAlert()`: nos avisos laranja/vermelho de chuva, vento, mar, calor e trovoada,
  juntar `link` para `emergencias.html#<risco>` ("O que fazer"). O `href` fica relativo (funciona em `/en/`).
- Exportar a seleção de avisos (`selectFaroWarnings`) já existente para a lista da secção "Hoje em Faro";
  não duplicar o `fetch` (cache em memória por página ou um módulo partilhado).

### 3.4 Generalizar `src/ui/checklist.js`
Hoje a `STORAGE_KEY` e os perfis estão fixos para o "novo residente". Mudança mínima:
- a chave de storage passa a vir de `data-checklist` (`faroGuide_checklist_<nome>`), mantendo a chave
  antiga para `novo-residente` (não perder o progresso de quem já usa);
- os perfis passam a ser opcionais (sem `fieldset` de perfis, todos os passos aplicam-se).
- O kit tem cerca de 12 itens: água, comida não perecível, lanterna, rádio, pilhas, primeiros socorros,
  medicação, cópias de documentos, dinheiro, carregador/powerbank, apito, contactos em papel, mais
  "combinar ponto de encontro da família" e "saber desligar água, gás e luz".

### 3.5 Offline (é o ponto principal)
Numa emergência pode faltar a rede. A página tem de estar no **precache** do `sw.js` (PT e EN) e o texto
essencial não pode depender de JS. Os blocos dinâmicos são um extra que falha em silêncio.

### 3.6 Integração no resto do site
- `src/partials/navigation.html`: link no menu (perto de Saúde / Onde Ir Agora).
- `saude-onde-ir-agora.html`: link "Cheias, incêndio, sismo? → Emergências e Proteção Civil".
- `idosos.html` (Calor Extremo): link para a página.
- `praias.html`: bloco curto "Tsunami e mar agitado" com link.
- `problemas-frequentes.html`: "Rua inundada / esgoto a transbordar" → FAGAR / Proteção Civil, com link.
- `index.html`: atalho no grupo de acesso rápido, se houver espaço.

---

## 4. Checklist de nova página (convenções do projeto)
- [ ] `emergencias.html` em `htmlPages` (`scripts/pages.mjs`)
- [ ] Link em `src/partials/navigation.html`
- [ ] `sitemap.xml`: PT e `/en/`, com os 3 alternates
- [ ] `<head>`: `hreflang` pt/en/x-default e `meta.emergencias.*` com `data-i18n` + `data-i18n-attr="content"`
- [ ] Chaves `emergency.*`, `fire_risk.*` (e `alerts.link_*` se for preciso) em `pt.json` **e** `en.json`,
      com tradução real. Na versão EN, tudo dentro de `<main>` deve ter `data-i18n` (correr
      `build-en.mjs --verbose` e procurar texto PT que tenha ficado)
- [ ] `sw.js`: `./emergencias.html` e `./en/emergencias.html` no precache; **subir `CACHE_VERSION`**
      (se o plano dos autocarros já a tiver subido, subir outra vez)
- [ ] `<script type="module">` para `risco-incendio.js` e `checklist.js` na página (sem duplicar `scriptsCommon`)
- [ ] CSS de impressão (`@media print`) para contactos + kit, com os tokens de
      [ui-modernization.md](../.claude/skills/ui-modernization.md); escala de risco com contraste AA em
      claro e escuro e texto sempre ao lado da cor
- [ ] Atualizar a política de privacidade se o kit guardar progresso (localStorage, como o checklist atual)
- [ ] `npm run check`, `npm test`, `npm run build` e confirmar `dist/en/emergencias.html`

---

## 5. Testes (`tests/`)
- `risco-incendio.test.js`: `parseRcm` com um JSON de exemplo (fixture tirada da API real, só com 2–3
  concelhos) → nível de `0805`; JSON sem `0805` → `null`; nível fora de 1–5 → `null`; `isCurrent` com o
  `dataPrev` de ontem → `false`.
- `alerts.test.js` (já existe): nova opção `link` cria um `<a>` com `href` e `textContent`, sem
  `innerHTML`; `href` com `javascript:` é rejeitado.
- `avisos-ipma.test.js` (já existe): `toAlert` junta `link` só para laranja/vermelho e para os tipos
  com secção na página.
- `checklist.test.js` (já existe): a chave antiga do novo residente continua a funcionar; uma checklist
  sem perfis mostra todos os passos; checklists diferentes não partilham estado.

---

## 6. Fases

| Fase | Entrega | Depende de |
|------|---------|-----------|
| **F0** | Verificar contactos (§2.3), procurar o PMEPC de Faro e se há sinalética/rotas de tsunami na Praia de Faro, confirmar os nomes dos níveis RCM e o texto do kit da ANEPC. Registar em [VERIFICACAO_DADOS.md](VERIFICACAO_DADOS.md) | — |
| **F1** | Página `emergencias.html` com conteúdo estático (contactos, blocos por risco, SMS) + i18n PT/EN + checklist §4 + precache | F0 |
| **F2** | `risco-incendio.js` + secção "Hoje em Faro" (avisos IPMA em lista + RCM) + testes | F1 |
| **F3** | Kit de emergência: generalizar `checklist.js` + testes + CSS de impressão | F1 |
| **F4** | Opção `link` em `alerts.js`; avisos laranja/vermelho ligam à página; links a partir de `saude-onde-ir-agora`, `idosos`, `praias`, `problemas-frequentes` | F1 |
| **F5** (opcional) | Alerta em todo o site com RCM ≥ 4; sismos recentes do IPMA; pontos de cheia no mapa **só se** o SMPC publicar dados georreferenciados | F2 |

Esforço total: **Médio**. F1 é sobretudo redação e verificação; F2–F4 são pequenas porque reaproveitam
código que já existe.

---

## 7. Riscos

| Risco | Mitigação |
|-------|-----------|
| Dar uma instrução errada numa emergência | Só texto de fontes oficiais (ANEPC/IPMA/Câmara), com fonte por bloco; nada de rotas ou pontos de encontro inventados |
| Contactos desatualizados | F0 + data de verificação visível; revisão semestral junto com o kit |
| Página sem rede quando é mais precisa | Precache no SW; conteúdo essencial sem JS |
| Risco de incêndio antigo mostrado como atual | `isCurrent` esconde o nível se `dataPrev` não for hoje |
| A cor do risco ser a única informação (daltonismo) | Texto e número do nível sempre junto da cor |
| Alarmismo / alertas a mais | O alerta global do RCM só a partir do nível 4 e só na fase opcional; avisos IPMA mantêm a regra atual (amarelo+) |
| Confusão com urgência médica (`saude-onde-ir-agora`) | Ligação cruzada nas duas páginas; o título diz "Proteção Civil" |
