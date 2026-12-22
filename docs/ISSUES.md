# Issues para implementar

Lista de trabalho do [ROADMAP.md](ROADMAP.md) (21 dezembro 2026). Cada bloco pode ser copiado para uma issue do GitHub.
Os códigos `FF-xx` são deste documento; os `#nn` são issues que já existem no GitHub.

**Tipo:** `verificar` (confirmar dados, sem código) · `conteúdo` · `código` · `decisão`
**Esforço:** B baixo · M médio · A alto

## Critérios comuns (valem para todas)

- [ ] Textos em PT **e** EN, com tradução real
- [ ] `npm ci`, `npm run check`, `npm test` e `npm run build` passam no container
- [ ] Funciona com teclado, em modo escuro e a 360 px; sem `innerHTML` com conteúdo dinâmico
- [ ] Factos com fonte e data em [VERIFICACAO_DADOS.md](VERIFICACAO_DADOS.md)
- [ ] **Página nova:** `scripts/pages.mjs`, navegação, `sitemap.xml` (PT e `/en/`), `hreflang`, chaves `meta.*`, `sw.js` com `CACHE_VERSION` subida, e entrada na pesquisa

---

## Etapa 0 — Bases (jan 2027)

### FF-01 · Pesquisa: encontrar todas as páginas e ignorar acentos
`código` · **B** · Depende de: nada
Hoje não encontra idosos, restaurantes, hotéis, história nem "Onde ir agora", e "saude" não encontra "Saúde".
- [x] Incluir as páginas em falta em `src/utils/search.js`
- [x] Ignorar acentos na pesquisa e no destaque do resultado
- [x] Títulos e palavras-chave também em inglês
- [x] Teste que falha se uma página de `htmlPages` não estiver no índice (exceto legais, offline e demo)

### FF-02 · Pesquisa: encontrar farmácias, restaurantes e hotéis pelo nome
`código` · **B** · Depende de: FF-01
- [x] Carregar os JSON só quando a pesquisa é aberta, através de `siteUrl()`
- [x] Pesquisar "Almeida" encontra a Farmácia Almeida
- [x] Sem rede, a pesquisa de páginas continua a funcionar

### FF-03 · Verificação automática de telefones e datas antigas
`código` · **B** · Depende de: nada · [PLANO_APOIO_SOCIAL §5](PLANO_APOIO_SOCIAL.md)
- [x] `npm run check` dá **erro** em `tel:`/`sms:` mal formados, em todo o site
- [x] Dá **aviso** em `data-verified` com mais de 180 dias
- [x] Função `isStale` única em `src/utils/`, para reutilizar em água, habitação, famílias e estudantes
- [x] Testes com data simulada

### FF-04 · Decidir o formato único dos contactos
`decisão` + `código` · **M** · Depende de: nada
Proposta: `assets/data/servicos.json`, que o build escreve no HTML com EJS.
- [ ] Decidir entre JSON no build e datas no HTML
- [ ] Campos: nome, descrição, morada, telefone, email, horário, site, condições, documentos, coordenadas, fonte, data de verificação
- [ ] Protótipo com 3 serviços já verificados, a funcionar sem JavaScript
- [ ] `npm run check` valida os campos obrigatórios

### FF-05 · Confirmar a versão inglesa no Google e registar o Bing
`verificar` · **B** · Depende de: nada · [PLANO_PAGINAS_EN](PLANO_PAGINAS_EN.md), [PLANO_TRAFEGO A4](PLANO_TRAFEGO.md)
- [x] Fazer a verificação no browser que ficou por fazer no plano
- [x] Inspecionar `/en/praias.html` no Search Console e reenviar o sitemap
- [x] Importar o site no Bing Webmaster Tools
- [x] Guardar os números atuais como base de comparação

### FF-06 · Pedir autorização à Próximo para usar os horários
`verificar` · **B** · Depende de: nada · [PLANO_AUTOCARROS_GTFS §2.1](PLANO_AUTOCARROS_GTFS.md)
É o maior bloqueio da etapa 3, por isso o pedido sai já.
- [ ] Enviar o pedido (rascunho no plano)
- [ ] Comparar as linhas 16, 18 e 2 com os horários afixados
- [ ] Registar a resposta e a data

