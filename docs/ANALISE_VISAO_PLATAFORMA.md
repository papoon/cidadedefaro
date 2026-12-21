# Análise: visão "plataforma de utilidade pública" vs. site atual

Estado: **análise** (21 dezembro 2026). Nada implementado.

## Resumo

- **O site já é um bom guia, mas fala mais a visitantes e recém-chegados do que a quem precisa de apoio.** As maiores
  falhas são apoio social, famílias, emprego e habitação. As quatro já têm plano em `docs/` (emprego só em parte).
- **A melhoria mais barata e com mais efeito é a pesquisa**: hoje não encontra várias páginas nem ignora acentos.
- **Cerca de metade da visão não precisa de backend.** Só precisam dele os formulários, a moderação e as votações.
- **O limite real é manter os dados e moderar**, não o código. 90 dias para as cinco áreas não é realista para um
  projeto voluntário sem primeiro resolver quem verifica e quem modera.

Legenda: ✅ existe · 🟡 existe, a melhorar · 📄 não existe, há plano · ❌ não existe nem está planeado

## 1. As cinco áreas principais

### A. Faro Ajuda

| Tema | Estado | O que falta |
|---|---|---|
| Habitação | 🟡📄 | Só há burlas no arrendamento e Porta 65. Faltam apoios, direitos e habitação municipal: [PLANO_HABITACAO](PLANO_HABITACAO.md) |
| Saúde | 🟡 | Faltam saúde mental, cuidados continuados, apoio domiciliário e clínicas. As 13 farmácias não têm horário |
| Apoio social | 📄 | Apoio alimentar, IPSS, sem-abrigo: [PLANO_APOIO_SOCIAL](PLANO_APOIO_SOCIAL.md) |
| Idosos | 🟡 | `idosos.html` remete para a Carta Social. Faltam centros de dia concretos, refeições ao domicílio e cuidadores informais |
| Educação e famílias | 📄 | "Creche" não aparece no site: [PLANO_FAMILIAS](PLANO_FAMILIAS.md), [PLANO_ESTUDANTES](PLANO_ESTUDANTES.md) |
| Emprego e formação | 📄 | Só há um bloco previsto em [PLANO_APOIO_SOCIAL](PLANO_APOIO_SOCIAL.md). Não criar bolsa de emprego: ligar ao IEFP |
| Serviços públicos | 🟡 | Contactos espalhados por várias páginas. Faltam as juntas de freguesia, uma a uma |
| Animais | 🟡 | Faltam adoção, animais perdidos e centro de recolha (lacuna 7.8) |
| **Ficha única de serviço** | ❌ | Os contactos estão no HTML. Não há formato comum com condições, documentos, fonte e **data de verificação** |
| **"Não sei onde pedir ajuda"** | ❌ | Ver recomendação 3 |

### B. Faro Reporta ❌

`problemas-frequentes.html` explica a quem ligar, mas não permite reportar nada.

