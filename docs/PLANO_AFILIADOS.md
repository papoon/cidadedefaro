# Plano: links de afiliado (hotéis, atividades, restaurantes, transportes)

> Estado: **por aplicar.** Detalha a opção 4 de [MONETIZACAO.md](MONETIZACAO.md). Rascunho colaborativo em
> [Claude Docs](https://claude.ai/artifact/EqPd54o6KDDinSzoJHMphs) (22 dezembro 2026).

## Resumo

O Faro Formoso pode ganhar comissões com links de afiliado em hotéis, restaurantes, atividades e transportes.
Não precisa de backend: o link leva o código de afiliado e o parceiro regista a venda.

Princípios que não mudam:

- **Utilidade pública primeiro.** Saúde, farmácias, alertas, água e serviços municipais nunca têm afiliados.
- **Transparência.** Cada link pago está identificado como "Parceiro", em PT e EN.
- **Sem influência na curadoria.** A comissão não muda a ordem nem a escolha dos sítios listados.
- **Site estático.** Só links simples, sem widgets ou scripts de terceiros (a CSP das páginas fica igual).

### Conflito com a promessa atual

O site diz hoje que é **"sem publicidade"**:

| Chave | Onde aparece | Texto atual |
| --- | --- | --- |
| `footer.mission` | `src/partials/footer.html` (todas as páginas) | "…gratuito, sem publicidade e sem tracking…" |
| `about.author_support` | `sobre-projeto.html` | "O site permanecerá sempre 100% gratuito e sem publicidade." (versão no JSON) |
| `home.closing_description` | `index.html` | "Gratuito, sem tracking…" |

Links de afiliado identificados são, na prática, conteúdo comercial. Antes do primeiro link estes textos têm de
mudar no mesmo commit, por exemplo para "gratuito, sem anúncios nem tracking; alguns links de reserva são de
parceiros". O "sem tracking" continua verdadeiro: os links simples não carregam nada de terceiros no nosso site.

## Programas por página

Hotéis e atividades são onde a comissão por clique deve ser maior. Restaurantes e transportes ficam para depois.
As condições (comissão, tráfego mínimo, rede) **não foram verificadas** e têm de ser confirmadas em cada programa
antes da candidatura.

| Página | Programas candidatos | Onde aparece o link | Prioridade |
| --- | --- | --- | --- |
| `hoteis.html` | Booking.com Affiliate Partner, Expedia / Hotels.com, Agoda | Botão "Reservar" em cada hotel | Alta |
| `lazer.html` | GetYourGuide, Civitatis, Viator | Passeios na Ria Formosa, barcos para as ilhas, tours | Alta |
| `restaurantes.html` | TheFork | Botão "Reservar mesa" quando o restaurante está no TheFork | Média |
| `transportes.html`, `mobilidade.html` | Welcome Pickups, DiscoverCars, Omio | Transfer do aeroporto, aluguer de carro, comboio e autocarro | Média |
| Viajantes (sítio a definir) | Airalo, Holafly, seguro de viagem | Bloco "Antes de viajar" | Baixa |

## Implementação técnica

### Dados

Campo opcional novo em `assets/data/hoteis.json` (e mais tarde em `restaurantes.json`):

```json
"booking": {
  "provider": "booking",
  "url": "https://www.booking.com/hotel/pt/...",
  "urlEn": "https://www.booking.com/hotel/pt/....en-gb.html"
}
```

- Sem `booking`, o cartão fica igual ao de hoje.
- O código de afiliado (`aid`, `partner_id`, etc.) fica num só sítio, `src/data/afiliados.js`
  (`{ booking: { param: 'aid', value: 'XXXX' }, … }`), e é juntado ao URL na renderização com `URL`/`searchParams`.
  Trocar de código não obriga a editar cada hotel.
- Sub-ID por página (`label=hoteis`, `label=lazer`, conforme o parâmetro de cada rede) para saber o que converte.

### Renderização (`src/data/hoteis.js`, `renderHoteis`, bloco `hotel-actions`)

- Botão `a.btn-reservar` com o texto de `listings.book_now`, só quando `safeHref()` aceita o URL final.
- `rel="sponsored noopener noreferrer"` e `target="_blank"`.
- Ao lado, um selo pequeno "Parceiro" (`listings.partner_badge`) com `title` = `listings.partner_note`.
- Nas páginas `/en/` (`document.documentElement.lang === 'en'`) usa `urlEn` quando existe.
- Tudo com `createElement`/`textContent`, como o resto do ficheiro. Nada de `innerHTML`.
- Os botões atuais "Ver no mapa" e "Website" estão em português no código. Passam para i18n na mesma alteração.

### Lazer

`lazer.html` é HTML estático (não tem módulo de dados). Os links de atividades vão diretamente no HTML, com
`data-i18n` no texto do botão e `rel="sponsored noopener noreferrer"`. A versão `/en/` é gerada por
`scripts/build-en.mjs`. Se o parceiro tiver URL inglês diferente, usar `data-i18n-attr="href"` com uma chave por
link, ou aceitar o mesmo URL (GetYourGuide e Civitatis mudam de língua no próprio site).

### i18n (`assets/lang/pt.json` e `en.json`, com tradução real)

| Chave | PT | EN |
| --- | --- | --- |
| `listings.book_now` | Reservar | Book now |
| `listings.book_table` | Reservar mesa | Book a table |
| `listings.partner_badge` | Parceiro | Partner |
| `listings.partner_note` | Link de parceiro: podemos receber uma comissão, sem custo para si. | Partner link: we may earn a commission at no cost to you. |
| `listings.view_map` / `listings.website` | Ver no mapa / Website | View on map / Website |
| `terms.affiliates_title` / `terms.affiliates_text` | Secção nos termos | Section in the terms |
| `privacy.affiliates_*` | Parágrafo na política de privacidade | Paragraph in the privacy policy |

Mais as novas versões de `footer.mission`, `about.author_support` e `home.closing_description` (ver
"Conflito com a promessa atual").

### Verificação

- Teste Vitest em `tests/`: o botão só aparece com URL válido, leva `rel="sponsored"` e o código de afiliado.
- `npm run check`, `npm test` e `npm run build` no contentor (`docker exec cidadedefaro-dev sh -c "cd /app && …"`).
- `grep` em `dist/hoteis.html` e `dist/en/hoteis.html` para confirmar os textos traduzidos.
- `sw.js` não muda: `hoteis.json` já está em cache e não há ficheiros novos com caminho fixo.

## Requisitos legais

Cada link pago tem de estar identificado junto ao próprio link, não só nos termos. Isto é um resumo e não
substitui aconselhamento jurídico.

- **Divulgação.** As regras de publicidade e de práticas comerciais desleais em Portugal e na UE pedem que a
  relação comercial seja clara. O selo "Parceiro" fica no cartão e uma nota curta (`listings.partner_note`)
  aparece no topo de cada página com afiliados.
- **Termos e condições.** Nova secção em `termos-condicoes.html`: que programas existem, que os preços são os do
  parceiro, que a comissão não influencia a lista, e que a reserva é um contrato com o parceiro, não com o
  Faro Formoso.
- **Privacidade e cookies.** Os links simples não põem cookies no Faro Formoso. Quem os põe é o parceiro, no site
  dele, depois do clique. `politica-privacidade.html` passa a dizer isso e a nomear os parceiros. Widgets ou
  scripts dos parceiros obrigariam a um banner de consentimento e a mexer na CSP, por isso ficam fora do plano.
- **Fiscal.** As comissões são rendimento: atividade aberta nas Finanças, isenção do art. 53.º do CIVA a ver, e
  faturação como cada rede exigir (ver "Nota fiscal" em [MONETIZACAO.md](MONETIZACAO.md)). Confirmar com um
  contabilista antes do primeiro pagamento.

## Regras editoriais

A lista é decidida antes de se olhar para comissões. O afiliado só junta um botão a um sítio que já lá estava.

- **Páginas sem afiliados:** `saude*.html`, farmácias, alertas, água, ambiente, serviços municipais e qualquer
  página de emergência.
- **Ordem:** os filtros e a ordem atuais ficam como estão. Um hotel com link de afiliado não sobe na lista nem
  ganha `destaque`.
- **Sem link não há penalização:** um sítio sem programa de afiliado continua listado, com mapa e website.
- **Website oficial ao lado:** o botão "Website" do próprio estabelecimento nunca é trocado pelo link do parceiro.
- **Revisão:** os links são revistos de 180 em 180 dias, como o resto dos dados verificados (`data-verified`,
  `isStale` em `src/utils/stale.js`).

## Fases e tarefas

Três fases, cada uma só começa quando a anterior estiver no ar. A fase 1 pode ser publicada sem nenhum programa
aprovado, porque o botão só aparece quando há link. Os textos da missão só mudam com o primeiro link real.

### Fase 1: base técnica e legal

- [ ] Campo `booking` opcional em `hoteis.json` e `src/data/afiliados.js` com os códigos
- [ ] Botão "Reservar" e selo "Parceiro" em `hoteis.js`, com `rel="sponsored"`
- [ ] Chaves `listings.*`, `terms.affiliates_*` e `privacy.affiliates_*` em `pt.json` e `en.json`
- [ ] Passar "Ver no mapa" e "Website" para i18n
- [ ] Secção de afiliados em `termos-condicoes.html` e nota em `politica-privacidade.html`
- [ ] Teste Vitest, `npm run check` e `npm run build` no contentor

### Fase 2: candidaturas e primeiros links

- [ ] Candidatura ao Booking.com Affiliate Partner e ao GetYourGuide
- [ ] Preencher `booking` nos hotéis que existem no Booking
- [ ] Links de atividades em `lazer.html` (Ria Formosa, ilhas)
- [ ] Nota de parceiro no topo de `hoteis.html` e `lazer.html`
- [ ] Atualizar `footer.mission`, `about.author_support` e `home.closing_description`

### Fase 3: alargar

- [ ] TheFork em `restaurantes.html` (campo `booking` em `restaurantes.json`)
- [ ] Transfers e aluguer de carro em `transportes.html` e `mobilidade.html`
- [ ] Rever resultados por programa e retirar os que não dão nada

## Riscos, métricas e alternativas

O maior risco é a confiança: um guia de utilidade pública que parece um site de reservas perde utilizadores.

| Risco | Mitigação |
| --- | --- |
| Perda de confiança | Regras editoriais acima, selo "Parceiro" visível, nenhum afiliado em páginas de serviço público |
| Candidatura recusada por pouco tráfego | Começar por programas com entrada mais fácil (GetYourGuide, Civitatis); o código funciona sem links |
| Links partidos ou códigos expirados | Código de afiliado num só ficheiro; revisão de 180 dias |
| Ad blockers escondem links "sponsored" | Aceitável: o website oficial continua ao lado |

**Métricas.** Cliques, reservas e comissão vêm dos painéis de cada rede, separados pelo sub-ID de cada página.
O tráfego geral fica para [PLANO_CLOUDFLARE_ANALYTICS.md](PLANO_CLOUDFLARE_ANALYTICS.md). Sem tráfego medido, é
difícil saber se vale a pena candidatar (ver também [PLANO_TRAFEGO.md](PLANO_TRAFEGO.md)).

**Alternativas ou complementos** (já em [MONETIZACAO.md](MONETIZACAO.md)): doações
([PLANO_GITHUB_SPONSORS.md](PLANO_GITHUB_SPONSORS.md)), apoios institucionais
([PLANO_APOIOS_INSTITUCIONAIS.md](PLANO_APOIOS_INSTITUCIONAIS.md)), patrocínio local marcado "Patrocinador", e B2B
para alojamentos. A recomendação de `MONETIZACAO.md` continua: estas vêm primeiro, porque não mexem na missão.