### FF-07 · Estatísticas de visitas sem cookies
`código` · **B** · Depende de: conta Cloudflare · [PLANO_CLOUDFLARE_ANALYTICS](PLANO_CLOUDFLARE_ANALYTICS.md)
- [ ] Script, CSP e política de privacidade **no mesmo commit**
- [ ] Contar as páginas e a versão da cache no momento: os números do plano estão desatualizados
- [ ] Decidir se a página de apoio social fica sem estatísticas. Recomendação: sim, pela privacidade de quem a consulta

### FF-08 · Faro Resolve: confirmar, contactar e ligar
`verificar` · **B** · Depende de: nada · [ANALISE_VISAO_PLATAFORMA §B](ANALISE_VISAO_PLATAFORMA.md)
- [ ] Confirmar que a app está ativa e que entidades respondem
- [ ] Verificar se Faro aderiu à plataforma nacional "A Minha Rua"
- [ ] Contactar a associação Faro em Ação sobre uma parceria
- [ ] Se estiver ativa, ligar em `problemas-frequentes.html`, dizendo que **não é da Câmara**

---

## Etapa 1 — Ajuda essencial (fev–mar 2027)

### FF-09 · Apoio social: verificar contactos
`verificar` · **M** · Depende de: FF-04 · [PLANO_APOIO_SOCIAL F0](PLANO_APOIO_SOCIAL.md)
- [ ] Confirmar as cerca de 15 entidades da lista do plano
- [ ] Contacto local por confirmar não se publica; usa-se o nacional equivalente
- [ ] Nunca recolher moradas de casas de abrigo

### FF-10 · Página "Precisa de ajuda?"
`conteúdo` · **M** · Depende de: FF-09 · [PLANO_APOIO_SOCIAL F1](PLANO_APOIO_SOCIAL.md)
Inclui emprego, voluntariado e doações. O índice "Preciso de…" é a ferramenta "Não sei onde pedir ajuda".
- [ ] Linhas de emergência no topo, com botões grandes
- [ ] 12 situações, com botões e sem texto livre
- [ ] Âncoras `#violencia`, `#sem-abrigo`, `#comida`, `#saude-mental`, `#migrantes`
- [ ] Título neutro no separador do browser

### FF-11 · Botão "Sair rápido"
`código` · **B** · Depende de: FF-10, a publicar ao mesmo tempo · [PLANO_APOIO_SOCIAL F2](PLANO_APOIO_SOCIAL.md)
- [ ] Clique ou Esc duas vezes leva a um site neutro, sem voltar atrás
- [ ] Texto honesto sobre o histórico do browser; política de privacidade atualizada
- [ ] Testes

### FF-12 · Emergências: verificar contactos e fontes
`verificar` · **B** · Depende de: nada · [PLANO_EMERGENCIAS F0](PLANO_EMERGENCIAS.md)
- [x] Contacto da Proteção Civil municipal
- [x] Plano municipal de emergência
- [ ] Sinalética de tsunami na Praia de Faro: nada encontrado, perguntar ao SMPC (smpc@cm-faro.pt)
- [x] Texto oficial do kit de emergência e nomes dos níveis de risco de incêndio

### FF-13 · Página de emergências
`conteúdo` · **M** · Depende de: FF-12 · [PLANO_EMERGENCIAS F1](PLANO_EMERGENCIAS.md)
Resolve também a issue #19 (contactos rápidos).
- [ ] Cheias, calor, incêndio, sismo, tsunami e mar agitado: antes, durante e depois
- [ ] Disponível offline e legível sem JavaScript
- [ ] Sem rotas nem pontos de encontro que não sejam oficiais

### FF-14 · Emergências: avisos e risco de incêndio do dia
`código` · **B** · Depende de: FF-13 · [PLANO_EMERGENCIAS F2](PLANO_EMERGENCIAS.md)
- [ ] `src/data/risco-incendio.js` com testes
- [ ] Dados que não sejam de hoje nunca aparecem como atuais

### FF-15 · Emergências: kit com checklist e impressão
`código` · **B** · Depende de: FF-13 · [PLANO_EMERGENCIAS F3](PLANO_EMERGENCIAS.md)
- [ ] Generalizar `src/ui/checklist.js` sem perder o progresso de quem já usa a do novo residente
- [ ] Imprime contactos e kit numa folha

