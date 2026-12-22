# Folha de verificação — Faro Formoso (2026-11-21)

Fontes: OSM = OpenStreetMap via Overpass (dump em osm.json/pharm.json); gov.pt; DR = Diário da República; VP = VisitPortugal.

## Contactos públicos (valores canónicos usados no site)
| Entidade | Valor confirmado | Fonte | Antes no site |
|---|---|---|---|
| Hospital de Faro (ULS Algarve) | Rua Leão Penedo, 8000-386 · 289 891 100 · 37.0247,-7.9288 | DR (anúncios ULS Algarve), OSM | nome CHUA; coords no centro |
| Centro de Saúde de Faro | 8009-003; USF Al-Gharb 289 830 393, Farol 289 830 315, Golfinho 289 830 316, Ossónoba 289 830 325 · 37.0274,-7.9374 | OSM | 289 891 000/100, Rua Leão Penedo |
| USF Ria Formosa | Rua de Portugal 57, 8000-010 · 289 880 300 | OSM | Rua Leão Penedo / 289 803 100 |
| USF Ria Formosa – Montenegro | Rua Simão Fonseca Franco, 8005-217 · 289 830 530 | OSM | — |
| "USF Conde de Oeiras" | NÃO EXISTE no OSM → removida | OSM | listada |
| Farmácias de serviço | Linha 1400; farmaciasdeservico.net | rfm.pt, App Store | portaldasfarmacias.pt / farmaciaportugal.pt |
| Câmara Municipal | Largo da Sé 13, 8004-001 · 289 870 870 · geral@cm-faro.pt | OSM, Portal da Queixa | — |
| Loja de Cidadão | Largo Dr. F. Sá Carneiro (Mercado Municipal, piso 1), 8000-151 · 300 003 990 · úteis 8h30-19h30, sáb 8h30-14h | gov.pt (atualizado 17/09/2026) | Rua Brites de Almeida / 289 887 700 |
| Segurança Social | Sede: Rua Pintor Carlos Porfírio 35, 8000-241 (úteis 9h-16h); balcão na Loja; Linha 300 502 502 / 210 545 400 | seg-social.pt | Rua Conselheiro Bivar 42 / 289 891 700; Rua do Repouso |
| Finanças Faro | Mercado Municipal piso 1, 8000-151 · 289 895 100 | diretório ciberforma (não oficial) | Rua João de Deus / 289 870 500 |
| IMT Algarve | Rua Aboim Ascensão 10/14, 8004-025 · 210 488 488 | imt-ip.pt | EN125 / 289 899 230 |
| PSP Faro | Rua da PSP 32 · Comando Distrital 289 078 100 | OSM, Portugal Resident (2025) | 289 899 899 |
| Bombeiros Sapadores | Rua Monsenhor Henrique Ferreira da Silva · 289 888 000 | OSM, Postal | 289 803 550 / 289 895 100 (Finanças!) |
| FAGAR (água/resíduos) | ver secção "Água (FF-17)" no fim | — | Águas do Algarve 707 50 60 50; CMF |
| E-REDES (avarias/iluminação) | 800 506 506 (24h, grátis) | selectra/idealista | EDP Distribuição; 289 870 899 |
| Próximo | 289 899 760 · Terminal Rodoviário, Av. da República 5 | [proximo.pt](https://www.proximo.pt/) (rodapé, 2026-12-21) | 289 899 700 (Portal da Queixa, usado entre nov. e dez. 2026) |
| Rádio Táxis de Faro | 289 895 795 | gobytaxi | ok |
| Linha do Cidadão Idoso (Provedor) | 800 20 35 31, úteis 9h30-17h30 | provedor-jus.pt | 800 207 256 |
| Polícia Municipal | sede Praça da Liberdade (2025); sem telefone público encontrado | Postal | 289 870 880 |
| CPCJ Faro | sem contacto encontrado → link cnpdpcj.gov.pt | — | 289 870 870 |
| Teatro das Figuras | Rua João de Brito Vargas (Horta das Figuras) · 289 870 077 | OSM | Horta do Terminio / 289 888 110 |
| Biblioteca Municipal | Rua Pintor Carlos Porfírio (junto à Alameda João de Deus) | OSM | Rua Tenente Valadim |
| Ciência Viva | Rua Comandante Francisco Manuel · 289 890 920 · ter-dom | VP, Time Out | Sítio do Açougue |
| Hotel Mónaco | Rua Baptista Severino, 8005-237 · 289 895 060 · 3★ | VP | 289 891 100 (hospital!) |
| Stay Hotel | Rua de Portugal 17-19, 8000-281 · 289 898 080 | VP | 289 001 500 |
| 3HB Faro | Rua Vasco da Gama 33, 8000-442 · 5★ | Michelin | — |
| População | 67 566 (Censos 2021) | INE via idealista/infopedia | 64 560 |

## Restaurantes / hotéis / farmácias
Todos os registos em assets/data/*.json têm `fonte` — contactos/horários tirados do OSM (tags phone/opening_hours/addr:*).
Removidos por não verificáveis: Farmácia Leonardo, Farmácia do Montepio, 12 restaurantes genéricos, Hospedaria Frangaria, "Algarve Race Hostel".

## Barcos e praias (praias.html, assets/data/barcos.json) — verificado 2026-11-21
| Dado | Valor | Fonte |
|------|-------|-------|
| Faro → Farol / Culatra (horários e preços 2026) | transcritos 1:1 do PDF | [Câmara de Faro, horário 2026](https://api.faro.pt/uploads/1/8/planear/como%20chegar/hor%C3%A1rio%20farol_2026.pdf) — operador Soldaria (contactos no PDF) |
| Ilha Deserta | operador privado Animaris, todo o ano, horários não publicados de forma estática → só link; "a partir de 5 €" (lancha) | ilhadeserta.com |
| Autocarros 14/16 para a Praia de Faro | percursos apenas, sem horários (a Próximo não publica PDF estável da linha 16; horários em tempo real em proximo.pt) | site do Aeroporto de Faro, PDF PXM14 da Próximo |
| Faro-Mar praia acessível + cadeira anfíbia | VisitPortugal ("Faro acessível") | visitportugal.com |
| Qualidade da água balnear | link InfoÁgua (APA) | infoagua.apambiente.pt |

**Renovar todos os anos:** o PDF da Câmara muda de nome por ano (`horário farol_<ano>.pdf`). Quando `year` em
`barcos.json` for anterior ao ano corrente, a página avisa que o horário pode estar desatualizado.
Ao mudar o `year`, mudar também o ano no título e nas descrições da página (`pages.beaches_title` e `meta.praias.*`,
em PT e EN, e em `praias.html`); o `npm test` falha se não coincidirem.

## Chegar a Faro (chegar-a-faro.html) — verificado 2026-11-21
| Dado | Valor publicado | Fonte / nota |
|------|-----------------|--------------|
| Linhas 16 e 14 (Próximo) servem o aeroporto; 16 vai ao Terminal Rodoviário (~20 min) | percursos | site do Aeroporto de Faro (não oficial), algarve-tourist, PDF PXM14 |
| Bilhete de autocarro | "cerca de 2–3 €, ao motorista" | fontes divergem: 2,25 € / 2,80 € / 2,85 € — publicado como intervalo |
| Táxi aeroporto → centro | "cerca de 10–15 € (indicativo)" | Welcome Pickups ~11/13 €, Transfeero ~10 € + 20% noite/fim de semana |
| TVDE | ponto de recolha indicado na app | Uber e Bolt (páginas FAO) |
| Site oficial da ANA (aeroportofaro.pt) | — | não legível por pedido automático (Incapsula / conteúdo por JS); rever manualmente |

## Checklist novo residente (viver-em-faro.html) — verificado 2026-11-21
| Passo | Fonte oficial | Nota |
|-------|---------------|------|
| CRUE na Câmara Municipal da área de residência; >3 meses | aima.gov.pt (Nacionais UE); balcao.cm-faro.pt (Direitos e Cidadania) | prazo de 30 dias: guias (e-konomista); taxa não publicada (fontes divergem) |
| NIF gratuito, Finanças/Loja de Cidadão com marcação; online só via mandatário | gov.pt guia NIF/NISS estrangeiros; DECO | representante fiscal: gov.pt e AT/DECO contradizem-se → não afirmado na página |
| NISS online e gratuito; carta registada | seg-social.pt; gov.pt notícia NISS online | |
| NIF+NISS+utente num Espaço Cidadão (com morada em PT) | gov.pt | |
| Utente SNS: USF da área + autorização de residência / CRUE / atestado da Junta | sns24.gov.pt (acesso de estrangeiros); ERS | |
| Freguesias de Faro: Faro (Sé e São Pedro), Montenegro, Conceição e Estoi, Santa Bárbara de Nexe | — | sem contactos publicados (não verificados) |
| Loja de Cidadão | ver linha "Loja de Cidadão" acima (gov.pt, 17/09/2026) | |

## Arrendamento (viver-em-faro.html#rental-title) — verificado 2026-11-21
| Dado | Fonte | Nota |
|------|-------|------|
| >4 500 burlas por falso arrendamento 2023–2025 | PSP via idealista/news (abr. 2026), Diário do Distrito | outras fontes dão 4 267 em 3 anos — publicado "mais de 4 500" |
| Sinais/medidas (não pagar antes de visitar, não enviar documentos) | PSP (Pplware, 24 Notícias), CGD | |
| Certidão permanente do registo predial confirma proprietário | Cofidis, CGD → predialonline.pt | custo (15 €) não publicado na página |
| Senhorio comunica contrato à AT e emite recibos eletrónicos | CGD Saldo Positivo, Santander | há dispensas legais — página diz "tem de" (regra geral) |
| Certificado energético obrigatório (em regra) | Rentila, Maxcidadela | |
| Porta 65 Jovem 18–35 anos, candidaturas no Portal da Habitação, verba limitada | gov.pt, DECO | Porta 65+ sem limite de idade (DECO) |
| Ação Social CM Faro 289 870 870 | já verificado (linha Câmara) | |

## Frases úteis (frases-uteis.html)
Conteúdo linguístico próprio (português europeu). Sem fontes externas — rever por falante nativo antes de grandes alterações.

## Camadas do mapa e secções trabalho remoto / animais — verificado 2026-11-21
| Dado | Fonte | Nota |
|------|-------|------|
| Contagens OSM (raio 6 km do centro): coworking 1, WC acessíveis 14, estacionamento PMR 4, parques caninos 2, veterinários 6 | Overpass API (consulta gerada por `construirQueryCamada`) | dados escassos → página convida a contribuir no OSM |
| Microchip + SIAC obrigatório (cães, gatos, furões), 120 dias após nascimento | DL 82/2019; Pplware; siac.pt | taxa de registo não publicada (valor atual não confirmado) |
| Cães em praias concessionadas proibidos na época balnear (regra geral); cães de assistência sempre permitidos | DECO PROteste; Postal | edital de cada praia prevalece |
| Operadoras MEO, NOS, Vodafone, Digi; roaming UE sem custos extra | conhecimento geral (regulamento UE "roam like at home") | sem preços publicados |

## Domingo e fora de época (oque-fazer-hoje.html#off-season-title) — verificado 2026-11-21
| Dado | Fonte | Nota |
|------|-------|------|
| Museu Municipal fecha à segunda, abre ao fim de semana | algarveprimeiro, explorial, rotadietamediterranica | horas exatas divergem entre fontes → não publicadas |
| Capela dos Ossos sem visitas ao domingo | algarve-tourist, portugalvisitor, petitfute | horários de semana divergem → não publicados |
| Ciência Viva ter–dom | ver linha "Ciência Viva" acima | card corrigido (antes qua–dom) |
| Barcos Farol/Culatra só mai–out; Deserta todo o ano | ver "Barcos e praias" acima | |
| Loja de Cidadão fechada ao domingo | ver linha "Loja de Cidadão" acima | |
| Fórum Algarve todos os dias | já no site | |

## Emergências e proteção civil (FF-12, para emergencias.html) — verificado 2026-12-21

### Contactos
| Entidade | Valor | Fonte |
|---|---|---|
| Emergência | 112 | [Câmara, Proteção e socorro](https://www.cm-faro.pt/pt/menu/1633/protecao-e-socorro.aspx) |
| Serviço Municipal de Proteção Civil (SMPC) | 289 870 078 · smpc@cm-faro.pt · Rua Dr. João Lúcio 8/10, 8000-329 Faro. **Horário não publicado: não apresentar como linha de 24 h** | [Câmara, SMPC](https://www.cm-faro.pt/pt/menu/1635/servico-municipal-de-protecao-civil.aspx) |
| Central Municipal de Operações de Socorro e Sapadores Bombeiros | 289 888 000 | [Passaporte em Proteção Civil](https://www.cm-faro.pt/upload_files/client_id_1/website_id_1/O%20PRIMEIRO%20PASSAPORTE%20EM%20PROTE%C3%87%C3%83O%20CIVIL%20(14).pdf) da Câmara (PDF de maio de 2026), p. 19 do PDF |
| Bombeiros Cruz Lusa | 289 830 066 | idem |
| GNR Faro | 289 887 600 | idem |
| PSP Faro | 289 078 100 | idem (igual ao já usado no site) |
| Polícia Municipal | 289 870 007 (antes: "sem telefone público encontrado") | idem |
| Centro de Informação Antivenenos | 800 250 250 | idem (igual ao já usado no site) |
| Queimas, queimadas e incêndio rural | 808 200 520 (linha nacional); comunicar queimas em Faro: 289 888 000 ou ccgmo@cm-faro.pt | [IPMA](https://www.ipma.pt/pt/riscoincendio/rcm.pt/rcm-by-date.jsp); [Câmara, Defesa da floresta](https://www.cm-faro.pt/pt/menu/1640/defesa-da-floresta.aspx) |

A linha 808 200 520 está confirmada para queimas e queimadas. Não foi confirmada, em fonte da GNR, como "SOS Ambiente e Território".

### Avisos por SMS (são dois sistemas diferentes)
| Sistema | Remetente | Adesão | Fonte |
|---|---|---|---|
| Municipal (Faro) | `ProCiv-Faro` | Gratuito, com inscrição por email para smpc@cm-faro.pt (telemóvel e freguesia) ou formulário | [Câmara, avisos SMS](https://www.cm-faro.pt/pt/menu/2983/sistema-municipal-de-avisos---sms.aspx) |
| Nacional (ANEPC) | `AvisoPROCIV` | Automático para quem está na zona, sem custos; em roaming chega em PT e EN | [ANEPC, Aviso](https://prociv.gov.pt/pt/prevencao-e-preparacao/monitorizacao-alerta-e-aviso/aviso/) |

### Plano municipal e tsunami
| Ponto | Resultado | Fonte |
|---|---|---|
| Plano Municipal de Emergência (PMEPC) | A versão publicada foi aprovada em reunião de Câmara a 31/05/2011 e inclui os tsunamis nos riscos. Não encontrei versão mais recente | [Câmara, Planeamento](https://www.cm-faro.pt/pt/menu/3012/planeamento.aspx) |
| Plano Especial para o Risco Sísmico e de Tsunamis no Algarve | Publicado na mesma página (PDF de 2014) | idem |
| Sinalética, sirenes, percursos ou pontos de encontro na Praia de Faro | **Não confirmado.** Nenhuma referência nas páginas e PDF da Câmara consultados nem nas pesquisas; isto não prova que não exista. Loulé apresentou a sua sinalética em 2024 | [CM, Loulé](https://www.cmjornal.pt/sociedade/detalhe/loule-instala-sinaletica-e-seis-sirenes-para-avisar-populacao-de-tsunamis) |

**Até o SMPC responder:** não publicar percursos, sirenes nem pontos de encontro em Faro.

### Níveis de perigo de incêndio rural
1 Reduzido · 2 Moderado · 3 Elevado · 4 Muito Elevado · 5 Máximo ([IPMA](https://www.ipma.pt/pt/riscoincendio/rcm.pt/rcm-by-date.jsp)).
O IPMA e a Câmara dizem "**perigo** de incêndio rural", não "risco". A API responde para Faro (`0805`): nível 1 a 2026-12-21.
A correspondência número → nome segue a ordem da legenda; a API só devolve o número.

### Kit de emergência
Lista da ANEPC ([Sismos: prepare-se e proteja-se](https://prociv.gov.pt/media/ovjbpe1c/sismos-prepare-se-e-proteja-se.pdf), nov. 2018):
estojo de primeiros socorros; medicação habitual; água e comida não perecível; produtos de higiene pessoal; muda de roupa;
rádio, lanterna e apito; powerbank para telemóvel; contacto de familiares e amigos; cópia de documentos importantes; dinheiro.

- **Água:** a Câmara indica no mínimo 1,5 L por dia, para pelo menos 3 dias (Passaporte, p. 23 do PDF). Os "3 L por pessoa por dia" só aparecem em
  fontes secundárias: não publicar.
- **Revisão:** de 6 em 6 meses (Passaporte, p. 22 do PDF); a ANEPC diz só "com regularidade".
- Kit para animais: Passaporte, p. 25 do PDF.

### Textos-base por risco
| Risco | Fonte |
|---|---|
| Sismo (antes, durante, depois) | Folheto da ANEPC acima |
| Tsunami | [Guia para as regiões costeiras de Portugal](https://www.ces.uc.pt/ficheiros2/sites/osiris/files/Folheto_Tsunami_v6.pdf) (CERU, adaptado da UNESCO/COI; a ANEPC liga para ele): sinais naturais, ir a pé para um ponto alto, em alternativa 3.º andar ou mais de um edifício de betão armado, não voltar antes do fim do alerta |
| Cheias | [Inundações, autoproteção](https://www.cm-faro.pt/upload_files/client_id_1/website_id_1/Prote%C3%A7%C3%A3o%20e%20Socorro/inundacoes.pdf) (ANPC, 2007, ainda ligado pela Câmara) e [Aviso 12/2026](https://www.cm-faro.pt/upload_files/client_id_1/website_id_1/EDITAIS%20E%20AVISOS/Aviso%2012_2026%20-%20IN%C3%8DCIO%20DO%20ANO%20HIDROL%C3%93GICO.pdf) do SMPC |
| Incêndio rural | [Caderno n.º 4 da Escola Nacional de Bombeiros](https://www.cm-faro.pt/upload_files/client_id_1/website_id_1/Prote%C3%A7%C3%A3o%20e%20Socorro/Caderno%20Sensibiliza%C3%A7%C3%A3o%20Inc%C3%AAndios%20Rurais.pdf) (2026) e [Aviso 11/2026](https://www.cm-faro.pt/upload_files/client_id_1/website_id_1/Aviso%2011_2026.pdf) do SMPC |

**Atenção ao reutilizar:** o folheto de inundações é de 2007. Usar só o que for consensual (não atravessar água a pé nem de carro,
desligar água, gás e eletricidade); não copiar conselhos como soltar os animais ou caminhar na água com um pau.

## Água (FF-17, ambiente.html#agua) — verificado 2026-12-21

### Contactos da FAGAR
| Número | Para quê | Fonte | Estado |
|---|---|---|---|
| 289 860 900 | Atendimento geral, dias úteis 9h–18h | [Tarifário 2026](https://fagar.pt/sites/default/files/documentos/tarifario_2026.pdf) e outros PDF da FAGAR; horário: Postal (2018), Selectra, ComparaJá | Número confirmado na FAGAR; horário só em fontes secundárias |
| 962 800 111 | Piquete de água, noites (18h–9h) e fins de semana | [Comunicado da FAGAR no Postal](https://postal.pt/nacional/abastecimento-de-agua-em-faro-esta-afectado-pelo-temporal-desta-noite/) (2018); agregadores atuais dão o mesmo | Por confirmar na FAGAR |
| 965 584 223 | Piquete de saneamento, mesmo horário | [Selectra](https://selectra.pt/agua/empresas/fagar-faro), [ComparaJá](https://www.comparaja.pt/agua/empresas/fagar-faro), [tarifasdeagua.pt](https://tarifasdeagua.pt/fornecedores-agua/fagar-faro) | **Só agregadores**: confirmar na FAGAR |
| 808 289 808 | Número azul: **informações** automáticas, 24 h, com custo partilhado | Postal (2018), tarifasdeagua.pt | Não é linha de avarias. O site chamava-lhe "linha 24h": corrigido |

O site da FAGAR mostra os números numa janela ("Telefones") que não foi possível ler automaticamente.

### Outros dados
| Dado | Fonte | Nota |
|---|---|---|
| Tarifa social: isenta da tarifa de disponibilidade nos três serviços; 1.º escalão até 10 m³ com água a 0,4375 €/m³ (normal: 0,8186 até 5 m³) | Tarifário 2026 da FAGAR, p. 1 | No saneamento o 1.º escalão social é mais caro (0,5668 contra 0,5117), por isso a página só diz que a **água** é mais barata. Preços não publicados: mudam em janeiro |
| Famílias numerosas: escalões para 5 pessoas, mais 2 m³ por cada pessoa acima de 5 | idem | Documentos a entregar: não publicados |
| Quem tem direito à tarifa social | [DL 147/2017, art. 2.º](https://diariodarepublica.pt/dr/detalhe/decreto-lei/147-2017-114303791) | Limite de rendimento não publicado na página (é atualizado) |
| Atribuição automática | DL 147/2017, art. 3.º e 6.º: automática nos municípios que aderiram | **Não confirmado** se Faro aderiu; a página diz isso mesmo |
| 99,32% de água segura; editais trimestrais (último: 3.º trimestre de 2026) | [FAGAR, Controlo da qualidade](https://fagar.pt/agua) | A FAGAR não indica o ano do valor |
| Deixar correr a água após ausência ou se vier com cor | [FAGAR, Água estagnada](https://fagar.pt/sites/default/files/documentos/agua_estagnada_-_fagar_site_0.pdf) | |
| Balcão na Loja de Cidadão, dias úteis 9h–16h | [gov.pt](https://www.gov.pt/locais-de-atendimento/loja-de-cidadao-de-faro) | |
| Reclamações | [gov.pt](https://www.gov.pt/guias/servicos-de-agua-e-residuos-em-portugal) | |
| Furos: restrições mantidas na Campina de Faro (Vale de Lobo) e na faixa costeira | [APA, nota 63/2026](https://apambiente.pt/sites/default/files/_A_APA/Comunicacao/Media/NotasOCS2026/nota_ocs_63-2026-levantamentoderestricoesdelicenciamentoemmassasdeagua.pdf) | De 16/05/2026; nada mais recente encontrado |
| Torneira de segurança, detetar fugas pelo contador, rega ao fim do dia, "6 a 12 litros por minuto" | conselhos gerais (o último já estava no site) | sem fonte específica |

**Rever em janeiro de 2027:** o tarifário muda todos os anos (link e texto "Tarifário de 2026").

## Transportes de dia (FF-26, transportes.html#dia) — verificado 2026-12-21
| Dado | Fonte | Nota |
|---|---|---|
| Linhas Próximo: 1, 2, 3, 5, 5A (cidade); 14, 15, 16 (Montenegro e Aeroporto); 14, 16, 17 (Praia de Faro); 18, 19 (Gambelas); 4N/4P (Patacão); 1A (R. Alportel – Continente – Conceição) | [Próximo, Rede & Horários](https://www.proximo.pt/network-and-schedules) (lista de rotas) | Sem horários na página (FF-29). A 1A não foi publicada: o nome da rota não é claro |
| Pagamento contactless a bordo; app PICK | página inicial da Próximo | |
| Próximo 289 899 760 | rodapé de proximo.pt | O site tinha 289 899 700 |
| CP: 210 900 032 (também 808 109 110) | [CP, Linha de Atendimento](https://cp.pt/info/linha-de-atendimento) | O site tinha 707 210 220 |
| Rede Expressos | rede-expressos.pt pede verificação anti-robô: telefone não confirmado | Telefone retirado de Problemas Frequentes; fica o link. Outras fontes dão 217 524 524 (VisitPortugal) |
| Estoi servido pela Vamus | Busbud (não oficial); o site da Vamus só funciona com JavaScript e não mostrou a linha | Página não indica número de linha |
| Vamus chega a Gambelas (linha 55 Vilamoura–UAlg–Aeroporto) | [Barlavento](https://www.barlavento.pt/vamus-lanca-nova-linha-entre-vilamoura-gambelas-ualg-e-aeroporto-de-faro/) | Página não indica número de linha |

## Estudar em Faro (FF-32, estudantes.html) — verificado 2026-12-21
| Dado | Valor publicado | Fonte | Nota |
|---|---|---|---|
| Residências | 10 residências em Faro, Gambelas e Portimão; novas Penha II (128 camas) e Gambelas (166) em 2026/27; algumas femininas/masculinas | [UAlg, Residências](https://www.ualg.pt/residencias-universitarias), [Sobre o alojamento](https://www.ualg.pt/sobre-o-alojamento) | A UAlg diz 837 ou 854 camas consoante a página: total não publicado |
| Preços 2026/27 (desde 1/10/2026) | bolseiro 161 €; não bolseiro 195 € (partilhado); acréscimos 105 € (quarto individual), 95 € (estúdio partilhado), 155 € (estúdio individual) | [Tabela 1 out. 2026](https://www.ualg.pt/sites/default/files/documentos/2026-08/novatabela-de-precos-em-vigor-1-outubro-2026aprovada-cas.pdf), [Candidaturas](https://www.ualg.pt/candidaturas-alojamento) | Até 30/09 o bolseiro pagava 94 €. 161 € = 30% do IAS |
| Candidatura e prioridade | online, por fase; fora de prazo não aceite; prioridade a bolseiros e a quem mora mais longe | idem | Prazo da 3.ª fase 2026/27 (21/10) não publicado: datas ficam para FF-33 |
| Contactos alojamento | 289 800 103 (também 289 800 102) · sasalojamento@ualg.pt | idem | |
| Cantinas | Penha e Gambelas; dias úteis 12h–14h30 e 18h15–20h30; sábado normalmente só Penha (almoço) | [UAlg, Alimentação](https://www.ualg.pt/alimentacao) | Fecham de 21/12/2026 a 4/1/2027 |
| Refeição social 2026/27 | 3,30 € antecipada / 3,55 € no dia (estudantes de 1.º e 2.º ciclo) | [Tabela refeição social](https://www.ualg.pt/sites/default/files/documentos/2026-09/tabela-refeicao-social-26-27.pdf) | |
| Restaurante Universitário | Gambelas, edifício 6, buffet de almoço aberto ao público; 1,50 € para o Fundo de Apoio Social | [UAlg, Bares e cantinas](https://www.ualg.pt/bares-cantinas-e-restaurantes) | Preço (12 €) não publicado na página |
| Gabinete Internacional | internacional@ualg.pt · +351 289 244 455, dias úteis 9h30–12h30 e 14h–17h30 | [UAlg, Estudante internacional](https://www.ualg.pt/estudante-internacional-outros-paises) | Morada (Edifício 5?) não confirmada |
| Fundo de Apoio Social, Serviço de Psicologia | existem; psicologia com marcação online | [Fundo](https://www.ualg.pt/fundo-de-apoio-social), [Psicologia](https://www.ualg.pt/servico-de-psicologia) | Preço da consulta para estudantes não publicado (o regime privado é 40 €) |
| Linhas para os campi | Gambelas 18 e 19; Penha 3 e 18 | [Próximo, Rede & Horários](https://www.proximo.pt/network-and-schedules) (nomes das rotas) | |
| Passe gratuito até 23 anos | **Não confirmado na Próximo** (o site não o menciona); a página manda perguntar na bilheteira | [gov.pt (2024)](https://www.gov.pt/noticias/jovens-ate-aos-23-anos-ja-podem-usar-passe-gratuito) | Falta confirmar com a Próximo / AMAL |
| ESN Algarve | existe (secção ESN da UAlg) | [Sul Informação (2014)](https://www.sulinformacao.pt/en/2014/07/universidade-do-algarve-tem-nova-associacao-para-estudantes-erasmus/), diretório ESN | Sem site nem contacto oficial encontrado: sem link na página |
| Santa Casa e Pousada da Juventude | **não publicados** | — | Não verificado se continuam a ter quartos para estudantes |

## Idosos, animais e saúde (FF-36) — verificado 2026-12-21
| Dado | Valor publicado | Fonte | Nota |
|---|---|---|---|
| Ação Social da Câmara | 289 870 869 · promocaocoesaosocial@cm-faro.pt (Praça José Afonso, 1) | [Câmara, Ação Social](https://www.cm-faro.pt/pt/menu/1872/acao-social.aspx) | O site tinha 289 870 870 (geral da Câmara) em idosos.html e rental.support_faro: corrigido |
| Apoio domiciliário (SAD) e refeições | encaminha para a Carta Social, a Ação Social e a junta | [Carta Social](https://www.cartasocial.pt/) | Não há lista de instituições na página: vagas e preços mudam |
| Estatuto do Cuidador Informal | Segurança Social Direta (Família) ou balcão; consentimento da pessoa cuidada; resposta média 20 dias; cartão | [gov.pt, estatuto](https://www.gov.pt/servicos/requerer-o-reconhecimento-do-estatuto-do-cuidador-informal), [gov.pt, subsídio](https://www.gov.pt/servicos/requerer-o-subsidio-de-apoio-ao-cuidador-informal-principal), [Seg. Social, resumo](https://seg-social.pt/documents/10152/17083135/Cuidador+Informal+-+Resumo_dez_24/196ee9a7-c18c-4269-a13e-9d8346e8b092) | |
| CROAF e veterinário municipal | Medronhal, Sítio do Guilhim, 8005-502 Faro; visitas 10h–13h e 14h–16h; 289 870 840 · svm@cm-faro.pt | [Câmara, Bem-estar animal](https://www.cm-faro.pt/pt/menu/1826/bem-estar-animal.aspx), [Serviço de Veterinária](https://www.cm-faro.pt/pt/menu/240/servico-de-veterinaria-municipal.aspx) | Dias de visita não publicados. Associações MAF, PRAVI e Cabana da Meia Noite citadas pela Câmara, sem contactos na página |
| Animal perdido | SVM + dados no SIAC | idem | A Câmara aponta para o FindMyPet da OMV, mas findmypet.omv.pt deu 503: sem link |
| Urgência veterinária | Algarve Hospital Veterinário (AniCura), Urb. Calouste Gulbenkian 66 loja C; 289 806 057; "Horário de urgências 00 - 24" | [AniCura, clínicas](https://www.anicura.pt/clinicas-veterinarias/) | Privado. Única fonte é o próprio site |
| Aconselhamento psicológico | SNS 24, 808 24 24 24, opção 4, 24 h, também em inglês | [gov.pt (inglês)](https://www.gov.pt/noticias/linha-de-aconselhamento-psicologico-do-sns-24-disponivel-em-ingles), [SNS 24, Saúde mental](https://www.sns24.gov.pt/tema/saude-mental/) | |
| Linha 1411 | Prevenção do Suicídio e Apoio Psicológico, gratuita, 24 h, desde 10/09/2025 | [Governo (2025)](https://portugal.gov.pt/pt/gc25/comunicacao/noticias/nova-linha-de-prevencao-do-suicidio-entra-em-funcionamento) | |
| RNCCI | referenciação pela equipa de gestão de altas (hospital) ou pelo centro de saúde | Portaria 50/2017; guias Montepio/CGD | Sem página oficial atual encontrada no SNS 24 |

## Vida na cidade (FF-37) — verificado 2026-12-21
| Dado | Valor publicado | Fonte | Nota |
|---|---|---|---|
| Juntas de freguesia | UF Faro 289 889 760 (São Pedro 289 823 490, Culatra 289 715 301); Montenegro 289 819 550; Sta. Bárbara de Nexe 289 999 423; Conceição de Faro 289 889 890; Estoi 289 991 620 | Câmara: [UF Faro](https://www.cm-faro.pt/pt/menu/80/uniao-das-freguesias-de-faro.aspx), [Montenegro](https://www.cm-faro.pt/pt/menu/82/montenegro.aspx), [Nexe](https://www.cm-faro.pt/pt/menu/84/santa-barbara-de-nexe.aspx), [Conceição](https://www.cm-faro.pt/pt/menu/4023/conceicao.aspx), [Estoi](https://www.cm-faro.pt/pt/menu/85/estoi.aspx) | Nexe tem também 289 999 801 e um email telepac antigo. Conceição tem telemóvel 915 015 948 (não publicado) |
| Reuniões de Câmara | públicas; 2.ª e 4.ª segunda-feira, 15h; 60 min para o público | [Câmara, Reuniões](https://www.cm-faro.pt/pt/menu/31/reunioes-de-camara.aspx) | Deliberação de 10/01/2022 |
| Assembleia Municipal | Praça José Afonso, 10 · 289 870 866 · am@cm-faro.pt | [Câmara, AM](https://www.cm-faro.pt/pt/menu/55/assembleia-municipal.aspx), [am-faro.pt](https://www.am-faro.pt/) | |
| Orçamento Participativo | 18+, recenseado ou a viver/trabalhar/estudar em Faro; até 40 000 € por proposta (edição 2024/25) | [Câmara, OP](https://www.cm-faro.pt/pt/menu/2954/orcamento-participativo.aspx), [op.cm-faro.pt](https://op.cm-faro.pt/) | A Câmara não publicou uma edição mais recente. A UF Faro tem um OP próprio (60 000 €, Postal 21/10/2026): não incluído |
| Voto de estrangeiros (autárquicas) | UE voluntária; Brasil com estatuto automática; Brasil sem estatuto e Cabo Verde > 2 anos; 9 países > 3 anos; na junta | [gov.pt, Votar](https://www.gov.pt/guias/votar) (atualizado 26/10/2026) | Suspensão do recenseamento 60 dias antes das eleições |
| Comunicar ocorrências | faro.city-platform.com/app/gso/ | [Câmara](https://www.cm-faro.pt/pt/menu/2957/comunicar-ocorrencias.aspx) | |
| Pragas | via pública → plataforma da Câmara; rede de esgotos → FAGAR (faz "desinfestação da rede de drenagem") | FAGAR (página da água), Câmara | Sem página da Câmara sobre pragas |
| Piscinas municipais | fechadas desde agosto de 2025; concessão a 40 anos aprovada pela Câmara em novembro de 2026, falta a Assembleia; sem data de reabertura | [Sul Informação (08/2025)](https://www.sulinformacao.pt/2025/08/piscinas-municipais-de-faro-fecham-para-obras-pelo-menos-durante-um-ano-e-meio/), [Postal](https://postal.pt/algarve/faro-aprova-modelo-de-concessao-das-piscinas-municipais-com-investimento-de-16-milhoes-de-euros/), [Sul Informação (11/2026)](https://www.sulinformacao.pt/2026/11/privado-que-explore-piscinas-de-faro-tem-de-incluir-servico-gratuito-para-clubes-escolas-e-instituicoes/) | Rever quando a Assembleia votar. Desporto da Câmara 289 870 843 |
| Serviços online | Finanças, SNS 24 (inclui autodeclaração de doença até 3 dias), Segurança Social Direta, revalidar carta (gov.pt), gov.pt | sites oficiais (respondem 200) | imtonline.pt não respondeu: usado o gov.pt |
