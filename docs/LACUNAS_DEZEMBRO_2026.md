# Lacunas por Cobrir — Pesquisa de dezembro 2026

Segunda ronda de pesquisa sobre o que os residentes e visitantes de Faro precisam e o site ainda não
oferece. Continua a secção 6 de [FEATURES_RECOMENDADAS.md](FEATURES_RECOMENDADAS.md), em que as lacunas
6.1 a 6.11 já estão implementadas. Este documento é a base para fazer, depois, um plano de implementação
por item.

Fontes: notícias regionais (Postal do Algarve, Barlavento, Observador, RR), Portal da Queixa, fóruns de
expats (Expat Exchange, AngloINFO), MobilityData/Transitland e fontes oficiais (APA, gov.pt, Segurança
Social, DECO). **Confirmar sempre os dados em fonte oficial antes de publicar.** Várias notícias não têm
data clara.

## Como ler cada item

- **Problema**: porque é que é preciso, com as fontes.
- **O que já existe**: o que se reaproveita no projeto.
- **Proposta**: conteúdo e funcionalidade, sempre 100% estático.
- **Fontes de dados**: de onde vem a informação e como se atualiza.
- **Esforço**: Baixo / Médio / Alto.
- **Questões em aberto**: o que é preciso decidir ou verificar antes de planear.

Todos os itens seguem a checklist de nova página/secção (ver [.claude/CLAUDE.md](../.claude/CLAUDE.md)):
`htmlPages`, `navigation.html`, `sitemap.xml` (PT + `/en/`), `hreflang`, `sw.js` + `CACHE_VERSION`,
chaves `meta.<slug>.*`, traduções PT **e** EN reais e `npm run check`.

## Resumo e prioridades

| # | Lacuna | Tipo | Esforço | Prioridade |
|---|--------|------|---------|------------|
| 7.1 | Horários de autocarros (GTFS Próximo) | Dados + UI | Alto | Alta |
| 7.2 | Preparação para emergências (cheias, calor, incêndio, sismo/tsunami) | Nova página | Médio | Alta |
| 7.3 | Água e seca | Secção | Baixo | Alta |
| 7.4 | Habitação: apoios e direitos do inquilino | Secção | Baixo–Médio | Alta |
| 7.5 | Estudantes (UAlg) | Nova página | Médio | Média |
| 7.6 | Famílias com crianças (creche, escolas) | Nova página | Médio | Média |
| 7.7 | Apoio social e direitos | Nova página | Médio | Média |
| 7.8 | Animais: o que falta | Secção | Baixo | Média |
| 7.9 | Piscinas municipais fechadas | Aviso | Baixo | Baixa |
| 7.10 | Serviços práticos no mapa (OSM) | Camadas do mapa | Baixo–Médio | Baixa |
| 7.11 | Participação cívica | Secção | Baixo | Baixa |
| 7.12 | Pragas, mosquitos e maus cheiros | Secção | Baixo | Baixa |

Ordem sugerida: **7.1 e 7.2** primeiro (é informação que as pessoas não encontram facilmente noutro
lado), depois **7.3 e 7.4** (são rápidas e tocam nos temas mais noticiados de 2026). O resto vem a
seguir.

---

## 7.1 Horários de autocarros a partir do GTFS da Próximo

**Problema.** A [transportes.html](../transportes.html) remete para o site e a app da Próximo. A lacuna
6.4 concluiu que "não há horário oficial estável publicado da linha 16", mas a Próximo publica um feed
**GTFS** (14 linhas, período de serviço indicado até 11 de dezembro de 2026, relatório de qualidade de
abril de 2026). Há queixas públicas de que os autocarros não cumprem o horário da app.

**O que já existe.** `transportes.html`, `chegar-a-faro.html` (linhas 14/16), `praias.html` (autocarros
para a Praia de Faro), `src/data/barcos.js` (padrão "próximo barco / último regresso" reaproveitável),
`assets/data/*.json` com precache no `sw.js`.