### FF-16 · Avisos do IPMA com link "O que fazer"
`código` · **B** · Depende de: FF-10, FF-13 · [PLANO_EMERGENCIAS F4](PLANO_EMERGENCIAS.md)
- [ ] Opção `link` segura em `src/ui/alerts.js`; rejeita `javascript:`
- [ ] Laranja e vermelho ligam à página de emergências; frio liga a `#sem-abrigo`
- [ ] Ligações a partir das páginas existentes indicadas nos planos de emergências e de apoio social

### FF-17 · Água: contactos, tarifa social e o que fazer sem água
`verificar` + `conteúdo` · **B** · Depende de: nada · [PLANO_AGUA F0–F1](PLANO_AGUA.md)
- [ ] Confirmar na FAGAR os quatro números e a tarifa social
  - Confirmado em documentos da FAGAR: 289 860 900 e valores da tarifa social
  - Falta perguntar à FAGAR: 962 800 111, 965 584 223, 808 289 808, se a tarifa social é automática e que documentos pede
- [x] Secção `#agua` em `ambiente.html`

### FF-18 · Água: estado da seca e ligações
`código` · **B** · Depende de: FF-03, FF-17 · [PLANO_AGUA F2–F3](PLANO_AGUA.md)
- [ ] `agua.json` e cartão de estado; aviso visível ao fim de 90 dias
- [ ] Ligações a partir das páginas existentes

---

## Etapa 2 — Casa e família (abr 2027)

### FF-19 · Famílias: verificar escolas, creches e apoios
`verificar` · **M** · Depende de: FF-04 · [PLANO_FAMILIAS F0](PLANO_FAMILIAS.md)
- [ ] Contactos dos 5 agrupamentos; existência de outros em Estoi e Santa Bárbara de Nexe
- [ ] Regras atuais da Creche Feliz e apoios municipais

### FF-20 · Página "Faro com Crianças"
`conteúdo` · **M** · Depende de: FF-19 · **Prazo: antes de abril** · [PLANO_FAMILIAS F1](PLANO_FAMILIAS.md)
- [ ] Organizada por idade: 0–3, 3–6 e 6+
- [ ] Explica que a escola depende da morada e se confirma no agrupamento

### FF-21 · Famílias: estado das matrículas
`código` · **B** · Depende de: FF-03, FF-20 · [PLANO_FAMILIAS F3–F4](PLANO_FAMILIAS.md)
- [ ] Mostra "por publicar", "em breve", "abertas" ou "fechadas", conforme a data
- [ ] `npm run check` avisa a partir de 1 de abril se faltarem as datas
- [ ] Ligações e destaque na época das matrículas

### FF-22 · Habitação: confirmar a lei em vigor
`verificar` · **M** · Depende de: nada · [PLANO_HABITACAO F0](PLANO_HABITACAO.md)
Obrigatória: a lei do arrendamento está a ser revista.
- [ ] Estado da Proposta de Lei 104/XVII e do apoio à renda (PAER)
- [ ] Concursos municipais, protocolo com a DECO e Julgado de Paz

### FF-23 · Página de habitação
`conteúdo` + `código` · **M** · Depende de: FF-03, FF-22 · [PLANO_HABITACAO F1, F2 e F4](PLANO_HABITACAO.md)
- [ ] Direitos, apoios, habitação municipal, onde pedir ajuda e o que está a mudar
- [ ] Mover a secção das burlas, mantendo a âncora antiga
- [ ] Valores em `habitacao.json`; concursos desaparecem quando fecham
- [ ] Erro no `npm run check` se faltar o coeficiente do ano seguinte depois de 1 de novembro

### FF-24 · Calculadora do aumento de renda
`código` · **B** · Depende de: FF-23 · [PLANO_HABITACAO F3](PLANO_HABITACAO.md)
- [ ] 500 € com o coeficiente de 2027 dá 512,80 €
- [ ] Explica que é o máximo legal; não guarda nem envia dados

---

## Etapa 3 — Mover-se em Faro (mai–jul 2027)

### FF-25 · Horário dos barcos de 2027
`verificar` · **B** · Depende de: publicação pela Câmara · **Prazo: antes de 1 de maio** · [VERIFICACAO_DADOS](VERIFICACAO_DADOS.md)
- [ ] Procurar o PDF de 2027 a partir de fevereiro
- [ ] Atualizar `barcos.json` (horários, preços, ano) e os testes, que assumem 2026
- [ ] Enquanto não sair, confirmar que o aviso de horário antigo aparece a partir de 1 de janeiro

