# Plano: Apoio Social e Direitos (lacuna 7.7)

Plano de implementação da lacuna 7.7 de [LACUNAS_DEZEMBRO_2026.md](LACUNAS_DEZEMBRO_2026.md): uma página
"Precisa de ajuda?" organizada **por situação** (não tenho comida, não tenho casa, estou em perigo, perdi
o emprego…). Cada situação diz a quem recorrer em Faro, com contactos verificados e com cuidados de
discrição para quem a consulta numa situação de risco.

Estado: **proposta** (1 dezembro 2026). Nada implementado.

---

## 1. Porquê, e o que já existe

**Porquê.**
- O apoio social do site está só em `idosos.html` (pensado para seniores) e a APAV está escondida em
  `problemas-frequentes.html`. Não há nada sobre emprego, apoio alimentar, sem-abrigo, migrantes, LGBTI+,
  saúde mental, apoio jurídico ou voluntariado.
- **Sem-abrigo em Faro**: o NPISA de Faro (desde 2010, coordenado pela Câmara, 18 instituições) acompanha
  cerca de uma centena de pessoas, e os números estão a subir. Em vagas de frio há espaços de acolhimento
  temporário ([Barlavento](https://www.barlavento.pt/faro-apoia-uma-centena-de-pessoas-em-condicao-de-sem-abrigo/),
  [Postal](https://postal.pt/nacional/vivem-sem-teto-no-espaco-publico-em-faro-sao-apoiados-mas-o-numero-dos-sem-abrigo-aumenta/)).
- **Apoio alimentar**: o Banco Alimentar do Algarve tem sede em Faro, mas distribui a instituições e não a
  pessoas. Quem precisa vai pela Segurança Social (Centro Distrital de Faro), pelas IPSS ou pelo Refood
  Faro ([Postal](https://postal.pt/nacional/seguranca-social-da-apoio-alimentar-a-mais-de-7-000-pessoas-no-algarve/)).
  Isto confunde muitas pessoas e vale a pena explicar.
- **Migrantes**: o CNAIM Algarve fica na Loja de Cidadão do Mercado Municipal de Faro (1.º andar), com
  atendimento sem marcação, e há a Linha de Apoio a Migrantes 808 257 257
  ([gov.pt](https://www.gov.pt/servicos/centros-nacionais-de-apoio-a-integracao-de-migrantes-cnaim-)). Os
  horários divergem entre fontes.
- **LGBTI+**: há associações em Faro (Associação Xis, aeQuum, MAPS), mas a linha de apoio da ILGA está
  "temporariamente suspensa" ([ILGA](https://ilga-portugal.pt/english)). É preciso confirmar o que está
  ativo.

**O que já existe:**

| Onde | O quê | Decisão |
|---|---|---|
| `problemas-frequentes.html` | APAV 116 006, Violência Doméstica 800 202 148 | Manter e acrescentar link para a página nova |
| `idosos.html` | Segurança Social Faro (300 502 502), Santa Casa, Ação Social CM (289 870 870), Carta Social, Linha do Cidadão Idoso | Ligar, não copiar |
| `saude.html` / `saude-onde-ir-agora.html` | 112, SNS 24 | Reutilizar o estilo `btn-call-large` |
| `viver-em-faro.html` | NISS, AIMA, checklist | Ligar a partir da secção de migrantes |

**Privacidade (verificado):** o site não regista páginas visitadas e não tem analytics instalados (há só
um plano em [PLANO_CLOUDFLARE_ANALYTICS.md](PLANO_CLOUDFLARE_ANALYTICS.md)). O `localStorage` guarda só
preferências (tema, letra, alertas fechados, checklist, favoritos).

---

## 2. Decisão: página própria, organizada por situação

**Recomendação: página nova `apoio-social.html` ("Precisa de Ajuda?")**, com um índice no topo em forma
de botões "Preciso de…" que saltam para a secção certa. Ninguém procura por "IPSS" ou "LNES"; procura por
"não tenho dinheiro para comer".

---

## 3. Conteúdo da página

**Topo fixo:** barra "Em perigo agora?" com 112, Linha Nacional de Emergência Social **144** (24h,
gratuita) e Violência Doméstica **800 202 148 / SMS 3060**, com botões `tel:` e `sms:` grandes, e o botão
**"Sair rápido"** (§4).

**Índice "Preciso de…"** e uma secção para cada:

1. **…comida**: Segurança Social (Centro Distrital de Faro) para avaliação e encaminhamento para cantina
   social ou cabaz; IPSS e Santa Casa; Refood Faro; junta de freguesia. Nota: o Banco Alimentar não
   atende pessoas diretamente; ajuda através de instituições. Nota: não se pode receber dois apoios
   alimentares ao mesmo tempo.
2. **…um sítio para dormir** (ou vi alguém a dormir na rua): 144; Ação Social da Câmara / NPISA de Faro
   (289 870 870); em vaga de frio, os espaços de acolhimento são anunciados pela Câmara e pela Proteção
   Civil (link para `emergencias.html`, lacuna 7.2); perda de casa ou despejo → `habitacao.html` (lacuna
   7.4).
3. **…ajuda porque estou em perigo em casa** (violência doméstica): 800 202 148 / SMS 3060 (anónimo,
   24h), APAV 116 006 e o gabinete da APAV em Faro (confirmar), PSP/GNR, o que é o estatuto de vítima,
   casas de abrigo (acesso só pelas linhas, nunca indicar moradas). Botão "Sair rápido" bem visível.
4. **…falar com alguém** (saúde mental): SNS 24 opção 4 (psicólogos), linha de prevenção do suicídio
   (confirmar número em F0), SOS Voz Amiga, médico de família; se é estudante, o apoio psicológico da UAlg
   (lacuna 7.5). Em risco imediato: 112.
5. **…trabalho ou formação**: IEFP, Serviço de Emprego de Faro (morada e marcação), Garantia Jovem,
   subsídio de desemprego (Segurança Social Direta), Centros Qualifica, Português Língua de Acolhimento
   para estrangeiros.
6. **…ajuda como imigrante**: CNAIM Algarve (Loja de Cidadão, Mercado Municipal), Linha de Apoio a
   Migrantes 808 257 257, AIMA, aulas de português; link para a checklist de `viver-em-faro.html`.
7. **…apoio LGBTI+**: associações locais ativas (depois de F0), linha nacional ativa (depois de F0), CIG.
   Discriminação: como e onde fazer queixa.
8. **…apoio por deficiência ou doença**: Balcão da Inclusão (Segurança Social), Prestação Social para a
   Inclusão, atestado multiusos (centro de saúde), estatuto de cuidador informal.
9. **…ajuda com dependências**: linha do ICAD (confirmar número), MAPS (VIH, testes), CRI/equipas de
   tratamento da zona.
10. **…apoio jurídico**: apoio judiciário (pedido na Segurança Social, inclui advogado gratuito), consulta
    jurídica da Ordem dos Advogados, Julgado de Paz (ligar à lacuna 7.4), Provedor de Justiça, livro de
    reclamações.
11. **…dinheiro para despesas básicas**: Rendimento Social de Inserção, tarifas sociais (água, lacuna 7.3;
    luz e gás), apoios pontuais da Ação Social da Câmara.
12. **Quero ajudar**: voluntariado (Banco Alimentar nas campanhas, Refood, Santa Casa, MAPS), doar
    alimentos ou roupa, o que fazer quando vê alguém na rua com frio (144).

**Para seniores:** cartão "Tem mais de 65 anos? Veja Faro para Idosos" no topo do índice.

**Regras de conteúdo:**
- **Cada contacto tem a sua data de verificação** (§5) e fonte. Contactos locais sem confirmação **não se
  publicam** (no lugar fica o contacto nacional equivalente).
- **Nunca publicar moradas de casas de abrigo ou de respostas confidenciais.**
- Linguagem simples e sem julgamento, frases curtas, "você" direto. As pessoas chegam aqui em sofrimento.
- Sem `innerHTML`; os números ficam com `translate="no"`.

---

## 4. Discrição: botão "Sair rápido"

Padrão comum em sites de apoio a vítimas:
- Um botão fixo "Sair rápido" (canto, sempre visível, alvo ≥ 44px) e a tecla **Esc** (2 vezes seguidas)
  chamam `location.replace('https://www.ipma.pt/')` (ou outro site neutro). `replace` faz com que o botão
  "Voltar" do browser não regresse à página.
- Texto curto junto ao botão: "Este botão leva-o para outro site. Para não deixar rasto, use uma janela
  privada ou apague o histórico" (com link para instruções gerais).
- Código em `src/ui/sair-rapido.js`, com funções puras exportadas para testes; o botão é construído com
  `createElement`. Sem JS, aparece só o texto sobre a janela privada.
- **Só nesta página** (e opcionalmente na secção de violência de `problemas-frequentes.html`), para não
  confundir o resto do site.
- Avaliar com cuidado: a página fica guardada pelo SW (precache) e pode aparecer no histórico. A política
  de privacidade e o texto do botão devem dizê-lo com honestidade.
- Se um dia se instalar analytics (plano Cloudflare): só dados agregados e sem eventos de cliques nesta
  página. Registar isto no plano de analytics.

---

## 5. Data de verificação por bloco (mecanismo partilhado)

Esta página tem muitos contactos de muitas entidades, que mudam a ritmos diferentes. Em vez de um JSON:
- Marcar cada bloco com `<p class="verified" data-verified="2026-12-01">` e um texto i18n
  ("verificado em {date}"), preenchido em JS ou escrito no HTML.
- `scripts/check-site.mjs`: **aviso** para qualquer `data-verified` com mais de 180 dias, em **todas** as
  páginas. Isto serve também para os contactos de 7.2/7.3 e para as páginas antigas (idosos, saúde).
- `check-site` também valida **todos os `href="tel:"`/`sms:`** do site (só dígitos e `+`; é um erro
  fácil de cometer e grave numa página destas).

---

## 6. Integração no resto do site
- `src/partials/footer.html`: link "Precisa de ajuda?" (visível em todas as páginas, discreto).
- `src/partials/navigation.html`: no grupo Viver ou Saúde.
- `problemas-frequentes.html`: a secção APAV/violência liga para `apoio-social.html#violencia`.
- `idosos.html`: "Outros apoios sociais" → página nova.
- `saude-onde-ir-agora.html`: "Precisa de falar com alguém?" → `#saude-mental`.
- `viver-em-faro.html`: na checklist (fora da UE) → `#migrantes`.
- `habitacao.html` (7.4), `emergencias.html` (7.2), `estudantes.html` (7.5): ligações cruzadas.
- Alerta sazonal: em vaga de frio (aviso IPMA `cold` laranja ou vermelho), o alerta liga para
  `#sem-abrigo` (usa a opção `link` prevista no plano 7.2).

---

## 7. Checklist de nova página
- [ ] `apoio-social.html` em `htmlPages` (`scripts/pages.mjs`)
- [ ] Links em `navigation.html` e `footer.html`
- [ ] `sitemap.xml` PT + `/en/` com os 3 alternates
- [ ] `<head>`: `hreflang` + `meta.apoio_social.*`; **título neutro na aba** ("Apoio e Ajuda em Faro")
- [ ] Chaves `social_support.*` em `pt.json` **e** `en.json` (EN importante para migrantes)
- [ ] `sw.js`: `./apoio-social.html`, `./en/apoio-social.html`; **subir `CACHE_VERSION`**
- [ ] `<script type="module" src="src/ui/sair-rapido.js">` só nesta página
- [ ] Política de privacidade: parágrafo sobre o botão "Sair rápido" e o histórico do browser
- [ ] `npm run check`, `npm test`, `npm run build`; `build-en.mjs --verbose` sem texto PT esquecido

---

## 8. Testes (`tests/`)
- `sair-rapido.test.js` (jsdom): o clique chama `location.replace` com o URL neutro (com `location`
  simulado); Esc duas vezes em menos de 1 s chama-o, uma vez não; o botão é um `<button>` com nome
  acessível; nenhum `innerHTML`.
- `check-site`: um `data-verified` com 181 dias gera aviso; `tel:289 870 870` (com espaços) gera erro;
  `tel:+351289870870` passa.
- Teste estático (ler o HTML): a página tem `#violencia`, `#sem-abrigo`, `#comida`, `#saude-mental`,
  `#migrantes` (as âncoras para as quais outras páginas ligam).

---

## 9. Fases

| Fase | Entrega | Depende de |
|------|---------|-----------|
| **F0** | Verificar um por um, em fonte oficial ou por contacto direto: Segurança Social Faro (atendimento e apoio alimentar); Refood Faro; NPISA/Ação Social; gabinete APAV Faro; CNAIM Algarve (horário); IEFP Faro (morada e marcação); linha de prevenção do suicídio e linha do ICAD (números atuais); SOS Voz Amiga; associações LGBTI+ ativas e que linha nacional funciona; MAPS; consulta jurídica OA em Faro. Registar em [VERIFICACAO_DADOS.md](VERIFICACAO_DADOS.md) | — |
| **F1** | `apoio-social.html` (topo de emergência, índice, secções 1–12) + i18n PT/EN + checklist §7 | F0 |
| **F2** | Botão "Sair rápido" + testes + texto na política de privacidade | F1 |
| **F3** | `data-verified` + validação de `tel:`/`sms:` no `check-site` (para todo o site) + testes | — (pode ir em paralelo) |
| **F4** | Ligações (§6), incluindo o link no rodapé e o alerta da vaga de frio | F1 (e 7.2 para a opção `link`) |

Esforço total: **Médio**. O código é pequeno ("Sair rápido" e as regras do `check-site`); a maior parte é
verificar cerca de 15 entidades e escrever com cuidado.

---

## 10. Riscos

| Risco | Mitigação |
|-------|-----------|
| Contacto errado ou desativado numa situação de crise | Não publicar o que não foi confirmado; data por bloco; aviso aos 180 dias; o contacto nacional 24h fica sempre como alternativa |
| Expor uma vítima (histórico, ecrã partilhado) | "Sair rápido" + Esc; título neutro; texto honesto sobre janela privada e histórico |
| Publicar algo que ponha alguém em risco (moradas de abrigos) | Regra explícita: nunca moradas de respostas confidenciais |
| Linguagem que afasta ou culpa | Rever a redação; frases curtas; organizar por situação, não por entidade |
| Associações pequenas fecham ou mudam de contacto (LGBTI+, Refood) | Só as que forem confirmadas; preferir os canais oficiais delas; revisão semestral |
