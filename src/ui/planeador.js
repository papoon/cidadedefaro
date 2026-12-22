// planeador.js - Planeador de atividades (planeador.html).
//
// A pessoa indica tempo disponível, interesses, orçamento, grupo, mobilidade e interior/exterior;
// o planeador escolhe as atividades compatíveis (assets/data/atividades.json) e devolve uma lista
// ordenada que cabe no tempo, com localização, duração estimada, preço e ligação para o mapa.
// Com mau tempo (Open-Meteo + avisos do IPMA) dá prioridade a atividades interiores e mostra
// alternativas. Preços e horários só aparecem como confirmados quando foram lidos na fonte oficial
// (status "verified", com data recente); os restantes aparecem "a confirmar", com ligação para a
// fonte. O roteiro pode ser guardado nos favoritos (é um URL com os critérios).
// Tudo construído com createElement/textContent.

import { t, fill, el, currentLang, onReady, fetchJsonWithMeta, freshnessNote, openMeteoSource, lisbonIso } from '../utils/live-data.js';
import { getIpmaWarnings } from '../data/avisos-ipma.js';
import { siteUrl } from '../utils/site-root.js';
import { urlLocal } from '../utils/map-link.js';
import { isStale, VERIFIED_MAX_DAYS } from '../utils/stale.js';
import { isHttpUrl, isSameOriginUrl } from '../utils/sanitize.js';

const DATA_URL = 'assets/data/atividades.json';
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast?latitude=37.0194&longitude=-7.9322'
    + '&daily=weather_code,precipitation_probability_max,wind_speed_10m_max,temperature_2m_max'
    + '&timezone=Europe%2FLisbon&forecast_days=2';
const FORECAST_CACHE_KEY = 'faroformoso-planner-forecast';
const FORECAST_TTL_MS = 30 * 60 * 1000;

// ---------- Critérios ----------
export const TEMPOS = [60, 120, 240, 480];
export const DIAS = ['hoje', 'amanha'];
export const INTERESSES = ['historia_cultura', 'passeio', 'natureza', 'praia', 'gastronomia', 'ciencia'];
export const ORCAMENTOS = [0, 5, 10, 20, 50]; // por pessoa; sem valor = sem limite
export const GRUPOS = ['individual', 'casal', 'familia', 'amigos'];
export const MOBILIDADE = ['a_pe', 'andar_pouco', 'cadeira'];
export const AMBIENTES = ['tanto_faz', 'interior', 'exterior'];

export const CRITERIOS_PADRAO = Object.freeze({
    tempo: 240,
    dia: 'hoje',
    interesses: [],
    orcamento: null,
    semPreco: true,
    grupo: 'individual',
    mobilidade: [],
    ambiente: 'tanto_faz'
});

const lista = (v, validos) => [...new Set(String(v || '').split(',').filter((x) => validos.includes(x)))];

/** Critérios a partir do URL (?tempo=240&int=praia,natureza&orc=10&grupo=familia…); valores inválidos são ignorados. */
export function criteriosDoUrl(search) {
    const p = new URLSearchParams(search || '');
    const c = { ...CRITERIOS_PADRAO, interesses: [], mobilidade: [] };
    const tempo = Number(p.get('tempo'));
    if (TEMPOS.includes(tempo)) c.tempo = tempo;
    if (DIAS.includes(p.get('dia'))) c.dia = p.get('dia');
    c.interesses = lista(p.get('int'), INTERESSES);
    const orc = p.get('orc');
    if (orc !== null && ORCAMENTOS.includes(Number(orc))) c.orcamento = Number(orc);
    if (p.get('sem_preco') === '0') c.semPreco = false;
    if (GRUPOS.includes(p.get('grupo'))) c.grupo = p.get('grupo');
    c.mobilidade = lista(p.get('mob'), MOBILIDADE);
    if (AMBIENTES.includes(p.get('amb'))) c.ambiente = p.get('amb');
    return c;
}