**Já existe a [Faro Resolve](https://resolve.faroemacao.pt)**, da associação juvenil Faro em Ação, lançada em
[abril de 2026](https://postal.pt/algarve/nova-aplicacao-permite-reportar-problemas-em-faro/): reporte, validação por
voluntários, envio às entidades e acompanhamento do estado. É quase exatamente esta secção da visão, e o nosso site não
a refere. Não é da Câmara. Falta confirmar se está ativa e que entidades respondem. Falta também confirmar se Faro
aderiu à plataforma nacional [A Minha Rua](https://www.gov.pt/servicos/comunicar-ocorrencias-no-espaco-publico-a-minha-rua).

**Recomendação: não construir uma terceira plataforma.** Contactar a associação e propor parceria. Entretanto, criar um
**assistente de reporte**: escolher categoria e local, e o site prepara o email para a entidade certa (Câmara, FAGAR,
E-REDES), que o cidadão envia. Não precisa de backend, não guarda dados e não promete um estado que não controlamos.

### C. Faro Perto 🟡

- **Existe:** farmácias, hospitais, multibancos, supermercados, coworking, WC e estacionamento acessíveis, veterinários, parques caninos.
- **Fáceis de juntar** (`CAMADAS` em `src/data/mapa.js`, dados OpenStreetMap): escolas, creches, paragens, parques infantis,
  jardins, todas as casas de banho, bebedouros, ecopontos, bibliotecas, desporto, desfibrilhadores. Ver a cobertura de cada uma primeiro (lacuna 7.10).
- **A melhorar:** o raio é de 6 km a partir do centro, o que pode deixar de fora parte do concelho (Estoi, Santa Bárbara
  de Nexe, ilhas). Falta pesquisa no mapa e lista em texto, útil também para leitores de ecrã.
- **Sem fonte aberta conhecida:** pontos de recolha de monos e instituições sociais. Exigem levantamento à mão.

### D. Faro Acontece ❌

Há locais e festivais descritos, mas nenhum evento com data nem filtro. Não há API da Câmara.
**Começar pequeno:** `assets/data/eventos.json` com fonte por evento, filtros e eventos passados escondidos. A submissão
por associações vem depois. Só vale a pena com alguém a atualizar todas as semanas: uma agenda vazia é pior do que nenhuma.

### E. A Voz de Faro ❌

Não há sugestões, inquéritos nem votações. **Começar** pelo formulário de sugestões ([PLANO_BACKEND](PLANO_BACKEND.md), fase 2)
e por explicar os canais oficiais: orçamento participativo, reuniões públicas, juntas (lacuna 7.11).
**Adiar as votações:** com poucos votos não são representativas, são fáceis de manipular e podem parecer consulta oficial.

## 2. Outras áreas

| Área | Estado | Nota |
|---|---|---|
| Sénior | 🟡 | Melhorar `idosos.html`; não criar outra página |
| Jovem | 📄 | Começar por estudantes |
| Solidário | 📄 | Voluntariado está previsto em [PLANO_APOIO_SOCIAL](PLANO_APOIO_SOCIAL.md); juntar doações |
| Acessível | 🟡 | Há camadas no mapa. Faltam percursos, rampas e edifícios (levantamento no terreno) |
| Verde | 🟡📄 | Reciclagem, qualidade do ar e calor existem. Faltam água e mapa de ecopontos: [PLANO_AGUA](PLANO_AGUA.md) |
| Habitação / Emprego | 🟡📄 / 📄 | Ver A |
| Transportes | 🟡📄 | `transportes.html` trata só da **noite**. Faltam horários, linhas de dia, comboios e ligações a Estoi: [PLANO_AUTOCARROS_GTFS](PLANO_AUTOCARROS_GTFS.md) |
| Obras e cortes de trânsito | ❌ | Sem fonte aberta conhecida; usar `alertas.json` à mão |
| "Como está Faro?" | ❌ | Possível com dados INE por concelho. Pouca urgência; não classificar freguesias |

## 3. Base técnica e confiança

| Tema | Estado | A melhorar |
|---|---|---|
| **Pesquisa** | 🟡 | Não indexa `idosos`, `saude-onde-ir-agora`, `restaurantes`, `hoteis` nem `historia-faro`; não encontra farmácias ou restaurantes pelo nome; "saude" sem acento não encontra "Saúde"; o índice está só em português |
| Página inicial | 🟡 | 12 cartões por tema e destaque a visitantes. Faltam atalhos por necessidade ("Preciso de ajuda", "Reportar") |
| Datas de verificação | 🟡 | Farmácias, restaurantes e hotéis têm fonte, mas não um campo de data próprio |
| Acessibilidade | 🟡 | O site declara conformidade **parcial** com WCAG **2.1** AA. Falta passar a 2.2 e fazer uma auditoria com leitor de ecrã |
| Bilingue, offline, tema escuro, avisos IPMA, privacidade | ✅ | Manter |
| Contacto com o projeto | 🟡 | Só por email |
| Painel de gestão, permissões, histórico | ❌ | O Git já dá histórico e revisão. Só justifica painel quando houver mais editores ou submissões do público |

## 4. Onde a visão deve mudar

- **Nomes:** usar "Preciso de ajuda" ou "Mapa" no menu. "Faro Ajuda/Perto/Acontece/Reporta" obriga a adivinhar, sobretudo pessoas com pouca experiência digital.
- **Áreas repetidas:** habitação, emprego e idosos aparecem duas vezes na visão (secções 3.A e 4). Uma página por tema chega.
- **Fotografias e localização de cidadãos:** trazem RGPD, moderação e armazenamento. Mais uma razão para a parceria em B.
- **Identidade:** já existe um design system inspirado em Faro. Evoluir, não refazer.
- **Slogan:** "Faro, mais perto de todos." serve a página inicial, desde que os conteúdos de apoio já existam.

## 5. Ordem recomendada

| # | O quê | Backend | Esforço |
|---|---|---|---|
| 1 | **Pesquisa:** todas as páginas e dados, sem acentos, PT/EN (`src/utils/search.js`) | Não | Baixo |
| 2 | **Referir a Faro Resolve** (depois de confirmar que está ativa) e contactar a associação | Não | Baixo |
| 3 | **Apoio social + "Não sei onde pedir ajuda"**: perguntas simples com botões que levam ao serviço certo. Não texto livre nem IA: são situações delicadas e uma resposta errada faz mal | Não | Médio |
| 4 | **Ficha única de serviço** `assets/data/servicos.json`, com fonte e data; alimenta 1, 3 e o mapa. `npm run check` avisa quando a data é antiga | Não | Médio |
| 5 | **Página inicial** com atalhos por necessidade, só para o que já funciona | Não | Baixo |
| 6 | Habitação, famílias, água e emergências (planos prontos) | Não | Médio cada |
| 7 | Camadas do mapa e raio do concelho | Não | Baixo–Médio |
| 8 | Assistente de reporte por email | Não | Médio |
| 9 | Autocarros (falta a licença dos dados) | Não | Alto |
| 10 | Formulário de sugestões | Sim | Médio |
| 11 | Agenda, se houver quem a mantenha | Não no início | Médio + trabalho semanal |

O formato da ficha (4) deve ser decidido antes de escrever o conteúdo de 3.

**Adiar até haver equipa ou parceiros:** votações, painel com permissões, submissões de instituições, "Como está Faro?".

## 6. Decisões em aberto

1. Quem verifica contactos e com que frequência? Sem resposta, o diretório envelhece depressa.
2. Parceria com a Faro em Ação, ou só um link?
3. Há alguém para manter a agenda todas as semanas?
4. As páginas de apoio social devem sair logo em PT e EN? As regras do projeto dizem que sim.
