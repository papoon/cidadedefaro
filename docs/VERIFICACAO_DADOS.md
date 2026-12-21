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
| Próximo | 289 899 700 · Terminal Rodoviário, Av. da República 5 | Portal da Queixa | 289 899 740 / 760 |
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