/** O inverso de criteriosDoUrl, sempre na mesma ordem (o mesmo roteiro dá o mesmo favorito). */
export function criteriosParaUrl(c) {
    const p = new URLSearchParams();
    p.set('tempo', String(c.tempo));
    p.set('dia', c.dia);
    if (c.interesses.length) p.set('int', INTERESSES.filter((i) => c.interesses.includes(i)).join(','));
    if (c.orcamento !== null && c.orcamento !== undefined) p.set('orc', String(c.orcamento));
    if (!c.semPreco) p.set('sem_preco', '0');
    p.set('grupo', c.grupo);
    if (c.mobilidade.length) p.set('mob', MOBILIDADE.filter((m) => c.mobilidade.includes(m)).join(','));
    p.set('amb', c.ambiente);
    return p.toString();
}

// ---------- Dia (hora de Lisboa) ----------
/** { iso: 'AAAA-MM-DD', md: 'MM-DD', weekday: 0 (domingo)…6 } para hoje ou amanhã, em Lisboa. */
export function contextoDia(dia = 'hoje', agora = new Date()) {
    const d = new Date(agora.getTime() + (dia === 'amanha' ? 24 * 60 * 60 * 1000 : 0));
    const iso = lisbonIso(d).slice(0, 10);
    return { iso, md: iso.slice(5), weekday: new Date(`${iso}T12:00:00Z`).getUTCDay() };
}

/** 'MM-DD' dentro de [from, to], incluindo períodos que passam a passagem de ano (12-26 → 02-27). */
export function noPeriodo(md, from, to) {
    return from <= to ? md >= from && md <= to : md >= from || md <= to;
}

/** Data verificada há pouco tempo (o mesmo limite do `npm run check`). */
export function verificadoRecente(info, hoje = new Date()) {
    return info?.status === 'verified' && !isStale(info.verified, hoje, VERIFIED_MAX_DAYS);
}

/**
 * Porque é que a atividade não pode ser feita nesse dia, ou null. Só conta com dados confirmados:
 * encerramento temporário, fora da época, ou dia de fecho de um horário verificado.
 */
export function indisponivel(a, ctx, hoje = new Date()) {
    if (a.status?.state === 'temporarily_closed') return 'temporarily_closed';
    if (a.season && !noPeriodo(ctx.md, a.season.from, a.season.to)) return 'out_of_season';
    const h = a.hours || {};
    if (verificadoRecente(h, hoje)) {
        if (h.closed_dates?.includes(ctx.md)) return 'closed_day';
        if (h.closed_weekdays?.includes(ctx.weekday)) return 'closed_day';
        if (h.closed_periods?.some((p) => noPeriodo(ctx.md, p.from, p.to) && p.weekdays.includes(ctx.weekday))) return 'closed_day';
    }
    return null;
}

/**
 * Custo por adulto: { valor } conhecido (gratuito ou verificado há pouco), ou valor null com o
 * mínimo conhecido ("desde 5 €" → minimo 5; a confirmar → minimo 0).
 */
export function custo(a, hoje = new Date()) {
    const p = a.price || {};
    if (p.status === 'free') return { valor: 0, minimo: 0 };
    if (verificadoRecente(p, hoje) && typeof p.adult === 'number') return { valor: p.adult, minimo: p.adult };
    if (p.status === 'from' && typeof p.from === 'number') return { valor: null, minimo: p.from };
    return { valor: null, minimo: 0 };
}

/** Motivo para a atividade não servir para estes critérios (sem contar o tempo), ou null. */
export function motivoExclusao(a, c, ctx, { mauTempo = false, hoje = new Date() } = {}) {
    const fora = indisponivel(a, ctx, hoje);
    if (fora) return fora;
    if (!a.groups?.includes(c.grupo)) return 'group';
    if (c.interesses.length && !a.interests.some((i) => c.interesses.includes(i))) return 'interests';
    if (c.ambiente === 'interior' && a.setting === 'exterior') return 'setting';
    if (c.ambiente === 'exterior' && a.setting === 'interior') return 'setting';
    if (c.mobilidade.includes('a_pe') && a.access !== 'a_pe') return 'mobility';
    if (c.mobilidade.includes('andar_pouco') && a.walking !== 'pouco') return 'mobility';
    if (c.mobilidade.includes('cadeira') && a.wheelchair === 'nao') return 'mobility';
    const k = custo(a, hoje);
    if (c.orcamento !== null && (k.valor ?? k.minimo) > c.orcamento) return 'budget';
    if (k.valor === null && !c.semPreco) return 'price_unknown';
    if (mauTempo && c.ambiente !== 'exterior' && a.setting === 'exterior') return 'weather';
    return null;
}