### FF-26 · Transportes de dia
`conteúdo` · **B** · Depende de: nada
`transportes.html` só trata da noite.
- [x] Linhas urbanas, comboios, autocarros regionais e ligações a Montenegro, Gambelas e Estoi
- [x] Sem horários próprios até FF-29; só links oficiais
- [x] Rever os telefones da CP e da Rede Expressos em `problemas-frequentes.html` (CP corrigido; Rede Expressos sem telefone confirmado, fica o link; Próximo corrigido para 289 899 760)

### FF-27 · Autocarros: converter os horários oficiais
`código` · **M** · Depende de: nada (publicar depende de FF-06) · [PLANO_AUTOCARROS_GTFS F1](PLANO_AUTOCARROS_GTFS.md)
- [ ] `npm run gtfs:update` gera `autocarros.json`, com testes
- [ ] Erro se os horários expiraram; aviso a 60 dias

### FF-28 · Autocarros: calcular as próximas partidas
`código` · **M** · Depende de: FF-27 · [PLANO_AUTOCARROS_GTFS F2](PLANO_AUTOCARROS_GTFS.md)
- [ ] Feriados, verão, período escolar e partidas depois da meia-noite, com testes
- [ ] Horários expirados não aparecem

### FF-29 · Página de autocarros
`código` + `conteúdo` · **A** · Depende de: FF-06, FF-28 · [PLANO_AUTOCARROS_GTFS F3](PLANO_AUTOCARROS_GTFS.md)
- [ ] Próximo e último autocarro por paragem, e tabela por linha
- [ ] Aviso fixo: horários planeados, não em tempo real

### FF-30 · "Próximo autocarro" nas outras páginas
`código` · **B** · Depende de: FF-29 · [PLANO_AUTOCARROS_GTFS F4](PLANO_AUTOCARROS_GTFS.md)
- [ ] Aeroporto, praias e transportes; estudantes quando FF-32 existir

### FF-31 · Mapa: novas camadas e todo o concelho
`código` · **M** · Depende de: nada · [LACUNAS 7.10](LACUNAS_DEZEMBRO_2026.md), [PLANO_FAMILIAS F2](PLANO_FAMILIAS.md)
- [ ] Contar primeiro os dados OSM de cada camada; as quase vazias não entram
- [ ] Candidatas: parques infantis, casas de banho, bebedouros, escolas, paragens, ecopontos, bibliotecas, desporto, desfibrilhadores, correios, carregadores elétricos
- [ ] Alargar o raio de 6 km ou usar o limite do concelho, sem sobrecarregar o Overpass
- [ ] Lista em texto dos resultados, para leitores de ecrã

### FF-32 · Página "Estudar em Faro"
`verificar` + `conteúdo` · **M** · Depende de: nada · **Prazo: antes de julho** · [PLANO_ESTUDANTES F0–F1](PLANO_ESTUDANTES.md)
- [ ] Confirmar residências, cantinas, contactos e passe gratuito
  - Confirmado na UAlg: residências, preços 2026/27, cantinas, refeição social, contactos
  - Falta: passe gratuito até 23 anos na Próximo (a página manda perguntar), ESN Algarve, Santa Casa e Pousada da Juventude
- [ ] Inglês revisto: é critério para fechar
- [x] Ligar ao que já existe, sem copiar

### FF-33 · Estudantes: valores, datas e ligações
`código` · **B** · Depende de: FF-03, FF-32 · [PLANO_ESTUDANTES F2–F3](PLANO_ESTUDANTES.md)
- [ ] Valores por confirmar não aparecem; datas passadas desaparecem
- [ ] Aviso quando o ano letivo acaba; destaque em setembro

---

## Etapa 4 — Página inicial e vida local (set 2027)

### FF-34 · Página inicial por necessidade
`código` + `conteúdo` · **M** · Depende de: FF-10, FF-13, FF-23
- [ ] Atalhos: preciso de ajuda, reportar um problema, encontrar serviços, habitação, o que fazer hoje
- [ ] Só atalhos para o que já funciona
- [ ] Manter 112, SNS 24 e farmácias no topo