**Proposta.**
- Script `scripts/build-gtfs.mjs` (corre manualmente ou no CI) que descarrega o GTFS e gera
  `assets/data/autocarros.json`, compacto e só com linhas, paragens e partidas por tipo de dia.
- Página ou secção "Próximo autocarro": escolher a linha e a paragem (ou "paragens perto de mim" com
  geolocalização opcional) e ver as próximas partidas e a última do dia. Funciona offline.
- Atalhos diretos: aeroporto ⇄ centro (16), centro ⇄ Praia de Faro (14/16), centro ⇄ Gambelas (UAlg).
- Aviso claro de que são **horários planeados**, não a posição em tempo real, com link para a app da
  Próximo para o tempo real.
- Paragens como camada no [mapa.html](../mapa.html).

**Fontes de dados.** [MobilityData: Próximo GTFS](https://mobilitydatabase.org/feeds/gtfs/tld-4321),
[Transitland: Faro](https://www.transit.land/places/Portugal/Faro).

**Esforço.** Alto, por causa do parsing do GTFS, de calendários/feriados, do tamanho do JSON e da UI.

**Plano de implementação:** [PLANO_AUTOCARROS_GTFS.md](PLANO_AUTOCARROS_GTFS.md). O feed foi
verificado a 1/12/2026: versão de 14/09/2026, válida até 31/12/2027 e sem erros de validação. A licença
continua por confirmar.

---

## 7.2 Preparação para emergências

**Problema.** Faro é o concelho do Algarve com mais ocorrências em chuva intensa. Em julho de 2026 a
depressão Cláudia voltou a alagar a Baixa: "ruas que costumam inundar sempre". Os pontos críticos estão
identificados (Largo de São Francisco, Av. da República, Rua de São Luís). A Câmara avalia um projeto de
5 M€ para resolver as cheias. "Proteção civil" não aparece em nenhuma página do site. Há também risco de
incêndio rural (serra em Santa Bárbara de Nexe e Estoi), ondas de calor e risco sísmico/tsunami (o
terramoto de 1755 está referido na `historia-faro.html`).

**O que já existe.** `src/data/avisos-ipma.js` (avisos amarelo+ em todas as páginas), a secção "Calor
Extremo" em `idosos.html`, `saude-onde-ir-agora.html` e `problemas-frequentes.html`.

**Proposta.** Nova página `emergencias.html` (ou `preparacao-emergencias.html`):
- Avisos IPMA ativos no topo (reutilizar o módulo).
- **Cheias**: ruas a evitar, não descer a garagens, onde comunicar (Proteção Civil municipal, FAGAR,
  bombeiros) e o que fazer a seguir (seguro, fotos).
- **Calor**: resumo com ligação para `idosos.html`, abrigos climatizados ou locais frescos se existirem.
- **Incêndio rural**: período crítico, proibição de queimadas, limpeza de terrenos, número SOS Ambiente.
- **Sismo e tsunami**: o que fazer durante e depois, rotas de evacuação da Ilha de Faro/Praia de Faro.
- **Kit de emergência** em checklist (reaproveitar `src/ui/checklist.js` com progresso local).
- Contactos: 112, Proteção Civil municipal, bombeiros, linha SOS Ambiente e Território.
- Opcional: os avisos IPMA vermelhos ligam para esta página.

**Fontes de dados.** ANEPC (prociv.gov.pt), Serviço Municipal de Proteção Civil de Faro, IPMA, notícias
sobre os pontos críticos ([Postal](https://postal.pt/algarve/depressao-claudia-alaga-ruas-de-faro-e-provoca-quedas-de-arvores-no-algarve/),
[projeto 5 M€](https://postal.pt/algarve/pina-avalia-projeto-de-5-milhoes-para-resolver-inundacoes-na-baixa-de-faro/)).

**Esforço.** Médio, quase todo de conteúdo. O código é sobretudo reaproveitado.

**Plano de implementação:** [PLANO_EMERGENCIAS.md](PLANO_EMERGENCIAS.md). O IPMA tem uma API aberta de
risco de incêndio por concelho (Faro = `0805`). Continuam por confirmar o contacto do SMPC, o PMEPC e a
sinalética de tsunami.

---

## 7.3 Água e seca

**Problema.** A `ambiente.html` não fala de água. A região viveu 12 anos seguidos de seca hidrológica
até 2024, houve restrições de consumo em 2024–2025 e, em maio de 2026, a APA levantou a restrição a
novas captações, **exceto na Campina de Faro (subsistema de Vale de Lobo)**. O preço da água voltou a
subir em 2026 e as perdas na rede são muito criticadas.

**O que já existe.** `ambiente.html` (reciclagem, FAGAR, monstros) e `problemas-frequentes.html`.

**Proposta.** Secção "Água" em `ambiente.html`:
- Estado atual das restrições (com data e fonte; atualizar à mão).
- Dicas de poupança em casa e no jardim.
- Comunicar roturas e falta de água à FAGAR (telefone/online), com ligação a partir de
  `problemas-frequentes.html`.
- Tarifa social da água: quem tem direito e como pedir.
- A água da torneira é potável em Faro? (pergunta frequente de visitantes)

**Fontes de dados.** APA/ARH Algarve, FAGAR, ERSAR (qualidade da água por concelho),
[edital APA maio 2026](https://cm-castromarim.pt/site/sites/cm-castromarim.pt/files/avisos/edital_n-000069-arhalg_drhi.pdf).

**Esforço.** Baixo.

**Plano de implementação:** [PLANO_AGUA.md](PLANO_AGUA.md): secção em `ambiente.html` mais um
`agua.json` mantido à mão. Os contactos da FAGAR já existem no site, mas estão espalhados.

---

## 7.4 Habitação: apoios e direitos do inquilino

**Problema.** É o tema mais noticiado de Faro em 2026: manifestações em novembro (movimento Porta a
Porta) e discussão da Estratégia Local de Habitação. A lacuna 6.7 cobriu as burlas no arrendamento e o
Porta 65 Jovem/65+, mas falta o resto.

**O que já existe.** Secção "Arrendar Casa sem Burlas" em `viver-em-faro.html`.

**Proposta.** Alargar a secção ou criar uma subpágina:
- Outros apoios: apoio extraordinário à renda, habitação municipal e renda acessível da Câmara,
  Estratégia Local de Habitação (o que é e como acompanhar).
- Direitos do inquilino: caução máxima, aumentos de renda, prazos de denúncia do contrato, obras,
  despejo.
- Onde pedir ajuda: DECO, Associação de Inquilinos, apoio jurídico gratuito (Ordem dos Advogados /
  Segurança Social), Julgados de Paz.

**Fontes de dados.** Portal da Habitação, gov.pt, Câmara Municipal de Faro, DECO.

**Esforço.** Baixo–Médio.

**Plano de implementação:** [PLANO_HABITACAO.md](PLANO_HABITACAO.md). Atenção: a lei do arrendamento
está a ser revista (PL 104/XVII) e o PAER vai ser substituído, por isso os valores ficam num JSON com data
e há um bloco "o que está a mudar".

---

## 7.5 Estudantes (Universidade do Algarve)

**Problema.** Faro é uma cidade universitária e o site não tem nada para estudantes. O reitor da UAlg
diz que o preço do alojamento é o principal travão à entrada de alunos. Um quarto custa em média ~339 €.
A UAlg está a abrir 298 camas novas (Gambelas e Penha) em 2026/27.

**O que já existe.** Coworking e cafés de estudo (`oque-fazer-hoje.html`, mapa), checklist de novo
residente e o aviso de burlas no arrendamento.

**Proposta.** Nova página `estudantes.html`:
- Alojamento: residências da UAlg, residência feminina da Santa Casa, pousada da juventude, preços de
  referência e ligação para a secção de burlas.
- Chegar aos campi: autocarros para Gambelas e Penha (ligar a 7.1), ciclovias.
- Passes e descontos: passe sub-23 / estudante, cartão jovem.
- Cantinas e refeições baratas, bibliotecas, sítios para estudar.
- Bolsas (DGES) e serviços de ação social da UAlg.
- Estudantes Erasmus/internacionais: atalho para a checklist (NIF, registo UE).

**Fontes de dados.** UAlg / SASUAlg, DGES, Próximo, notícias
([Observador](https://observador.pt/2026/07/27/universidade-do-algarve-abre-298-novas-camas-em-residencias-universitarias-no-proximo-ano-letivo/),
[Postal: preço dos quartos](https://postal.pt/economia/quartos-para-estudantes-custam-em-media-339-euros-em-faro/)).

**Esforço.** Médio.

**Plano de implementação:** [PLANO_ESTUDANTES.md](PLANO_ESTUDANTES.md). O GTFS confirma as linhas
para os campi: Gambelas 18/19, Penha 3/18, e a 17 no verão.

---

## 7.6 Famílias com crianças

**Problema.** "Creche" não aparece em nenhuma página. Há creche gratuita para crianças nascidas a partir
de 1 de setembro de 2021 (candidatura na Segurança Social), falta de vagas no pré-escolar (pais em
protesto na Câmara) e matrículas online no Portal das Matrículas, por agrupamento da área de residência.

**O que já existe.** Parques infantis e Centro Ciência Viva (`oque-fazer-hoje.html`), o passo de
inscrição no centro de saúde na checklist.

**Proposta.** Nova página `familias.html`:
- Creche gratuita: quem tem direito, como procurar vagas e como se candidatar.
- Pré-escolar e escola: Portal das Matrículas, calendário, agrupamentos de escolas de Faro por zona.
- Abono de família e outros apoios (Segurança Social).
- Saúde infantil: pediatria no hospital, vacinação, SNS 24.
- Tempos livres: parques infantis (camada no mapa `leisure=playground`), bibliotecas, ATL e campos de
  férias.
- Opcional: na checklist, um perfil "com filhos" que acrescenta passos.

**Fontes de dados.** gov.pt (guia "Ter uma criança"), Segurança Social, Portal das Matrículas, DGEstE,
Câmara (educação), [DECO: creches gratuitas](https://www.deco.proteste.pt/familia-consumo/bebes-criancas/noticias/creches-gratuitas-tudo-precisa-saber).

**Esforço.** Médio.

**Plano de implementação:** [PLANO_FAMILIAS.md](PLANO_FAMILIAS.md). Há 5 agrupamentos confirmados e
não há dados abertos das áreas de influência. A inscrição na Creche Feliz é só pela SS Direta desde abril
de 2026. Há 57 parques infantis no OSM.

---

## 7.7 Apoio social e direitos

**Problema.** Não há nada sobre emprego (IEFP), apoio alimentar, pessoas sem-abrigo, linhas LGBT+,
voluntariado nem apoio jurídico gratuito. A APAV está só em `problemas-frequentes.html`. O apoio social
está apenas em `idosos.html` e é pensado para seniores.

**O que já existe.** `idosos.html` (Segurança Social, Santa Casa, Ação Social da Câmara) e
`problemas-frequentes.html` (APAV).

**Proposta.** Nova página `apoio-social.html` organizada por situação ("Preciso de..."):
- Emprego e formação: IEFP Faro, Garantia Jovem.
- Alimentação: Banco Alimentar do Algarve, cantinas sociais, Santa Casa.
- Sem-abrigo: equipas de rua, linha da Segurança Social 144.
- Violência doméstica: APAV, 116 006, linha SOS (mover ou duplicar a partir de problemas-frequentes).
- Saúde mental: SNS 24 opção 4, linhas de apoio.
- LGBT+ e imigrantes: associações locais, CLAIM/AIMA.
- Apoio jurídico gratuito e voluntariado.

**Fontes de dados.** Segurança Social, Carta Social, IEFP, Câmara (Ação Social), instituições locais.

**Esforço.** Médio, sobretudo pela verificação de contactos.

**Plano de implementação:** [PLANO_APOIO_SOCIAL.md](PLANO_APOIO_SOCIAL.md): página organizada por
situação, com botão "Sair rápido", data de verificação por bloco e validação dos `tel:` em todo o site.

---

## 7.8 Animais de estimação: o que falta

**Problema.** A lacuna 6.10 cobriu o microchip/SIAC, os veterinários e os parques para cães no mapa,
e as regras das praias. Falta o centro de recolha oficial, a adoção e a urgência 24 h.

**Proposta.** Completar a secção "Animais de Estimação" em `viver-em-faro.html`:
- Centro de Recolha Oficial (canil/gatil municipal): contacto, adoção, animal perdido ou encontrado.
- Veterinário de urgência 24 h na região.
- Praias que aceitam cães (lista com fonte).

**Esforço.** Baixo.

---

## 7.9 Piscinas municipais fechadas

**Problema.** As piscinas municipais de Faro fecharam em agosto de 2025 por pelo menos 18 meses (a
reabertura prevista é por volta de fevereiro de 2027).

**Proposta.** Aviso em `lazer.html` / `oque-fazer-hoje.html` com alternativas (piscinas privadas,
ginásios, concelhos vizinhos). Pode entrar em `assets/data/alertas.json` com data de fim.

**Esforço.** Baixo. **Questão em aberto:** confirmar o estado atual e a data de reabertura.

---

## 7.10 Serviços práticos no mapa (OpenStreetMap)

**Problema.** O mapa já tem coworking, estacionamento para pessoas com deficiência, casas de banho
acessíveis, veterinários e parques para cães. Faltam serviços do dia a dia.

**Proposta.** Novas camadas via Overpass, com o mesmo padrão de `src/data/mapa.js`:
- CTT: `amenity=post_office`
- Todas as casas de banho públicas: `amenity=toilets`
- Desfibrilhadores (DAE): `emergency=defibrillator`
- Carregamento de veículos elétricos: `amenity=charging_station`
- Bebedouros: `amenity=drinking_water`
- Parques infantis: `leisure=playground` (liga a 7.6)
- Multibanco: `amenity=atm`

**Esforço.** Baixo–Médio. **Questão em aberto:** qualidade e cobertura do OSM em Faro para cada tag;
verificar antes de cada camada.

---

## 7.11 Participação cívica

**Proposta.** Secção em `viver-em-faro.html`:
- Orçamento Participativo de Faro (60 mil €): como propor e votar.
- Recenseamento eleitoral de estrangeiros (cidadãos da UE e de alguns outros países podem votar nas
  autárquicas).
- Reuniões públicas da Câmara e da Assembleia Municipal; juntas de freguesia.

**Fontes de dados.** [Postal: Orçamento Participativo](https://postal.pt/algarve/faro-disponibiliza-60-mil-euros-para-projetos-do-orcamento-participativo-e-promove-novos-encontros/),
CNE, Câmara.

**Esforço.** Baixo.

---

## 7.12 Pragas, mosquitos e maus cheiros

**Problema.** A própria Câmara refere "maus cheiros e infestações que ocorrem com frequência", ligados à
rede de esgotos que não é separativa.

**Proposta.** Entrada em `problemas-frequentes.html`: a quem comunicar (FAGAR para esgotos, Câmara /
Delegado de Saúde para pragas), dicas de prevenção de mosquitos.

**Fontes de dados.** [Postal: plano contra inundações](https://postal.pt/algarve/municipio-de-faro-avanca-com-plano-para-reduzir-inundacoes-na-cidade/).

**Esforço.** Baixo.

---

## Notas sobre fontes de dados

- **Não há portal de dados abertos nem API de agenda cultural da Câmara de Faro** (ao contrário de
  Lisboa). A agenda continua a ser curada à mão.
- As fontes abertas com mais valor para o esforço são o **GTFS da Próximo** (7.1) e o
  **OpenStreetMap/Overpass** (7.10). O IPMA já está integrado.
- Informação que muda (restrições de água, valores de apoios, estado das piscinas) deve ter sempre
  **data de verificação** visível e, se possível, viver em JSON em `assets/data/` para ser fácil de
  atualizar. Registar a verificação em [VERIFICACAO_DADOS.md](VERIFICACAO_DADOS.md).