function pontuacao(a, c, mauTempo, hoje) {
    let s = 0;
    if (c.interesses.length) s += 10 * a.interests.filter((i) => c.interesses.includes(i)).length;
    if (custo(a, hoje).valor !== null) s += 2; // preço conhecido
    if (mauTempo && a.setting !== 'exterior') s += 5;
    if (c.grupo === 'familia' && a.interests.includes('ciencia')) s += 3;
    return s;
}

/** Tempo que uma atividade ocupa no roteiro: duração estimada + deslocação. */
export const blocoMin = (a) => a.duration_min + (a.travel_min || 0);

/**
 * Roteiro: as atividades compatíveis, da mais relevante para a menos, que cabem no tempo e no
 * orçamento (soma por adulto). Devolve também alternativas interiores (mau tempo ou roteiro com
 * atividades ao ar livre), as que ficaram de fora por não caberem e as indisponíveis nesse dia.
 */
export function planear(atividades, c, ctx, { mauTempo = false, hoje = new Date() } = {}) {
    const excluidas = [];
    const candidatas = [];
    atividades.forEach((a, i) => {
        const motivo = motivoExclusao(a, c, ctx, { mauTempo, hoje });
        if (motivo) excluidas.push({ atividade: a, motivo });
        else candidatas.push({ a, i, s: pontuacao(a, c, mauTempo, hoje) });
    });
    candidatas.sort((x, y) => y.s - x.s || x.i - y.i);

    const roteiro = [];
    const naoCabem = [];
    const exclusivos = new Set();
    let tempo = 0;
    let total = 0;
    let incompleto = false;
    for (const { a } of candidatas) {
        const k = custo(a, hoje);
        const custoMin = k.valor ?? k.minimo;
        if (a.exclusive && exclusivos.has(a.exclusive)) { naoCabem.push(a); continue; }
        if (tempo + blocoMin(a) > c.tempo) { naoCabem.push(a); continue; }
        if (c.orcamento !== null && total + custoMin > c.orcamento) { naoCabem.push(a); continue; }
        roteiro.push(a);
        tempo += blocoMin(a);
        total += custoMin;
        if (k.valor === null) incompleto = true;
        if (a.exclusive) exclusivos.add(a.exclusive);
    }

    let alternativas = [];
    if (mauTempo || roteiro.some((a) => a.setting === 'exterior')) {
        const interior = { ...c, ambiente: 'interior' };
        alternativas = atividades
            .filter((a) => a.setting !== 'exterior' && !roteiro.includes(a) && blocoMin(a) <= c.tempo)
            .filter((a) => !motivoExclusao(a, interior, ctx, { hoje }))
            .sort((x, y) => pontuacao(y, interior, true, hoje) - pontuacao(x, interior, true, hoje))
            .slice(0, 3);
    }

    return { roteiro, tempo, custo: { total, incompleto }, alternativas, naoCabem, excluidas };
}

// ---------- Tempo ----------
const AVISOS_RELEVANTES = new Set(['Precipitação', 'Vento', 'Trovoada', 'Agitação Marítima', 'Neve']);

/**
 * Tempo favorável num dia da previsão diária da Open-Meteo (idx 0 = hoje, 1 = amanhã):
 * chuva (código ≥ 51 ou probabilidade ≥ 60 %), vento ≥ 45 km/h ou aviso do IPMA relevante.
 */
export function avaliarTempo(daily, idx, avisos = []) {
    if (!daily || !Array.isArray(daily.weather_code) || daily.weather_code[idx] === undefined) return null;
    const code = daily.weather_code[idx];
    const prob = daily.precipitation_probability_max?.[idx] ?? null;
    const vento = daily.wind_speed_10m_max?.[idx] ?? null;
    const tmax = daily.temperature_2m_max?.[idx] ?? null;
    const motivos = [];
    if (code >= 51 || (prob ?? 0) >= 60) motivos.push('rain');
    if ((vento ?? 0) >= 45) motivos.push('wind');
    if (avisos.some((w) => AVISOS_RELEVANTES.has(w.type))) motivos.push('warning');
    return { mau: motivos.length > 0, motivos, code, prob, vento, tmax };
}