### FF-35 · Assistente para reportar problemas por email
`código` · **M** · Depende de: resposta de FF-08
Só se justifica se a Faro Resolve não servir.
- [ ] Categoria, local e descrição geram um email para a entidade certa; quem envia é o cidadão
- [ ] Alternativa "copiar texto" para quem não tem programa de email
- [ ] Não guarda dados nem promete acompanhamento

### FF-36 · Idosos, animais e saúde: preencher falhas
`verificar` + `conteúdo` · **M** · Depende de: FF-04 · [LACUNAS 7.8](LACUNAS_DEZEMBRO_2026.md)
Resolve a parte informativa da issue #86.
- [x] Idosos: centros de dia, refeições ao domicílio, cuidadores informais (`idosos.html#apoio-domiciliario`, `#cuidadores`)
- [x] Animais: centro de recolha, adoção, animal perdido, urgência 24 h (`viver-em-faro.html#animais`; FindMyPet sem link, em baixo)
- [x] Saúde: saúde mental, cuidados continuados, apoio domiciliário (`saude.html#saude-mental`)
- [ ] Contactos no formato que FF-04 decidir (feito em texto + `tel:`, com fonte e data em [VERIFICACAO_DADOS](VERIFICACAO_DADOS.md))

### FF-37 · Vida na cidade: participação, pragas, piscinas e serviços digitais
`verificar` + `conteúdo` · **B** · Depende de: nada · [LACUNAS 7.9, 7.11 e 7.12](LACUNAS_DEZEMBRO_2026.md)
Resolve o que falta da issue #31.
- [x] Orçamento participativo, reuniões públicas, voto de estrangeiros e contactos das juntas de freguesia (`viver-em-faro.html#participar`)
- [x] A quem comunicar pragas e maus cheiros (`problemas-frequentes.html#pragas`)
- [x] Estado das piscinas municipais (`lazer.html#piscinas`). Rever quando a Assembleia Municipal votar a concessão
- [x] O que se pode tratar online: Finanças, SNS 24, IMT (`viver-em-faro.html#online`)

### FF-38 · Roteiros e passeios de um dia
`conteúdo` · **M** · Depende de: FF-05 · [PLANO_TRAFEGO B1–B2](PLANO_TRAFEGO.md)
- [ ] Faro num dia, num fim de semana e com crianças; Olhão, Tavira e Loulé
- [ ] Confirmar no Search Console que há procura

### FF-39 · Feriados, mercado e agenda
`conteúdo` + `código` · **M** · Depende de: decisão sobre quem mantém a agenda · [PLANO_TRAFEGO B3–B5](PLANO_TRAFEGO.md)
- [ ] Feriados com o que abre e fecha; horário do mercado municipal
- [ ] **Agenda só se houver quem a atualize todas as semanas**: `eventos.json` com fonte, filtros e eventos passados escondidos

---

## Etapa 5 — Participação (a partir de out 2027)

### FF-40 · Verificação automática das fontes
`código` · **M** · Depende de: nada (pode ser antecipada) · [PLANO_BACKEND fase 1](PLANO_BACKEND.md)
Responde à issue #120. O PR #121, fechado sem merge, pode servir de ponto de partida.
- [ ] Workflow semanal compara os dados com o OpenStreetMap e o PDF dos barcos
- [ ] Mantém uma única issue com as diferenças; não altera os dados sozinho

### FF-41 · Formulário de sugestões
`código` · **M** · Depende de: conta Cloudflare · [PLANO_BACKEND fase 2](PLANO_BACKEND.md)
- [ ] Confirmar que o Turnstile funciona sem o DNS na Cloudflare e aprovar o prazo de 12 meses
- [ ] Email opcional, sem guardar IP; o conteúdo nunca vai para o GitHub
- [ ] Política de privacidade publicada antes do formulário
- [ ] Se o serviço falhar, aparece o email de contacto

### FF-42 · Notificações com a app fechada: envio
`código` · **M** · Depende de: FF-41 · [PLANO_BACKEND fase 3](PLANO_BACKEND.md)
- [ ] Guardar e apagar subscrições; só endpoints de serviços push conhecidos
- [ ] Envia avisos laranja e vermelhos e alertas marcados; cada um só uma vez

### FF-43 · Notificações com a app fechada: no site
`código` · **M** · Depende de: FF-42 · [PLANO_BACKEND fase 3](PLANO_BACKEND.md)
Cobre a issue #73 para avisos; eventos só depois da agenda.
- [ ] O sino subscreve e cancela; sem notificações repetidas
- [ ] Testado em Android e em iPhone com a app instalada
- [ ] Texto claro: não substitui os avisos oficiais de emergência

