# Plano: Água e Seca (lacuna 7.3)

Plano de implementação da lacuna 7.3 de [LACUNAS_DEZEMBRO_2026.md](LACUNAS_DEZEMBRO_2026.md): reunir num
só sítio o que residentes e visitantes precisam de saber sobre a água em Faro. Isto inclui o estado da
seca e das restrições, o que fazer numa rotura ou falta de água, a tarifa social, se a água da torneira é
potável e como poupar.

Estado: **F1 feita, F0 quase** (21 dezembro 2026). Falta a FAGAR confirmar os piquetes e a tarifa social
(ver [VERIFICACAO_DADOS.md](VERIFICACAO_DADOS.md)). O 808 289 808 é linha de informações, não de avarias.
F2 e F3 (FF-18) por fazer.

---

## 1. Porquê, e o que já existe

**Porquê.**
- O Algarve teve 12 anos seguidos de seca hidrológica até 2024 e restrições ao consumo em 2024–2025
  ([gov.pt](https://portugal.gov.pt/gc24/comunicacao/comunicados/governo-alivia-restricoes-ao-consumo-de-agua-no-algarve-em-todos-os-setores)).
  Em setembro de 2026 as seis albufeiras principais estavam a **74%**
  ([Público](https://www.publico.pt/2026/09/29/azul/noticia/algarve-entra-novo-ano-hidrologico-74-agua-principais-albufeiras-2189754)).
  Em maio de 2026 a APA levantou a restrição a novos furos em todo o Algarve **exceto na Campina de Faro
  (subsistema de Vale de Lobo)**, o que afeta quem tem ou quer fazer um furo no concelho
  ([edital APA](https://cm-castromarim.pt/site/sites/cm-castromarim.pt/files/avisos/edital_n-000069-arhalg_drhi.pdf)).
- A água ficou mais cara em Faro em janeiro de 2026, com um aumento contestado pela oposição
  ([Barlavento](https://www.barlavento.pt/ps-faro-tudo-fara-para-reverter-subida-de-25-por-cento-na-conta-da-agua/),
  [Postal](https://postal.pt/algarve/aumento-da-agua-em-faro-contestado-pelo-psd-algarve/)). Isto torna a
  tarifa social e o tarifário de famílias numerosas mais relevantes.
- Os visitantes perguntam sempre se a água da torneira é potável. A ERSAR indica água segura perto dos 100%
  no continente, pelo 11.º ano seguido
  ([RTP](https://www.rtp.pt/noticias/pais/qualidade-da-agua-da-torneira-quase-a-100-relatorio_n1768378)).
  A FAGAR já teve o selo de qualidade exemplar
  ([Postal](https://postal.pt/nacional/fagar-distinguida-pela-qualidade-exemplar-da-agua-de-faro/)).

**O que já existe (e não se deve duplicar):**

| Onde | O quê |
|---|---|
| `ambiente.html` › Dicas Ambientais | Dica "Poupe Água" (`environment.tip_save_water*`) |
| `ambiente.html` › Informações e Contactos | FAGAR 289 860 900 e linha 24h 808 289 808 (`environment.fagar_24h`) |
| `problemas-frequentes.html` | "FAGAR 289 860 900 · avarias de água 962 800 111" (`faq.contact_water`) |
| `viver-em-faro.html` › checklist | Passo `water`: contrato da água com a FAGAR |
| `praias.html` | Qualidade da água **balnear** (InfoÁgua). É outro assunto e fica onde está |

Os contactos já estão no site mas espalhados. O que falta é o estado da seca, a tarifa social, o que
fazer quando falha a água, a potabilidade e os furos.

---

## 2. Decisão: secção, não página nova

**Recomendação: nova secção "Água" em `ambiente.html` (âncora `#agua`)**, a seguir à reciclagem. O tema
cabe na página e assim não é preciso tratar de sitemap, navegação ou hreflang. Se crescer muito, pode
passar a página própria mais tarde.

---

## 3. Conteúdo da secção

1. **Estado da água no Algarve** (cartão de estado, a partir de um JSON atualizado à mão, ver §4):
   - armazenamento das albufeiras (%) com a data e a fonte;
   - restrições em vigor para o consumo doméstico: "sem restrições" / "alerta" / "contingência", com uma
     frase explicativa;
   - nota sobre os furos na Campina de Faro;
   - "verificado em dd/mm/aaaa". Se os dados tiverem mais de 90 dias, aparece um aviso de que podem
     estar desatualizados.
2. **Pode beber a água da torneira?** Sim, com a fonte (ERSAR) e uma nota de que o sabor a cloro é normal.
   Liga à futura camada de bebedouros do mapa (lacuna 7.10). Esta parte também interessa aos visitantes.
3. **Sem água, rotura na rua ou esgoto a transbordar**: lista "o que fazer", com botões `tel:`:
   - verificar primeiro se o problema é só em sua casa (torneira de segurança, contador);
   - rotura ou falta de água: 289 860 900 em horário de expediente, linha 24h 808 289 808, piquete de
     água 962 800 111;
   - saneamento/esgoto: piquete 965 584 223;
   - inundação na via pública: ligação para `emergencias.html` (lacuna 7.2).
4. **Tarifa social e famílias numerosas**: quem tem direito, se a atribuição é automática (cruzamento com a
   Segurança Social) ou é preciso pedir, onde pedir (balcão FAGAR na sede ou na Loja de Cidadão do Mercado,
   balcão digital) e que documentos levar.
5. **Ler o contador e a fatura**: comunicar a leitura na data indicada na fatura para evitar estimativas;
   onde ver o tarifário; como reclamar (livro de reclamações, ERSAR).
6. **Poupar água**: passar a dica atual de "Dicas Ambientais" para aqui e alargá-la (rega ao fim do dia,
   plantas mediterrânicas, autoclismo de dupla descarga, detetar fugas com o contador parado). Em "Dicas"
   fica um link para `#agua`.
7. **Furos e poços** (curto): na Campina de Faro novos furos continuam condicionados; licenciamento na
   APA.
8. Fontes e data de verificação.

**Regras:** só factos confirmados; os números de telefone num só sítio do i18n e reutilizados (não ter
três versões diferentes do contacto da FAGAR); sem `innerHTML`.

---

## 4. Dados: `assets/data/agua.json` (manual, como `barcos.json`)

Não há uma API aberta e estável com CORS para o armazenamento das albufeiras ou para o estado das
restrições (verificar SNIRH em F0). Um JSON pequeno, atualizado à mão, mantém o site estático e torna cada
atualização um diff que se pode rever:

```json
{
  "verified": "2026-12-01",
  "reservoirs": {
    "percent": 74, "date": "2026-09-29",
    "source": { "name": "APA (via Público)", "url": "https://www.publico.pt/2026/09/29/azul/noticia/..." }
  },
  "restrictions": {
    "urban": "none",
    "source": { "name": "…", "url": "…" }
  },
  "wells": { "campina_faro_restricted": true, "since": "2026-05-06", "source": { "name": "APA", "url": "…" } }
}
```
- `restrictions.urban` ∈ `none | alert | contingency`. O texto de cada valor está em i18n
  (`water.restrictions_<valor>`), em PT e EN, para não pôr texto traduzível no JSON.
- Só se mostra o que tiver fonte. Se `reservoirs` for `null`, o cartão esconde essa linha.

**Código:** `src/data/agua.js`, com funções puras exportadas para testes (padrão de `barcos.js`):
- `isStale(verified, today, days = 90)`;
- `formatPercent`, e a escolha da classe visual (verde / âmbar / vermelho) **com texto sempre ao lado**;
- render do cartão com `createElement`/`textContent`; `fetch` através de `siteUrl()`; falha em silêncio
  (sem JS ou offline fica só a parte estática da secção).

**Alarme de manutenção:** em `scripts/check-site.mjs`, **aviso** (não erro) se `agua.json.verified` tiver
mais de 60 dias. É o mesmo mecanismo previsto para o `autocarros.json`, e convém partilhar a função.

---

## 5. Integração no resto do site
- `problemas-frequentes.html`: entrada "Sem água / rotura / esgoto" que resume e liga a
  `ambiente.html#agua`. A chave `faq.contact_water` passa a incluir a linha 24h.
- `viver-em-faro.html` (passo `water` da checklist): acrescentar "veja a tarifa social e famílias numerosas"
  com link para `ambiente.html#agua`.
- `emergencias.html` (lacuna 7.2): no bloco de cheias, link para os contactos de saneamento.
- `frases-uteis.html` (opcional): "A água da torneira é potável?" / "Is tap water drinkable?".
- `sw.js`: juntar `./assets/data/agua.json` ao `PRECACHE_URLS` e **subir `CACHE_VERSION`**.
- Atualizar o `meta.ambiente.description` (PT/EN) para mencionar a água.

---

## 6. i18n
- Chaves novas em `water.*`: `title`, `status_*`, `restrictions_none|alert|contingency`, `tap_*`,
  `outage_*`, `social_tariff_*`, `meter_*`, `save_*`, `wells_*`, `stale`, `verified`.
- Em **pt.json e en.json**, com tradução real. Mover `environment.tip_save_water*` sem deixar chaves
  órfãs (o `npm run check` apanha as que faltam; as que sobram verificam-se à mão).
- Correr `node scripts/build-en.mjs --verbose` e confirmar que `en/ambiente.html` não deixa texto em PT na
  secção nova.

---

## 7. Testes (`tests/`)
- `agua.test.js`:
  - `agua.json` válido: `verified` em formato ISO, `restrictions.urban` num dos valores permitidos,
    `percent` entre 0 e 100, `url`s que começam por `https://`;
  - `isStale` em 89, 90 e 91 dias;
  - render (jsdom): sem `reservoirs` não aparece a linha; com dados antigos aparece o aviso; nenhum
    `innerHTML`.
- `check-site`: teste do aviso de dados com mais de 60 dias, com a data simulada.

---

## 8. Fases

| Fase | Entrega | Depende de |
|------|---------|-----------|
| **F0** | Verificar na FAGAR (site ou telefone): os quatro números (289 860 900, 808 289 808, 962 800 111, 965 584 223, que hoje vêm de agregadores), as condições e documentos da tarifa social, se Faro aplica a atribuição automática, e o tarifário de famílias numerosas. Confirmar se há restrições urbanas em vigor (APA / CCDR Algarve) e o último valor das albufeiras (SNIRH/APA), e se o SNIRH tem um ficheiro utilizável. Registar em [VERIFICACAO_DADOS.md](VERIFICACAO_DADOS.md) | — |
| **F1** | Secção estática `#agua` em `ambiente.html` (pontos 2–8 de §3) + i18n PT/EN + mover a dica de poupança | F0 |
| **F2** | `agua.json` + `src/data/agua.js` (cartão de estado) + precache + testes + aviso no `check-site` | F1 |
| **F3** | Ligações a partir de `problemas-frequentes`, da checklist, de `emergencias` e de `frases-uteis` | F1 (e 7.2 para `emergencias`) |

Esforço total: **Baixo**. É quase tudo conteúdo; o único código novo é um cartão pequeno que segue o padrão
de `barcos.js`.

---

## 9. Riscos

| Risco | Mitigação |
|-------|-----------|
| Telefones errados numa avaria | F0 contra fonte oficial; um só sítio no i18n; data de verificação |
| Estado da seca desatualizado e dado como atual | `verified` visível, aviso a partir de 90 dias, alerta no `check-site` aos 60 |
| Tom alarmista ou político (aumentos de preço) | Só factos com fonte (valores, quem tem direito a quê); sem opinião sobre o aumento |
| Confusão entre água da torneira e água balnear | Títulos claros; a qualidade balnear fica em `praias.html` com link cruzado |