// ---------- Texto de preços, horários e duração ----------
const locale = (lang) => (lang === 'en' ? 'en-GB' : 'pt-PT');
const txt = (o, lang) => (o ? o[lang] || o.pt || '' : '');

/** "45 min", "2 h", "1 h 30 min" (igual em PT e EN). */
export function formatarDuracao(min) {
    const h = Math.floor(min / 60);
    const m = min % 60;
    if (!h) return `${m} min`;
    return m ? `${h} h ${m} min` : `${h} h`;
}

export function formatarEuros(v, lang = 'pt') {
    return new Intl.NumberFormat(locale(lang), { style: 'currency', currency: 'EUR', minimumFractionDigits: Number.isInteger(v) ? 0 : 2 }).format(v);
}

function formatarData(iso, lang) {
    const d = new Date(`${iso}T12:00:00Z`);
    return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString(locale(lang), { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
}

/**
 * Preço de uma atividade para mostrar: { estado, texto, detalhe, fonte, verificado }.
 * estado: 'gratuito' | 'confirmado' | 'a_confirmar' | 'variavel'. Só 'confirmado' tem valor apresentado como certo.
 */
export function descreverPreco(a, lang = 'pt', hoje = new Date()) {
    const p = a.price || {};
    const detalhe = txt(p.details, lang);
    switch (p.status) {
        case 'free':
            return { estado: 'gratuito', texto: t('planner.price_free', 'Gratuito'), detalhe };
        case 'verified':
            if (verificadoRecente(p, hoje)) {
                return { estado: 'confirmado', texto: detalhe || formatarEuros(p.adult, lang), detalhe: '', fonte: p.source, verificado: p.verified };
            }
            return {
                estado: 'a_confirmar',
                texto: t('planner.price_to_confirm', 'Preço a confirmar'),
                detalhe: fill(t('planner.price_outdated', 'Último valor verificado a {data}; pode ter mudado.'), { data: formatarData(p.verified, lang) }),
                fonte: p.source
            };
        case 'from':
            return {
                estado: 'a_confirmar',
                texto: fill(t('planner.price_from', 'A partir de {valor}, segundo o operador: confirme o preço final'), { valor: formatarEuros(p.from, lang) }),
                detalhe,
                fonte: p.source,
                verificado: p.verified
            };
        case 'variable':
            return { estado: 'variavel', texto: t('planner.price_variable', 'Preço variável'), detalhe };
        default:
            return { estado: 'a_confirmar', texto: t('planner.price_to_confirm', 'Preço a confirmar'), detalhe, fonte: p.source };
    }
}

/** Horário para mostrar: { estado, texto, fonte, verificado } (estado como em descreverPreco). */
export function descreverHorario(a, lang = 'pt', hoje = new Date()) {
    const h = a.hours || {};
    if (h.status === 'open_access') return { estado: 'livre', texto: t('planner.hours_open_access', 'Acesso livre (espaço público)') };
    if (h.status === 'variable') return { estado: 'variavel', texto: t('planner.hours_variable', 'Varia conforme o local') };
    if (verificadoRecente(h, hoje)) return { estado: 'confirmado', texto: txt(h.text, lang), fonte: h.source, verificado: h.verified };
    return { estado: 'a_confirmar', texto: t('planner.hours_to_confirm', 'Horário a confirmar'), fonte: h.source };
}

// ---------- Página ----------
let atividades = [];
let pedidoTempo = null;

function $(id) {
    return document.getElementById(id);
}

function lerFormulario(form) {
    const f = new FormData(form);
    const orc = f.get('orcamento');
    return {
        tempo: TEMPOS.includes(Number(f.get('tempo'))) ? Number(f.get('tempo')) : CRITERIOS_PADRAO.tempo,
        dia: DIAS.includes(f.get('dia')) ? f.get('dia') : 'hoje',
        interesses: f.getAll('interesses').filter((i) => INTERESSES.includes(i)),
        orcamento: orc !== null && orc !== '' && ORCAMENTOS.includes(Number(orc)) ? Number(orc) : null,
        semPreco: f.get('sem_preco') === '1',
        grupo: GRUPOS.includes(f.get('grupo')) ? f.get('grupo') : 'individual',
        mobilidade: f.getAll('mobilidade').filter((m) => MOBILIDADE.includes(m)),
        ambiente: AMBIENTES.includes(f.get('ambiente')) ? f.get('ambiente') : 'tanto_faz'
    };
}

function preencherFormulario(form, c) {
    const marcar = (name, valor) => {
        form.querySelectorAll(`[name="${name}"]`).forEach((i) => {
            i.checked = Array.isArray(valor) ? valor.includes(i.value) : i.value === String(valor);
        });
    };
    marcar('tempo', c.tempo);
    marcar('dia', c.dia);
    marcar('interesses', c.interesses);
    marcar('grupo', c.grupo);
    marcar('mobilidade', c.mobilidade);
    marcar('ambiente', c.ambiente);
    const orc = form.querySelector('[name="orcamento"]');
    if (orc) orc.value = c.orcamento === null ? '' : String(c.orcamento);
    const semPreco = form.querySelector('[name="sem_preco"]');
    if (semPreco) semPreco.checked = c.semPreco;
}

async function obterPrevisao() {
    if (!pedidoTempo) {
        pedidoTempo = fetchJsonWithMeta(FORECAST_URL, FORECAST_CACHE_KEY, FORECAST_TTL_MS);
        pedidoTempo.catch(() => { pedidoTempo = null; });
    }
    return pedidoTempo;
}

/** Previsão e avisos para o dia escolhido; null se não houver dados (sem rede, API em baixo). */
async function tempoDoDia(dia) {
    try {
        const { data, fetchedAt, stale } = await obterPrevisao();
        let avisos = [];
        if (dia === 'hoje') {
            try {
                avisos = (await getIpmaWarnings()).warnings;
            } catch {
                avisos = []; // os avisos são um extra
            }
        }
        const avaliacao = avaliarTempo(data?.daily, dia === 'amanha' ? 1 : 0, avisos);
        return avaliacao ? { ...avaliacao, avisos, meta: { fetchedAt, stale } } : null;
    } catch {
        return null;
    }
}

function nomeMotivoTempo(m) {
    return {
        rain: t('planner.weather_reason_rain', 'chuva prevista'),
        wind: t('planner.weather_reason_wind', 'vento forte'),
        warning: t('planner.weather_reason_warning', 'aviso do IPMA')
    }[m];
}

function mostrarTempo(tempo, c) {
    const caixa = $('planeador-tempo');
    if (!caixa) return;
    caixa.replaceChildren();
    caixa.hidden = false;
    const quando = c.dia === 'amanha' ? t('planner.tomorrow', 'amanhã') : t('planner.today', 'hoje');
    if (!tempo) {
        caixa.className = 'planeador-tempo';
        caixa.appendChild(el('p', '', t('planner.weather_unavailable', 'Previsão do tempo indisponível. Confirme o tempo antes de sair: abaixo há alternativas interiores.')));
        return;
    }
    caixa.className = tempo.mau ? 'planeador-tempo is-bad' : 'planeador-tempo';
    const partes = [];
    if (tempo.tmax !== null) partes.push(fill(t('planner.weather_max', 'máx. {v} °C'), { v: Math.round(tempo.tmax) }));
    if (tempo.prob !== null) partes.push(fill(t('planner.weather_rain_prob', 'probabilidade de chuva {v} %'), { v: Math.round(tempo.prob) }));
    if (tempo.vento !== null) partes.push(fill(t('planner.weather_wind', 'vento até {v} km/h'), { v: Math.round(tempo.vento) }));
    caixa.appendChild(el('p', '', fill(t('planner.weather_forecast', 'Previsão para {quando}: {resumo}.'), { quando, resumo: partes.join(' · ') })));
    if (tempo.mau) {
        const motivos = tempo.motivos.map(nomeMotivoTempo).join(', ');
        caixa.appendChild(el('p', 'planeador-tempo-alerta', c.ambiente === 'exterior'
            ? fill(t('planner.weather_bad_outdoor', 'Tempo pouco favorável ({motivos}). Mantivemos as atividades ao ar livre que pediu, mas veja as alternativas interiores.'), { motivos })
            : fill(t('planner.weather_bad', 'Tempo pouco favorável ({motivos}): demos prioridade a atividades interiores.'), { motivos })));
    }
    caixa.append(openMeteoSource(), freshnessNote(tempo.meta));
}

/** Ligação para outro site. Um URL que não seja http(s) (ex.: javascript: num JSON alterado) fica só texto. */
function linkExterno(texto, href) {
    if (!isHttpUrl(href)) return el('span', '', texto);
    const a = el('a', '', texto);
    a.href = href;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    return a;
}

function linhaDado(dl, rotulo, valor) {
    dl.append(el('dt', '', rotulo));
    const dd = el('dd');
    if (typeof valor === 'string') dd.textContent = valor;
    else dd.append(...valor.filter(Boolean));
    dl.appendChild(dd);
    return dd;
}

function blocoFonte(info, lang, { verificado = true } = {}) {
    if (!info?.fonte?.url) return null;
    const p = el('span', 'planeador-fonte');
    const rotulo = info.verificado && verificado
        ? fill(t('planner.verified_on', 'Verificado a {data} em'), { data: formatarData(info.verificado, lang) })
        : t('planner.confirm_at', 'Confirme em');
    p.append(`${rotulo} `, linkExterno(info.fonte.name, info.fonte.url));
    return p;
}

function textoAcessibilidade(a) {
    return {
        sim: t('planner.wheelchair_yes', 'Acessível em cadeira de rodas'),
        parcial: t('planner.wheelchair_partial', 'Acesso parcial em cadeira de rodas'),
        nao: t('planner.wheelchair_no', 'Sem acesso em cadeira de rodas')
    }[a.wheelchair];
}

function cartaoAtividade(a, lang, { numero } = {}) {
    const li = el('li', 'planeador-item');
    const titulo = el('h3', 'planeador-item-titulo');
    if (numero) titulo.appendChild(el('span', 'planeador-item-num', `${numero}`));
    titulo.append(txt(a.name, lang));
    li.append(titulo, el('p', 'planeador-item-resumo', txt(a.summary, lang)));

    const dl = el('dl', 'planeador-dados');
    linhaDado(dl, t('planner.where', 'Onde'), txt(a.place, lang));
    const duracao = formatarDuracao(a.duration_min);
    linhaDado(dl, t('planner.duration', 'Duração estimada'), a.travel_min
        ? fill(t('planner.duration_with_travel', '{dur} + {viagem} de deslocação'), { dur: duracao, viagem: formatarDuracao(a.travel_min) })
        : duracao);
    linhaDado(dl, t('planner.setting', 'Tipo'), {
        interior: t('planner.setting_interior', 'Interior'),
        exterior: t('planner.setting_exterior', 'Ao ar livre'),
        misto: t('planner.setting_mixed', 'Interior e ao ar livre')
    }[a.setting]);

    const preco = descreverPreco(a, lang);
    const ddPreco = linhaDado(dl, t('planner.price', 'Preço'), [
        el('span', `planeador-estado is-${preco.estado}`, preco.texto),
        preco.detalhe ? el('span', 'planeador-detalhe', preco.detalhe) : null,
        blocoFonte(preco, lang)
    ]);
    ddPreco.dataset.estado = preco.estado;

    const horario = descreverHorario(a, lang);
    const ddHorario = linhaDado(dl, t('planner.hours', 'Horário'), [
        el('span', `planeador-estado is-${horario.estado}`, horario.texto),
        blocoFonte(horario, lang)
    ]);
    ddHorario.dataset.estado = horario.estado;

    if (a.wheelchair) {
        linhaDado(dl, t('planner.accessibility', 'Acessibilidade'), [
            el('span', '', textoAcessibilidade(a)),
            a.wheelchair_note ? el('span', 'planeador-detalhe', txt(a.wheelchair_note, lang)) : null,
            a.wheelchair_source ? blocoFonte({ fonte: a.wheelchair_source }, lang) : null
        ]);
    }
    li.appendChild(dl);

    const links = el('p', 'planeador-links');
    const mapa = el('a', 'planeador-mapa', t('planner.view_on_map', 'Ver no mapa'));
    mapa.href = urlLocal({ lat: a.lat, lng: a.lng, nome: txt(a.name, lang) });
    links.appendChild(mapa);
    (a.links || []).forEach((l) => {
        // Só páginas do site, relativas de propósito (dentro de /en/ levam às inglesas); outras são ignoradas
        if (!isSameOriginUrl(l.href)) return;
        const link = el('a', '', txt(l.label, lang));
        link.href = l.href;
        links.append(' · ', link);
    });
    if (a.info_source) links.append(' · ', linkExterno(a.info_source.name, a.info_source.url));
    li.appendChild(links);
    return li;
}

function nomeMotivo(m) {
    return {
        temporarily_closed: t('planner.reason_temporarily_closed', 'temporariamente encerrado'),
        out_of_season: t('planner.reason_out_of_season', 'fora da época'),
        closed_day: t('planner.reason_closed_day', 'encerrado nesse dia'),
        weather: t('planner.reason_weather', 'ao ar livre, com tempo pouco favorável')
    }[m];
}

function tituloRoteiro(c) {
    const tempo = {
        60: t('planner.time_1h', '1 hora'),
        120: t('planner.time_2h', '2 horas'),
        240: t('planner.time_half_day', 'Meio dia'),
        480: t('planner.time_full_day', 'Dia inteiro')
    }[c.tempo];
    // Sem traduções carregadas, usa o texto da própria opção do formulário (já na língua da página)
    const rotulo = (i) => document.querySelector(`[name="interesses"][value="${i}"] + span`)?.textContent.trim() || i;
    const interesses = c.interesses.map((i) => t(`planner.interest_${i}`, rotulo(i))).join(', ');
    return fill(t('planner.fav_title', 'Roteiro: {tempo}{interesses}'), { tempo, interesses: interesses ? ` · ${interesses}` : '' });
}

function botaoGuardar(c) {
    const fm = window.favoritesManager;
    if (!fm) return null;
    const query = criteriosParaUrl(c);
    const id = `roteiro:${query}`;
    const btn = el('button', 'btn btn-secondary planeador-guardar');
    btn.type = 'button';
    const atualizar = () => {
        const guardado = fm.isFavorite(id);
        btn.setAttribute('aria-pressed', String(guardado));
        btn.textContent = guardado
            ? t('planner.saved', 'Roteiro guardado nos favoritos')
            : t('planner.save', 'Guardar roteiro nos favoritos');
    };
    btn.addEventListener('click', () => {
        if (fm.isFavorite(id)) {
            fm.removeFavorite(id);
        } else {
            fm.addFavorite(id, 'roteiro', tituloRoteiro(c), `planeador.html?${query}`, { criterios: query });
        }
        atualizar();
    });
    atualizar();
    return btn;
}

function mostrarResultado(plano, c, tempo) {
    const lang = currentLang();
    const secao = $('planeador-resultado');
    if (!secao) return;
    secao.replaceChildren();
    secao.hidden = false;

    const h2 = el('h2', '', t('planner.result_title', 'O seu roteiro'));
    h2.id = 'planeador-resultado-titulo';
    h2.tabIndex = -1;
    secao.appendChild(h2);

    if (!plano.roteiro.length) {
        secao.appendChild(el('p', 'planeador-vazio', t('planner.empty', 'Nenhuma atividade cabe nestes critérios. Experimente mais tempo, outros interesses, um orçamento maior ou incluir atividades com preço por confirmar.')));
    } else {
        const resumo = [
            fill(t('planner.summary_count', '{n} atividades'), { n: plano.roteiro.length }),
            fill(t('planner.summary_time', '{usado} de {total}'), { usado: formatarDuracao(plano.tempo), total: formatarDuracao(c.tempo) }),
            plano.custo.incompleto
                ? fill(t('planner.summary_cost_partial', 'custo conhecido por adulto: {valor} (mais preços por confirmar)'), { valor: formatarEuros(plano.custo.total, lang) })
                : fill(t('planner.summary_cost', 'custo estimado por adulto: {valor}'), { valor: formatarEuros(plano.custo.total, lang) })
        ];
        secao.appendChild(el('p', 'planeador-resumo', resumo.join(' · ')));
        const ol = el('ol', 'planeador-lista');
        plano.roteiro.forEach((a, i) => ol.appendChild(cartaoAtividade(a, lang, { numero: i + 1 })));
        secao.appendChild(ol);
        const guardar = botaoGuardar(c);
        if (guardar) secao.appendChild(guardar);
    }

    if (plano.alternativas.length) {
        const bloco = el('section', 'planeador-alternativas');
        bloco.setAttribute('aria-labelledby', 'planeador-alt-titulo');
        const titulo = el('h2', '', tempo?.mau
            ? t('planner.alternatives_bad_weather', 'Alternativas com mau tempo')
            : t('planner.alternatives_if_rain', 'Se o tempo mudar: alternativas interiores'));
        titulo.id = 'planeador-alt-titulo';
        const ul = el('ul', 'planeador-lista');
        plano.alternativas.forEach((a) => ul.appendChild(cartaoAtividade(a, lang)));
        bloco.append(titulo, ul);
        secao.appendChild(bloco);
    }

    // Só as que interessavam à pessoa (mesmos interesses) mas não podem ser feitas nesse dia
    const indisponiveis = plano.excluidas.filter((e) => nomeMotivo(e.motivo)
        && (!c.interesses.length || e.atividade.interests.some((i) => c.interesses.includes(i))));
    if (indisponiveis.length) {
        const bloco = el('section', 'planeador-fora');
        bloco.setAttribute('aria-labelledby', 'planeador-fora-titulo');
        const titulo = el('h3', '', t('planner.not_included', 'Não incluídas'));
        titulo.id = 'planeador-fora-titulo';
        const ul = el('ul');
        indisponiveis.forEach(({ atividade, motivo }) => {
            const li = el('li', '', `${txt(atividade.name, lang)}: ${nomeMotivo(motivo)}`);
            const fonte = atividade.status?.source;
            if (motivo === 'temporarily_closed' && fonte) li.append(' (', linkExterno(fonte.name, fonte.url), ')');
            ul.appendChild(li);
        });
        bloco.append(titulo, ul);
        secao.appendChild(bloco);
    }
}

async function gerar(c) {
    const resultado = $('planeador-resultado');
    const estado = $('planeador-estado');
    if (estado) estado.textContent = t('planner.loading', 'A preparar sugestões e a consultar a previsão…');
    const tempo = await tempoDoDia(c.dia);
    mostrarTempo(tempo, c);
    const plano = planear(atividades, c, contextoDia(c.dia), { mauTempo: !!tempo?.mau });
    mostrarResultado(plano, c, tempo);
    if (estado) {
        estado.textContent = plano.roteiro.length
            ? fill(t('planner.status_done', 'Roteiro com {n} atividades.'), { n: plano.roteiro.length })
            : t('planner.status_empty', 'Sem atividades para estes critérios.');
    }
    return { plano, tempo, resultado };
}

async function iniciar() {
    const form = $('planeador-form');
    if (!form) return;
    const estado = $('planeador-estado');
    try {
        const resposta = await fetch(siteUrl(DATA_URL));
        if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`);
        atividades = (await resposta.json()).activities || [];
    } catch (erro) {
        console.error('Planeador: não foi possível carregar as atividades', erro);
        if (estado) estado.textContent = t('planner.data_error', 'Não foi possível carregar as atividades. Verifique a ligação e recarregue a página.');
        form.querySelector('[type="submit"]')?.setAttribute('disabled', '');
        return;
    }

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const c = lerFormulario(form);
        history.replaceState(null, '', `${location.pathname}?${criteriosParaUrl(c)}`);
        await gerar(c);
        $('planeador-resultado-titulo')?.focus();
    });

    // Roteiro aberto a partir de um favorito ou de uma ligação partilhada
    if (new URLSearchParams(location.search).has('tempo')) {
        const c = criteriosDoUrl(location.search);
        preencherFormulario(form, c);
        await gerar(c);
    }
}

onReady(iniciar);
