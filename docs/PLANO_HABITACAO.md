# Plano: Habitação, Apoios e Direitos do Inquilino (lacuna 7.4)

Plano de implementação da lacuna 7.4 de [LACUNAS_DEZEMBRO_2026.md](LACUNAS_DEZEMBRO_2026.md): completar a
informação sobre arrendamento com os apoios que existem, os direitos de quem arrenda, a habitação municipal
de Faro e onde pedir ajuda. Inclui uma calculadora do aumento de renda.

Estado: **proposta** (1 dezembro 2026). Nada implementado.

---

## 1. Porquê, e o que já existe

**Porquê.** A habitação é o tema mais noticiado de Faro em 2026, com manifestações em novembro
([Postal](https://postal.pt/algarve/faro-e-portimao-juntam-se-a-luta-nacional-pela-crise-da-habitacao/))
e a revisão da Estratégia Local de Habitação em discussão
([Postal](https://postal.pt/politica/a-proposito-da-discussao-da-proposta-de-revisao-a-estrategia-local-de-habitacao-de-faro/)).
Um quarto para estudantes custa em média ~339 € (lacuna 7.5).

**O que já existe:** a secção "Arrendar Casa sem Burlas" em `viver-em-faro.html` (chaves `rental.*`). Tem
os sinais de burla, como se proteger (registo predial, contrato, Finanças/recibos, certificado energético,
pagamento por transferência), o que fazer se for vítima, Porta 65 Jovem/65+ e a Ação Social da Câmara
(289 870 870), com a indicação "verificado em novembro de 2026". **Mantém-se tal como está.** Este plano
acrescenta o resto.

---

## 2. ⚠️ A lei está a mudar agora, e isto define o plano

| O quê | Estado a 1/12/2026 | Fonte |
|---|---|---|
| Revisão do regime do arrendamento urbano (Proposta de Lei n.º 104/XVII) | Aprovada em Conselho de Ministros a 9/07/2026 e votada no Parlamento, mas **não se sabe se foi aprovada só na generalidade ou em votação final**. Há um acordo PSD/Chega para alterar cauções e rendas antecipadas na especialidade. Se for uma autorização legislativa, falta ainda o decreto-lei do Governo | [RTP](https://www.rtp.pt/noticias/politica/parlamento-aprova-nova-lei-do-arrendamento-com-abstencao-do-chega_n1768738), [RTP acordo](https://www.rtp.pt/noticias/pais/psd-e-chega-chegam-a-acordo-para-alterar-na-especialidade-proposta-do-governo-sobre-arrendamento_n1768795), [Doutor Finanças](https://www.doutorfinancas.pt/?p=212777) |
| Caução | **Em vigor:** máximo de 2 rendas (art. 1076.º do Código Civil). **Proposta:** acabar com o limite e permitir até 3 rendas antecipadas | [Idealista](https://www.idealista.pt/news/imobiliario/habitacao/2026/07/23/76718-nova-lei-das-rendas-caucoes-sem-limite-preocupam-inquilinos) |
| Limite de 2% nos novos contratos | **Proposta:** acabar com ele | [Idealista](https://www.idealista.pt/news/imobiliario/habitacao/2026/07/10/76503-fim-do-limite-as-rendas-para-novos-contratos-a-vista) |
| Apoio Extraordinário à Renda (PAER) | Em fevereiro de 2026 o Governo anunciou que o ia revogar e substituir por um novo programa; ainda não se sabe a data | [Montepio](https://www.montepio.org/ei/pessoal/apoio-extraordinario-renda-onde-aceder-verificar/) |
| Coeficiente de atualização 2027 | **1,0256** (até +2,56%), Aviso n.º 24199/2026/2, DR de 1/10/2026 | [Cuatrecasas](https://www.cuatrecasas.com/pt/spain/imobiliario/art/coeficiente-atualizacao-anual-rendas-2027), [DECO](https://www.deco.proteste.pt/dinheiro/arrendamento/noticias/rendas-aumentam-2-56-por-cento-2027) |
| Dedução de rendas no IRS | 900 € (rendas de 2026) e 1 000 € (rendas de 2027) | [Idealista](https://www.idealista.pt/news/node/73394) |

**Consequências para o desenho:**
1. **Separar o que é estável do que muda.** Os direitos de base (contrato escrito, recibos, obras, a quem
   recorrer) vão em texto normal. Os valores e limites que dependem da lei (caução, limite de 2%, prazos
   de denúncia, valores do PAER) vão num JSON com data e fonte (§4), para serem atualizados num só sítio.
2. Um bloco **"O que está a mudar"**, datado, com o estado da revisão, sem opinião, e retirado ou reescrito
   quando a lei for publicada.
3. **F0 não é opcional:** antes de publicar, confirmar no Diário da República e no Parlamento o que está
   em vigor.
4. Usar sempre a fórmula "segundo a lei em vigor a dd/mm/aaaa" e repetir que não substitui aconselhamento
   jurídico (como já faz `rental.disclaimer`).

---

## 3. Decisão: página própria

**Recomendação: página nova `habitacao.html` ("Arrendar e Habitação em Faro")** e **mudar para lá** a
secção "Arrendar Casa sem Burlas", com as mesmas chaves `rental.*` para não refazer traduções. Em
`viver-em-faro.html` fica um cartão-resumo com link.

Razões: a `viver-em-faro.html` já é longa (checklist, arrendamento, animais, trabalho remoto); a pesquisa
"arrendar casa em Faro" merece uma página com meta próprio; e as lacunas 7.5 (estudantes) e 7.7 (apoio
social) vão querer ligar para aqui.

*Alternativa mais barata:* alargar a secção atual em `viver-em-faro.html` sem página nova, o que evita
sitemap, navegação, hreflang e sw. Fica a decisão.

---

## 4. Conteúdo da página

1. **Arrendar sem burlas**: a secção atual, movida sem alterações.
2. **Os seus direitos como inquilino** (o que é estável):
   - contrato escrito e registado nas Finanças pelo senhorio; recibos de renda eletrónicos; deduzir no
     IRS (valor do JSON);
   - caução: limite em vigor (do JSON) e como pedir a devolução no fim;
   - aumentos: só uma vez por ano, com aviso escrito com 30 dias de antecedência e até ao coeficiente do
     ano (do JSON). O senhorio pode não aumentar. Há a exceção dos coeficientes acumulados (anos sem
     atualizar);
   - obras e reparações: o que cabe ao senhorio e o que cabe ao inquilino; como pedir por escrito;
   - fim do contrato: prazos de aviso de cada parte (do JSON); o senhorio não pode mudar fechaduras nem
     cortar água ou luz. Isso é crime; chamar a PSP;
   - assédio no arrendamento: o que é e onde denunciar.
3. **Calculadora do aumento de renda** (§5).
4. **Apoios à renda**:
   - Porta 65 Jovem / Porta 65+ (já existe; mover para aqui);
   - Apoio Extraordinário à Renda: estado atual (atribuído automaticamente, até 200 €/mês, contratos
     anteriores a 15/03/2023, taxa de esforço > 35%), **ou** o novo programa, se já estiver em vigor. É o
     ponto mais sujeito a mudança;
   - Ação Social da Câmara para casos de carência ou emergência habitacional.
5. **Habitação municipal em Faro**:
   - habitação em arrendamento apoiado: o município tem cerca de 411 fogos e atribui-os por concurso;
     candidaturas na Loja do Munícipe ([Postal](https://postal.pt/nacional/faro-abre-novo-concurso-para-atribuicao-de-habitacoes-em-regime-de-arrendamento-apoiado/));
   - habitação a custos controlados (o último concurso conhecido foi de 90 fogos, por sorteio, com
     residência de 5 anos no concelho; [Postal](https://postal.pt/nacional/aberto-concurso-para-atribuir-90-fogos-a-custos-controlados-em-faro/));
   - **Concursos abertos**: lista vinda do JSON, com a data de fim. Cada concurso desaparece sozinho
     depois de fechar. Sem concursos abertos, o texto diz "Neste momento não conhecemos concursos
     abertos. Confirme na Câmara";
   - Estratégia Local de Habitação: o que é, em uma frase, e onde acompanhar (Câmara / Assembleia Municipal).
6. **Onde pedir ajuda**:
   - DECO (há um protocolo com a Câmara de Faro desde 2019; confirmar se continua e se cobre
     arrendamento; [Postal](https://postal.pt/nacional/camara-de-faro-e-deco-celebram-protocolo-de-colaboracao/));
   - Julgado de Paz (confirmar se há em Faro ou qual cobre o concelho), para conflitos de arrendamento;
   - apoio judiciário (Segurança Social) e a Ordem dos Advogados;
   - Balcão do Arrendatário e do Senhorio (BAS / procedimento especial de despejo): o que significa
     receber uma notificação.
7. **O que está a mudar** (bloco datado, §2).
8. Fontes, data de verificação e aviso de que não é aconselhamento jurídico.

**Regras:** só factos confirmados em fonte oficial ou jurídica; sem tomar posição política; sem
`innerHTML`.

---

## 5. Calculadora do aumento de renda

Pequena, útil e fácil de testar:
- Campos: renda atual (€) e data da última atualização ou do início do contrato.
- Resultado: "Em 2027 a renda pode subir, no máximo, para **X €** (+Y €), a partir de [data mínima]",
  com:
  - data mínima = última atualização + 12 meses, e o aviso escrito tem de chegar 30 dias antes;
  - se a data mínima for antes de hoje, "a partir da próxima renda, com aviso de 30 dias";
  - nota: "se o senhorio não atualizou nos últimos 3 anos, pode juntar coeficientes; confirme o valor".
- Coeficientes por ano no JSON (`{"2026": 1.0224, "2027": 1.0256}`); a calculadora usa o do ano da
  atualização.
- Arredondamento ao cêntimo (`Math.round(x * 100) / 100`); formato `Intl.NumberFormat` pt-PT / en-GB.
- Sem envio de dados: tudo no browser, sem guardar nada.

---

## 6. Dados: `assets/data/habitacao.json` (manual)

```json
{
  "verified": "2026-12-01",
  "law_in_force_on": "2026-12-01",
  "rent_update_coefficients": { "2026": 1.0224, "2027": 1.0256 },
  "irs_rent_deduction": { "2026": 900, "2027": 1000 },
  "deposit_max_rents": 2,
  "paer": { "status": "active", "max_monthly": 200, "contract_before": "2023-03-15", "effort_rate": 0.35 },
  "calls": [
    { "id": "faro-arrend-apoiado-2027", "type": "supported_rent", "until": "2027-01-31",
      "source": { "name": "Câmara Municipal de Faro", "url": "https://…" } }
  ],
  "sources": [ { "name": "Aviso n.º 24199/2026/2", "url": "https://diariodarepublica.pt/…" } ]
}
```
- O texto está todo no i18n, com marcadores (`{max}`, `{coef}`, `{date}`), preenchidos com a função
  `fill()` como em `barcos.js`. Assim, mudar um valor é só editar o JSON, sem tocar nas traduções.
- `paer.status` ∈ `active | replaced | ended`, e cada valor tem o seu texto em i18n.
- O conteúdo estático tem uma versão sem JS: o HTML traz os valores de 1/12/2026 escritos, e o JS
  substitui-os pelos do JSON.

**Código:** `src/data/habitacao.js`, com funções puras exportadas:
`maxRent(rent, coef)`, `earliestUpdate(lastUpdate, today)`, `coefficientFor(year, data)`,
`openCalls(calls, today)` e `isStale(verified, today, 90)` (reutilizar a do `agua.js` se já existir,
movida para `src/utils/`).

**Alarme:** `scripts/check-site.mjs` dá aviso se `verified` tiver mais de 60 dias, **e erro** se o ano
seguinte não tiver coeficiente depois de 1 de novembro (o coeficiente sai em outubro no DR).

---

## 7. Checklist de nova página (se se escolher `habitacao.html`)
- [ ] `htmlPages` em `scripts/pages.mjs`
- [ ] Link em `src/partials/navigation.html` (junto a "Viver em Faro")
- [ ] `sitemap.xml` PT + `/en/` com os 3 alternates
- [ ] `<head>`: `hreflang` + `meta.habitacao.*` com `data-i18n`/`data-i18n-attr="content"`
- [ ] Chaves `housing.*` (novas) em `pt.json` **e** `en.json`; as `rental.*` movidas não mudam
- [ ] Em `viver-em-faro.html`: cartão-resumo + link; confirmar que nenhum link externo aponta para
      `viver-em-faro.html#rental-title` (se apontar, deixar uma âncora de redirecionamento ou atualizar o link)
- [ ] `sw.js`: `./habitacao.html`, `./en/habitacao.html`, `./assets/data/habitacao.json`; **subir
      `CACHE_VERSION`**
- [ ] `fetch` através de `siteUrl()`
- [ ] Formulário da calculadora acessível: `<label>`, `inputmode="decimal"`, resultado em `aria-live`,
      erros em texto
- [ ] `npm run check`, `npm test`, `npm run build`; `build-en.mjs --verbose` sem texto PT esquecido

---

## 8. Testes (`tests/`)
- `habitacao.test.js`:
  - `maxRent(500, 1.0256)` → 512,80; arredondamentos ao cêntimo;
  - `earliestUpdate`: última atualização a 15/03/2026 → 15/03/2027; data no passado → "próxima renda";
  - `coefficientFor` de um ano sem coeficiente → `null`, e a UI mostra "ainda não publicado";
  - `openCalls`: um concurso com `until` ontem desaparece; hoje ainda aparece;
  - `habitacao.json` válido: coeficientes entre 1 e 1,1; `paer.status` permitido; URLs `https://`.
- Render (jsdom): sem `innerHTML`; o texto do PAER muda com o `status`; a lista de concursos vazia mostra
  a mensagem certa.
- `check-site`: com a data simulada a 2/11/2027 e sem coeficiente de 2028 → erro.

---

## 9. Fases

| Fase | Entrega | Depende de |
|------|---------|-----------|
| **F0** | Confirmar no DR e no Parlamento o estado da Proposta de Lei 104/XVII (caução, rendas antecipadas, limite de 2%, prazos de denúncia) e o estado do PAER ou do novo programa. Na Câmara: concursos abertos, programa municipal de apoio ao arrendamento, se o protocolo com a DECO continua e se há Julgado de Paz. Registar em [VERIFICACAO_DADOS.md](VERIFICACAO_DADOS.md) | — |
| **F1** | Decidir entre página nova e secção (§3). Conteúdo estático: direitos, apoios, habitação municipal, ajuda e "o que está a mudar" + i18n PT/EN | F0 |
| **F2** | `habitacao.json` + `habitacao.js` (valores dinâmicos, concursos com data de fim) + testes + alarmes no `check-site` | F1 |
| **F3** | Calculadora do aumento de renda + testes | F2 |
| **F4** | Ligações a partir de `viver-em-faro` (cartão), `idosos` (Porta 65+), `problemas-frequentes` e, mais tarde, `estudantes` (7.5) e `apoio-social` (7.7) | F1 |
| **Revisão** | Quando a nova lei for publicada: atualizar o JSON, reescrever "o que está a mudar" e rever os direitos | lei publicada |

Esforço total: **Médio**. O código é pequeno (calculadora e JSON); a maior parte do trabalho é verificar o
estado legal e manter o conteúdo atualizado.

---

## 10. Riscos

| Risco | Mitigação |
|-------|-----------|
| Informação jurídica errada ou já ultrapassada (a lei está a mudar) | F0 obrigatório; valores num só JSON com data; bloco "o que está a mudar"; aviso de que não é aconselhamento jurídico; revisão quando a lei sair |
| Tom político num tema em protesto | Só factos e direitos, com fonte; sem comentar as propostas |
| Concurso fechado mostrado como aberto | `until` obrigatório e a lista filtra-se sozinha; sem concursos, mensagem "confirme na Câmara" |
| Calculadora usada como valor oficial | Texto "valor máximo legal; o senhorio pode aplicar menos ou nada"; nota sobre coeficientes acumulados |
| Links antigos para a secção movida | Âncora mantida em `viver-em-faro.html` com cartão e link |
