# Plano: Horários de Autocarros a partir do GTFS da Próximo (lacuna 7.1)

Plano de implementação da lacuna 7.1 de [LACUNAS_DEZEMBRO_2026.md](LACUNAS_DEZEMBRO_2026.md): mostrar
horários planeados dos autocarros urbanos de Faro (Próximo) no site, com "próximo autocarro" e "último
autocarro de hoje", offline e sem backend.

Estado: **proposta** (1 dezembro 2026). Nada implementado.

---

## 1. O que se sabe do feed (verificado a 1/12/2026)

| | |
|---|---|
| Entrada no catálogo | [MobilityData `tld-4321`](https://mobilitydatabase.org/feeds/gtfs/tld-4321): "Active", "Official Feed" |
| Download (cópia MobilityData) | `https://files.mobilitydatabase.org/tld-4321/tld-4321-202609150040/tld-4321-202609150040.zip` |
| URL do produtor | Google Drive: `https://drive.google.com/uc?export=download&id=1xNHjM7yl-SS1jCkGrvIBBlOhUkFfNBjY` |
| Publicador | TRENMO Engenharia (`feed_publisher_name`), contacto `info.gtfs@trenmo.com` |
| Versão | `feed_version` 20260914; válido de **15/09/2026 a 31/12/2027** |
| Validação | Validador MobilityData 8.0.1: sem erros. O "Seal of Reliability" foi ganho a 27/08/2026 e perdido a 9/09/2026 |
| Tamanho | 0,22 MB zip / 1,8 MB descomprimido |
| **Licença** | **Não publicada** (nem no MobilityData, nem em gtfs.trenmo.com, nem visível em proximo.pt). Ver §2 |

**Conteúdo:**
- **14 linhas**: 1, 1A, 2, 3, 4N, 4P, 5, 5A, 14, 15, 16, 17, 18, 19, cada uma com nome longo e cor.
  As mais úteis para o site são a **16** (Terminal ⇄ Aeroporto ⇄ Praia de Faro), a **14** (Atalaia ⇄
  Aeroporto ⇄ Praia de Faro), a **17** (Praia de Faro ⇄ Penha, só no verão) e a **18/19** (Terminal ⇄
  Gambelas/UAlg).
- **189 paragens**. 61 nomes repetem-se (uma paragem de cada lado da estrada, p. ex. "Rotunda Aeroporto -
  Norte" aparece duas vezes). `wheelchair_boarding` está vazio em todas.
- **746 viagens** e 18 846 `stop_times`, mas só **36 padrões únicos** (sequência de paragens + desfasamentos).
- **Calendários**: prefixo A = todo o ano, E = período escolar, V8 = verão (jul–set), SE-1NOV = serviço
  especial a 1 de novembro. Sufixo U = dias úteis, S = sábados, DF = domingos e feriados. **Os feriados já
  vêm codificados** no `calendar_dates.txt` (p. ex. 1/12/2026 → `A-DF` + `E-DF`; 15/07/2027 → `A-U` +
  `V8-U`), por isso não é preciso usar `src/utils/feriados.js`.
- **Horas depois da meia-noite**: o máximo é `24:26:00`. A última partida da 16 do Aeroporto é às
  **24:10**, que é exatamente o caso de quem aterra à noite (ver `chegar-a-faro.html`).
- `timepoint`: só 4 027 dos 18 846 horários são pontos de controlo. Os restantes são interpolados.
- `trip_headsign` está **vazio** e o destino tem de ser derivado da última paragem.
- **Tarifas** (`fare_attributes`): C1 1,35 € (zona 1, linhas 1–5A), C2 2,00 €, L 2,85 € (linhas 14–19).
  São preços de bilhete a bordo e devem ser confirmados.
- Os CSV não usam aspas (verificado), mas o parser deve suportá-las.

---

## 2. Decisões e bloqueadores antes de começar

### 2.1 Licença (bloqueador para publicar, não para desenvolver)
O feed é público e está marcado como oficial, mas não tem licença explícita. **Recomendação:** pedir
autorização por escrito à Próximo (`proximo@proximo.pt`, 289 899 760) com cópia para a TRENMO
(`info.gtfs@trenmo.com`). O desenvolvimento pode avançar em paralelo, mas não se publica até haver
resposta ou uma decisão consciente de avançar com atribuição.

Rascunho do pedido (curto):
> Olá. Mantenho o Faro Formoso (faroformoso.pt), um guia gratuito e sem fins lucrativos sobre Faro.
> Gostaria de usar o GTFS da Próximo publicado no Mobility Database para mostrar os horários planeados
> (offline, com indicação da fonte e ligação para a vossa app em tempo real). Podem confirmar se o
> podemos fazer, e com que atribuição? Existe um URL estável para o feed?

### 2.2 Página nova ou secção?
**Recomendação: página nova `autocarros.html`** ("Horários de Autocarros em Faro"). Tem SEO próprio, pode
ser ligada a partir de várias páginas e dá espaço para a tabela completa. A `transportes.html` fica com um
resumo e um link.

### 2.3 Atualização dos dados
**Recomendação: script manual que gera um JSON que fica no repositório**, e não descarregar o feed no
build. Assim o build e o CI não dependem do Google Drive nem do MobilityData, e cada atualização é um
diff que se pode rever. Um alarme no `npm run check` avisa quando o feed estiver perto de expirar (§3.6).

---

## 3. Arquitetura

### 3.1 Conversor: `scripts/gtfs-proximo.mjs`
- Uso: `node scripts/gtfs-proximo.mjs <pasta-gtfs-descomprimida>`. Escreve
  `assets/data/autocarros.json`.
- Script npm `gtfs:update`: descarrega o zip para uma pasta temporária, faz `unzip` (existe no container)
  e corre o conversor. **Sem dependências novas** (evita mexer no `package-lock.json`). Correr com
  `docker exec cidadedefaro-dev sh -c "cd /app && npm run gtfs:update"`.
- Leitura de CSV mínima com suporte a aspas, remoção de BOM e normalização de `\r\n`.
- Validações que fazem falhar o script: `feed_end_date` no passado, viagens sem `stop_times`, horários que
  andam para trás, `route_id`/`service_id`/`stop_id` desconhecidos.
- Corta exceções de calendário anteriores à data de geração (o feed traz 2025).

### 3.2 Formato de `assets/data/autocarros.json` (compacto, ~40 KB estimado)
```jsonc
{
  "feed": { "version": "20260914", "start": "20260915", "end": "20271231",
            "generated": "2026-12-01", "source": "Próximo / MobilityData tld-4321" },
  "fares": { "C1": 1.35, "C2": 2.00, "L": 2.85 },
  "routes": [ { "id": "16", "name": "T. Rodoviário - Praia de Faro (via Montenegro e Aeroporto)",
                "color": "#e21776", "text": "#ffffff", "fare": "L" } ],
  "stops": [ ["far_200", "Terminal Rodoviário", 37.0171, -7.9364] ],          // índice = posição
  "services": { "A-U": { "days": "1111100", "start": "20250101", "end": "20271231",
                         "add": [], "remove": ["20261208", "..."] } },
  "patterns": [ { "route": "16", "dir": 0, "stops": [0, 12, 40],              // índices em "stops"
                  "offsets": [0, 3, 9], "timed": [1, 0, 1], "to": 40 } ],       // "to" = destino derivado
  "trips": [ [0, "A-U", 465] ]                                                  // [padrão, serviço, início em minutos]
}
```
O contraste de `text` sobre `color` é recalculado pelo conversor (WCAG AA). A cor `#eaab00` (linha 15) com
texto branco não passa e fica com texto escuro.

### 3.3 Lógica: `src/data/autocarros.js` (funções puras exportadas para testes, como `barcos.js`)
- `servicesOn(data, 'YYYYMMDD')`: resolve `calendar` + exceções.
- `departures(data, stopIdxs, now, { limit })`: próximas partidas de um conjunto de paragens (todas as que
  têm o mesmo nome), agrupadas por linha e destino. Considera as **viagens do dia anterior com horas ≥ 24:00**
  (à 00:05 ainda aparece a 16 das 24:10).
- `lastDeparture(...)` e `firstDepartureTomorrow(...)` para a mensagem "já não há autocarros hoje, o
  primeiro amanhã é às…".
- `timetable(data, routeId, dir, 'YYYYMMDD')`: tabela do dia para uma linha.
- `feedStatus(data, today)`: `ok` / `expiring` (< 30 dias) / `expired`. Com `expired` a UI **não mostra
  horários**, só o link para a Próximo.
- Hora de Lisboa: generalizar `lisbonNow` de `barcos.js` para `src/utils/lisbon-time.js` (devolve também
  `YYYYMMDD`) e reutilizar nos dois módulos.
- Os horários não pontos de controlo (`timed: 0`) aparecem como "≈ 14:32".

### 3.4 Página `autocarros.html`
1. **Atalhos** no topo, cada um com "próximo autocarro" ao vivo:
   - Aeroporto → Centro (16 desde "Aeroporto Faro")
   - Centro → Praia de Faro (14/16 desde "Terminal Rodoviário")
   - Centro → Universidade Gambelas (18/19)
2. **Procurar paragem**: combobox acessível com os nomes únicos (sem acentos na pesquisa; reutilizar a
   normalização de `src/utils/search`). O resultado mostra as próximas 3 partidas por linha/destino e o
   **último autocarro de hoje** em destaque.
3. **"Paragens perto de mim"** (opcional, só a pedido): geolocalização no browser e as 3 paragens mais
   próximas. A localização não sai do dispositivo, o que deve ficar dito na página e na política de privacidade.
4. **Linhas**: chips com cor e número. Ao escolher uma linha aparecem o percurso e a tabela do dia (dentro
   de `<details>`), com seletor Hoje / Amanhã / Sábado / Domingo e feriados.
5. **Aviso fixo**: "Horários planeados pela Próximo (versão de dd/mm/aaaa). Podem não refletir atrasos.
   Tempo real: app Próximo." O preço vem de `fares` com a ressalva de confirmar.
- Tudo é construído com `createElement`/`textContent`, nunca com `innerHTML`. Os nomes das paragens ficam
  com `translate="no"` e não se traduzem.
- `aria-live="polite"` na zona de resultados; atualização por minuto só com o separador visível
  (`visibilitychange`).
- Design: tokens de [.claude/skills/ui-modernization.md](../.claude/skills/ui-modernization.md), modo
  escuro e alvos de toque ≥ 44px.

### 3.5 Integração no resto do site
- `chegar-a-faro.html`: bloco "Próximo autocarro 16 do Aeroporto" com a última partida (24:10).
  **Fecha a nota da lacuna 6.4** ("sem horário oficial estável").
- `praias.html`: próximo 14/16 para a Praia de Faro, e a 17 no verão.
- `transportes.html`: trocar o texto genérico `transport.last_buses_info` por "último autocarro hoje" por
  linha, com link para `autocarros.html`.
- Um widget reutilizável `renderNextBus(container, { stopName, routes })` em `autocarros.js` serve as três
  páginas.

### 3.6 Manutenção e alarme de expiração
- `scripts/check-site.mjs`: lê `assets/data/autocarros.json` e dá **erro** se `feed.end` já passou (o CI
  falha e obriga a atualizar), e **aviso** se faltarem menos de 60 dias.
- Registar cada atualização em [VERIFICACAO_DADOS.md](VERIFICACAO_DADOS.md) (data, versão do feed,
  amostra comparada).
- Fase 3 (opcional): GitHub Action mensal que corre `gtfs:update` e abre um PR se o JSON mudar.

---

## 4. Checklist de nova página (convenções do projeto)
- [ ] `autocarros.html` em `htmlPages` em `scripts/pages.mjs`
- [ ] Link em `src/partials/navigation.html` (perto de Transportes / Chegar a Faro)
- [ ] `sitemap.xml`: entradas PT e `/en/`, cada uma com os 3 alternates
- [ ] `<head>`: `hreflang` pt/en/x-default; `meta.autocarros.*` (description, og_*, twitter_*) com
      `data-i18n` + `data-i18n-attr="content"`
- [ ] Chaves `buses.*` em `assets/lang/pt.json` **e** `en.json`, com traduções reais
- [ ] `sw.js`: `./autocarros.html`, `./en/autocarros.html` e `./assets/data/autocarros.json` no
      precache; **subir `CACHE_VERSION`** (v16 → v17)
- [ ] `fetch` do JSON através de `siteUrl()` (`src/utils/site-root.js`)
- [ ] `<script type="module" src="src/data/autocarros.js">` na página (sem duplicar `scriptsCommon`)
- [ ] Atualizar o texto da política de privacidade se houver geolocalização
- [ ] `npm run check`, `npm test`, `npm run build` e confirmar `dist/en/autocarros.html`

## 5. Testes (`tests/`)
- `gtfs-proximo.test.js`: fixture GTFS mínima em `tests/fixtures/gtfs-mini/` (2 linhas, 4 paragens, 1
  feriado, 1 viagem com 24:10). Testa o conversor: padrões deduplicados, destino derivado, contraste e
  falha com feed expirado.
- `autocarros.test.js` (sobre o JSON real, como `barcos.test.js`):
  - integridade: índices válidos e `offsets` não decrescentes
  - `servicesOn('20261201')` → `A-DF`, `E-DF` (feriado à terça)
  - `servicesOn('20270715')` → `A-U`, `V8-U`
  - à 00:05 de um dia útil, a paragem "Aeroporto Faro" ainda mostra a 16 das 24:10 do dia anterior
  - depois da última partida, `firstDepartureTomorrow` dá a primeira do dia seguinte
  - `feedStatus` com datas simuladas: ok / expiring / expired
- `autocarros-render.test.js` (jsdom): sem `innerHTML`, aviso de expirado esconde horários, `aria-live`
  presente.

---

## 6. Fases

| Fase | Entrega | Depende de |
|------|---------|-----------|
| **F0** | Enviar o pedido de licença (§2.1). Comparar uma amostra de 3 linhas (16, 18, 2) com os horários afixados ou a app da Próximo | — |
| **F1** | `scripts/gtfs-proximo.mjs` + `npm run gtfs:update` + `assets/data/autocarros.json` + testes do conversor + alarme no `check-site` | — |
| **F2** | `src/utils/lisbon-time.js` (refactor de `barcos.js`) + lógica `autocarros.js` + testes | F1 |
| **F3** | Página `autocarros.html` completa + i18n + checklist §4 | F2 |
| **F4** | Widgets em `chegar-a-faro`, `praias` e `transportes`; atualizar a nota 6.4 em `FEATURES_RECOMENDADAS.md` | F3 |
| **Publicar** | Merge para `main` | F0 (licença) + F4 |
| **F5** (opcional) | Paragens como camada em `mapa.html` (a partir do JSON, sem Overpass), paragem favorita via `favorites`, GitHub Action mensal | F3 |

Esforço total estimado: **Alto**. F1–F2 é cerca de metade (o conversor e a lógica de calendário/meia-noite),
F3 é a outra metade, e F4 é pequena.

---

## 7. Riscos

| Risco | Mitigação |
|-------|-----------|
| Sem autorização de uso | F0 primeiro. Se a resposta for negativa, publicar só os links (o estado atual) |
| Feed desatualizado face à operação (selo de fiabilidade perdido a 9/09/2026; queixas no Portal da Queixa) | Aviso "horários planeados", data da versão visível, comparação em F0 e link para o tempo real |
| URL do produtor muda (Google Drive) | O script usa por defeito a cópia do MobilityData, com o URL do produtor como alternativa |
| Feed expira sem ninguém reparar | Erro no `npm run check` (o CI falha) e `feedStatus` esconde horários expirados |
| Paragens com o mesmo nome confundem | Agrupar por nome e mostrar o destino ("→ Praia de Faro") em vez do sentido |
| Cores das linhas sem contraste | Cor do texto calculada no conversor |
| Tamanho/performance | Padrões deduplicados (~40 KB); só se carrega nas páginas que usam o widget |
