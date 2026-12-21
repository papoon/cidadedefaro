# Roadmap — Faro Formoso

Estado: **proposta** (21 dezembro 2026). As datas são metas, não compromissos.
Junta num só sítio a ordem de trabalho de todos os documentos em `docs/`. O detalhe de cada tarefa está em
[ISSUES.md](ISSUES.md) (FF-01 a FF-49) e, para os temas grandes, no respetivo `PLANO_*.md`.

## Prioridades

1. **Primeiro quem precisa de ajuda:** apoio social, emergências, água, habitação e famílias.
2. **Primeiro o que não precisa de backend.** O backend só entra na etapa 5.
3. **Nada se publica sem contactos confirmados.** Cada tema começa por uma issue de verificação.
4. **Respeitar os prazos reais:** matrículas em abril, barcos em maio, candidaturas da UAlg em julho.

## Etapas

| Etapa | Meta | O que o público ganha | Issues |
|---|---|---|---|
| **0. Bases** | jan 2027 | Uma pesquisa que encontra as coisas | FF-01 a FF-08 |
| **1. Ajuda essencial** | fev–mar 2027 | "Precisa de ajuda?", emergências e água | FF-09 a FF-18 |
| **2. Casa e família** | abr 2027 | Matrículas e creche, direitos do inquilino, apoios à renda | FF-19 a FF-24 |
| **3. Mover-se em Faro** | mai–jul 2027 | Horários de autocarro e barco, mapa mais completo, guia do estudante | FF-25 a FF-33 |
| **4. Página inicial e vida local** | set 2027 | Atalhos por necessidade, animais, participação, roteiros | FF-34 a FF-39 |
| **5. Participação** | a partir de out 2027 | Formulário de sugestões e notificações reais | FF-40 a FF-43 |
| **Contínuo** | — | Tráfego, financiamento e qualidade técnica | FF-44 a FF-49 |

Se faltar tempo, cortar pela ordem inversa: a etapa 5 e os extras saem primeiro. A etapa 1 não se corta.

## Datas que não dependem de nós

| Quando | O quê | Issue |
|---|---|---|
| 1 jan 2027 | A página das praias passa a avisar que o horário dos barcos é de 2026 (aviso automático, já existe) | FF-25 |
| ~fev 2027 | Reabertura prevista das piscinas municipais, por confirmar | FF-37 |
| abr 2027 | Abrem as matrículas do pré-escolar e do 1.º ano (em 2026 abriram a 22 de abril) | FF-19, FF-20 |
| 1 mai 2027 | Recomeçam os barcos para o Farol, se a época for igual à de 2026 | FF-25 |
| jul 2027 | Candidaturas ao ensino superior | FF-32 |
| Sem data | Nova lei do arrendamento e substituição do apoio à renda (PAER) | FF-22 a FF-24 |
| 1 nov 2027 | Tem de haver coeficiente das rendas para 2028 | FF-23 |
| 31 dez 2027 | Expira o ficheiro de horários da Próximo | FF-27 |

## O que bloqueia o quê

| Bloqueio | Trava | Quem resolve |
|---|---|---|
| Autorização da Próximo para usar os horários | Publicar autocarros (FF-29, FF-30) | Pedido por escrito: FF-06 |
| Decidir o formato dos contactos | Apoio social e tudo o que vem a seguir | FF-04 |
| Verificar contactos, um a um | Cada página nova | Pessoa, não código |
| Conta Cloudflare | Estatísticas (FF-07) e etapa 5 | Responsável do projeto |
| Resposta da Faro em Ação | Reportar problemas (FF-08, FF-35) | Contacto direto |
| 1 a 2 meses de números de tráfego | Pedidos de apoio institucional (FF-47) | FF-07 |

## Decisões tomadas neste roadmap

Os documentos nem sempre coincidiam. Fica assim, salvo decisão em contrário:

- **Contactos:** o [PLANO_APOIO_SOCIAL](PLANO_APOIO_SOCIAL.md) queria datas no HTML e a
  [ANALISE_VISAO_PLATAFORMA](ANALISE_VISAO_PLATAFORMA.md) um JSON. Proposta: **um JSON que o build escreve no HTML**.
  Há uma só fonte e a página continua a funcionar sem JavaScript nem rede.
- **"Não sei onde pedir ajuda"** é o índice "Preciso de…" da página de apoio social. Não são duas ferramentas.
- **Reportar problemas:** ligar à Faro Resolve em vez de criar outra plataforma.
- **Base de dados:** Cloudflare D1 ([PLANO_BACKEND](PLANO_BACKEND.md)), não Supabase (issue #90).
- **Emprego e voluntariado** são secções do apoio social, não páginas novas.
- **Camada de parques infantis:** aparecia em dois planos; faz-se uma vez, em FF-31.

## Fora do roadmap

- **Adiar até haver equipa ou parceiros:** votações, painel de gestão com permissões, submissões por instituições,
  "Como está Faro?", mais línguas, audioguia.
- **Não fazer:** publicidade (contradiz a promessa do site), funcionalidades pagas, avaliações de locais, gamificação, rádio.

## Já feito

Páginas em inglês, avisos do IPMA, tempo, UV e mar, barcos 2026, checklist do novo residente, frases úteis, burlas no
arrendamento, testes e verificação automática no CI. Ver [FEATURES_RECOMENDADAS](FEATURES_RECOMENDADAS.md).

## Como manter

Rever no fim de cada etapa. Ao fechar uma issue, atualizar o estado do `PLANO_*.md` e registar os dados confirmados em
[VERIFICACAO_DADOS](VERIFICACAO_DADOS.md).
