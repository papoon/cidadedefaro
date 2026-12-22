# Monetização: opções para o Faro Formoso

> Estado: **análise para decidir mais tarde.** Nada disto está aplicado.

## Ponto de partida

O site promete hoje ser **"gratuito, sem publicidade e sem tracking"** (`mission` e `closing_description` em
`assets/lang/*.json`). Já existe uma via de receita: doações voluntárias pelo Buy Me a Coffee
(`buymeacoffee.com/faroformoso`), com link em `src/partials/footer.html` e `sobre-projeto.html` e descrição
na secção "Apoio Voluntário" de `termos-condicoes.html`.

Qualquer opção tem de ser pesada contra essa promessa. As opções abaixo estão ordenadas da mais compatível à
menos compatível.

## Encaixam bem

### 1. Melhorar as doações
- Acrescentar o **GitHub Sponsors** (grátis, sem comissão) e/ou **apoio mensal recorrente**. O recorrente rende
  muito mais do que doações pontuais.
- Mostrar um pedido discreto a quem instala a PWA ou volta muitas vezes. Por exemplo, "este guia vive de apoios",
  com um link.
- Ser transparente: uma página com custos (domínio, tempo) e uma lista de apoiantes.
- **Ficheiros afetados:** `src/partials/footer.html`, `sobre-projeto.html`, `termos-condicoes.html`
  (`terms.donations_*`), i18n PT/EN.
- **Plano pronto (GitHub Sponsors):** ver [PLANO_GITHUB_SPONSORS.md](PLANO_GITHUB_SPONSORS.md).

### 2. Apoios institucionais e financiamento
- É o que mais combina com um projeto de utilidade pública:
  - **Câmara Municipal de Faro** e juntas de freguesia;
  - **Região de Turismo do Algarve**;
  - **Universidade do Algarve**;
  - prémios e fundos de inovação social, como Portugal Inovação Social, Fundação Calouste Gulbenkian e
    programas do Algarve 2030.
- **Atenção:** o site declara-se **não oficial** (`terms.service_highlight`). Um apoio deve aparecer como
  "Apoiado por", nunca de forma a parecer o site da Câmara.
- **Ficheiros afetados:** secção "Apoiado por" no rodapé ou em `sobre-projeto.html`. Se o apoio mudar a relação
  com a entidade, rever o texto "não afiliado" nos termos.
- **Plano pronto:** ver [PLANO_APOIOS_INSTITUCIONAIS.md](PLANO_APOIOS_INSTITUCIONAIS.md).

### 3. Patrocínio local sem tracking
- O logótipo e o link de um negócio local no rodapé ou numa página "Apoiantes", com o rótulo "Patrocinador".
- São só imagem e link estáticos, sem scripts nem cookies, por isso a política de privacidade **não muda**.
- Evitar patrocínios na área da saúde (farmácias, clínicas), por causa do conflito de interesses com as páginas
  `saude*.html`.

## Possíveis, com cuidado

### 4. Links de afiliado (Booking, GetYourGuide, Civitatis)
- Fariam sentido em `hoteis.html` e `lazer.html`.
- Os cookies ficam no site do parceiro, depois do clique, não no teu.
- É obrigatório marcar como **"link de afiliado"** (regras de práticas comerciais e publicidade).
- Há um risco de credibilidade, se parecer que recomendas só quem te paga.
- **Ficheiros afetados:** `src/data/hoteis.js` e os dados de lazer, `politica-privacidade.html` (mencionar os
  parceiros) e `termos-condicoes.html` (declaração de afiliação), i18n PT/EN.
- **Plano pronto:** ver [PLANO_AFILIADOS.md](PLANO_AFILIADOS.md).

### 5. Destaques pagos em restaurantes e hotéis
- Assinalados claramente como **"Patrocinado"**.
- Dá para fazer com os dados estáticos atuais (`src/data/restaurantes.js`, `src/data/hoteis.js`).
- Exige gestão manual (contactos, faturação, renovações) e pode minar a confiança no guia.

### 6. B2B: guia para hóspedes
- Hotéis e alojamentos locais pagam uma versão com a marca deles, ou um **QR code para o quarto** que abre o guia.
- O conteúdo para o visitante continua grátis, quem paga é o alojamento.
- Variante: adaptar o mesmo código a outras cidades ou juntas de freguesia (white-label). A licença é ISC, por isso
  isto é permitido.

## A evitar

- **Publicidade (AdSense e semelhantes):** obriga a banner de consentimento, torna o site mais lento, rende pouco
  com o tráfego de um guia local e contradiz diretamente a missão.
- **Funcionalidades premium pagas:** não há backend para gerir contas e pagamentos, e vai contra a ideia de
  utilidade pública. Já houve chaves `guia_premium.*` mal resolvidas no passado.

## Nota fiscal

Doações e patrocínios recebidos a título pessoal são rendimento. Para patrocínios, destaques ou B2B vais precisar
de **abrir atividade nas Finanças** (ou usar ato isolado) e ver a isenção de IVA do **art. 53.º do CIVA**.
Confirmar com um contabilista.

## Recomendação

1. Começar pelas opções **1 (doações melhoradas)** e **2 (apoios institucionais)**. Não mudam nada na privacidade
   nem na missão.
2. Medir o tráfego primeiro (Google Search Console e [PLANO_CLOUDFLARE_ANALYTICS.md](PLANO_CLOUDFLARE_ANALYTICS.md)),
   e ver [PLANO_TRAFEGO.md](PLANO_TRAFEGO.md) para o fazer crescer.
3. Se o tráfego o justificar, experimentar a opção **6 (B2B para alojamentos)**, que rende sem estragar a
   experiência do visitante.