---

## Contínuo

### FF-44 · Partilha e dados para motores de busca
`código` · **M** · Depende de: FF-05 · [PLANO_TRAFEGO A2, A3 e C1](PLANO_TRAFEGO.md)
- [ ] Botão "Partilhar", ou "Copiar link" quando não há partilha nativa
- [ ] Imagem de partilha por página principal, em PT e EN
- [ ] Dados estruturados (JSON-LD) verdadeiros e validados

### FF-45 · Cartaz com QR e widget dos barcos
`código` · **M** · Depende de: FF-25 e contacto com alojamentos · [PLANO_TRAFEGO C2–C3](PLANO_TRAFEGO.md)
Substitui a issue #89.
- [ ] Cartaz para imprimir, com QR gerado sem serviço externo
- [ ] Widget "próximo barco" para outros sites

### FF-46 · GitHub Sponsors
`código` · **B** · Depende de: perfil aprovado · [PLANO_GITHUB_SPONSORS](PLANO_GITHUB_SPONSORS.md)
- [ ] Aplicar só quando o link deixar de dar 404

### FF-47 · Apoios institucionais
`decisão` · **M** · Depende de: FF-07 com 1 a 2 meses de dados · [PLANO_APOIOS_INSTITUCIONAIS](PLANO_APOIOS_INSTITUCIONAIS.md)
- [ ] Dossier de uma página e escolha das entidades
- [ ] Acordo escrito de que o apoio não dá controlo editorial

### FF-48 · Acessibilidade: passar a WCAG 2.2 AA
`código` · **M** · Depende de: nada; repetir no fim de cada etapa · [FEATURES 1.3](FEATURES_RECOMENDADAS.md)
- [ ] Auditoria página a página, com leitor de ecrã real
- [ ] Atualizar a declaração com o resultado verdadeiro

### FF-49 · Testes no browser e lista offline automática
`código` · **M** · Depende de: nada · [FEATURES 4.1 e 4.3](FEATURES_RECOMENDADAS.md)
Vale mais se for feita antes da etapa 2, porque cada página nova mexe à mão em `sw.js`.
- [ ] Testes de mapa, pesquisa, favoritos e modo offline
- [ ] Lista de páginas do `sw.js` gerada a partir de `scripts/pages.mjs`

---

## Ideias sem issue

Sem data: calendário de recolha de lixo por zona (falta fonte de dados) e simulador de custo de vida
([FEATURES 2.2 e 2.4](FEATURES_RECOMENDADAS.md)); página própria de estacionamento e versão para alojamentos
([PLANO_TRAFEGO B6](PLANO_TRAFEGO.md), [MONETIZACAO 6](MONETIZACAO.md)); fases opcionais dos planos.

## Issues abertas no GitHub: o que fazer

| Issue | Sugestão | Porquê |
|---|---|---|
| #19 Contactos rápidos | Manter até FF-13 | A página de emergências resolve |
| #30 Vida prática | Fechar | Checklist e custos já existem em `viver-em-faro.html` |
| #31 Utilidade pública | Manter até FF-37 | Os avisos já existem; faltam os serviços digitais |
| #36 AdSense | Fechar | Contradiz "sem publicidade" ([MONETIZACAO](MONETIZACAO.md)) |
| #37 Parceiros | Manter, sem data | Só com regras claras ([MONETIZACAO](MONETIZACAO.md)) |
| #71 Previsão do tempo | Fechar | Feito (Open-Meteo) |
| #72 Avaliações de locais | Fechar | Exige contas e moderação |
| #73 Push para eventos | Manter até FF-43 | |
| #86 Animais | Manter até FF-36 | Só a parte informativa; anúncios com fotos exigem moderação |
| #87 Notícias | Fechar | Trabalho editorial diário; os alertas cobrem o essencial |
| #88 Gamificação | Fechar | Não resolve uma necessidade concreta |
| #89 QR turísticos | Substituir por FF-45 | |
| #90 Supabase | Substituir por FF-41 | Escolhida a Cloudflare D1 |
| #91 Rádio | Fechar | Fora da missão; direitos de autor |
| #120 Dados automáticos | Substituir por FF-40 | |
