// faro-agora.js - Secção "Faro Agora" da página inicial (index.html).
//
// Preenche os cartões com dados do momento, cada um com a fonte e a hora da atualização:
//  - avisos meteorológicos do IPMA para o distrito (src/data/avisos-ipma.js);
//  - praias: UV máximo, mar (Open-Meteo) e último barco de regresso (assets/data/barcos.json);
//  - hoje: dia da semana, feriado, domingo e época (src/ui/fora-de-epoca.js).
// O tempo é preenchido por src/data/tempo.js; farmácias e transportes são estáticos.
// Sem rede mostra os últimos dados guardados, marcados como desatualizados, ou uma
// mensagem de fonte indisponível. Tudo construído com createElement/textContent.

import { t, fill, el, currentLang, onReady, sourceLine, openMeteoSource, freshnessNote } from '../utils/live-data.js';
import { getIpmaWarnings, toAlert, formatTime } from '../data/avisos-ipma.js';
import { loadAir, uvLevel } from '../data/ar-uv.js';
import { loadSea } from '../data/mar.js';
import { lisbonNow, routeStatus } from '../data/barcos.js';
import { contextoHoje } from './fora-de-epoca.js';
import { isStale, VERIFIED_MAX_DAYS } from '../utils/stale.js';
import { siteUrl } from '../utils/site-root.js';

const LEVEL_TONE = { yellow: 'warn', orange: 'danger', red: 'danger' };
const UV_TONE = { low: 'ok', moderate: 'warn', high: 'danger', very_high: 'danger', extreme: 'danger' };

const locale = () => (currentLang() === 'en' ? 'en-GB' : 'pt-PT');

function unavailable(text) {
    return el('p', 'agora-unavailable', text);
}

function badge(text, tone) {
    return el('span', `level-badge level-${tone}`, text);
}

/**
 * Junta a informação de hora de várias fontes: a mais antiga, e desatualizada se alguma estiver
 * @param {Array<{fetchedAt: number, stale: boolean}>} metas
 */
export function combineMeta(metas) {
    const list = metas.filter(Boolean);
    if (!list.length) return null;
    return {
        fetchedAt: Math.min(...list.map((m) => m.fetchedAt)),
        stale: list.some((m) => m.stale)
    };
}

// ---------- Data de hoje ----------

export function todayLabel(date = new Date(), lang = currentLang()) {
    const text = date.toLocaleDateString(lang === 'en' ? 'en-GB' : 'pt-PT', {
        timeZone: 'Europe/Lisbon', weekday: 'long', day: 'numeric', month: 'long'
    });
    return text.charAt(0).toUpperCase() + text.slice(1);
}

function renderDate() {
    const node = document.getElementById('faro-agora-date');
    if (node) node.textContent = todayLabel();
}

// ---------- Avisos IPMA ----------

/** Corpo do cartão de avisos a partir do resultado de getIpmaWarnings(), ou null se falhou. */
export function renderWarnings(container, result, now = Date.now()) {
    if (!result) {
        container.replaceChildren(
            unavailable(t('faro_now.warnings_unavailable', 'Não foi possível verificar os avisos do IPMA de momento. Consulte ipma.pt antes de planear o dia.'))
        );
        return;
    }

    const lang = currentLang();
    const nodes = [];
    // Vindos da cache, alguns avisos podem já ter terminado
    const active = result.warnings.filter((w) => w.end > now);
    if (!active.length) {
        const none = el('p', 'agora-ok');
        none.append(badge(t('faro_now.warnings_none_badge', 'Sem avisos'), 'ok'), ' ',
            t('faro_now.warnings_none', 'Nenhum aviso amarelo, laranja ou vermelho para o distrito de Faro nas próximas 24 horas.'));
        nodes.push(none);
    } else {
        const list = el('ul', 'agora-warnings');
        active.forEach((warning) => {
            const alert = toAlert(warning, (key) => window.i18n?.t(key) || null, lang, now);
            const item = el('li');
            const levelName = t(`ipma_warnings.level_${warning.level}`, warning.level);
            item.append(badge(levelName, LEVEL_TONE[warning.level] || 'warn'), ' ', el('strong', null, alert.title));
            const when = warning.start > now
                ? fill(t('ipma_warnings.when_future', 'De {start} até {end}'), { start: formatTime(warning.start, lang), end: formatTime(warning.end, lang) })
                : fill(t('ipma_warnings.when_now', 'Em vigor até {end}'), { end: formatTime(warning.end, lang) });
            item.append(el('span', 'agora-when', when));
            list.append(item);
        });
        nodes.push(list);
    }
    nodes.push(sourceLine('IPMA', 'https://www.ipma.pt/'), freshnessNote(result));
    container.replaceChildren(...nodes);
}

// ---------- Praias ----------

function ferryLine(route, now) {
    const name = route.name[currentLang()] || route.name.pt;
    const status = routeStatus(route, now);
    const item = el('li');
    item.append(el('strong', null, `${name}: `));
    if (!status.inSeason) {
        item.append(t('faro_now.ferry_none', 'sem barcos hoje'));
    } else if (status.lastBackPassed) {
        item.append(fill(t('faro_now.ferry_last_passed', 'o último regresso ({time}) já partiu'), { time: status.lastBack }));
    } else {
        item.append(fill(t('faro_now.ferry_last', 'último regresso às {time}'), { time: status.lastBack }));
    }
    return item;
}

/**
 * Corpo do cartão de praias.
 * @param {HTMLElement} container
 * @param {{air: ?Object, airMeta: ?Object, sea: ?Object, seaMeta: ?Object, ferries: ?Object}} data
 *        Cada parte é null se a respetiva fonte falhou
 * @param {Date} [today]
 */
export function renderBeaches(container, { air, airMeta, sea, seaMeta, ferries }, today = new Date()) {
    const nodes = [];
    const fmt = (value, digits = 0) => value.toLocaleString(locale(), { maximumFractionDigits: digits, minimumFractionDigits: digits });

    // UV e mar (Open-Meteo)
    const list = el('dl', 'live-data-list');
    if (air?.uvMaxToday != null) {
        const level = uvLevel(air.uvMaxToday);
        const dd = el('dd', null, `${fmt(Math.round(air.uvMaxToday))} `);
        dd.append(badge(t(`uv.level_${level}`, level), UV_TONE[level]));
        list.append(el('dt', null, t('uv.max_today', 'Índice UV máximo hoje')), dd);
    }
    if (sea?.waterTemp != null) list.append(el('dt', null, t('sea.water_temp', 'Temperatura da água')), el('dd', null, `${fmt(sea.waterTemp)} °C`));
    if (sea?.waveHeight != null) list.append(el('dt', null, t('sea.waves', 'Ondulação')), el('dd', null, `${fmt(sea.waveHeight, 1)} m`));

    if (list.children.length) {
        nodes.push(list, openMeteoSource(), freshnessNote(combineMeta([air && airMeta, sea && seaMeta])));
    } else {
        nodes.push(unavailable(t('faro_now.sea_unavailable', 'Dados do mar e do UV indisponíveis de momento.')));
    }

    // Barcos (horário transcrito à mão: data de verificação em vez de hora)
    if (ferries) {
        const now = lisbonNow(today);
        nodes.push(el('p', 'agora-subtitle', t('faro_now.ferries_title', 'Barcos de Faro para as ilhas')));
        const routes = el('ul', 'agora-list');
        ferries.routes.forEach((route) => routes.append(ferryLine(route, now)));
        nodes.push(routes);

        const verifiedDate = new Date(`${ferries.verified}T12:00:00Z`).toLocaleDateString(locale(), { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
        nodes.push(sourceLine(t('faro_now.ferry_source', 'Horário da Câmara de Faro'), ferries.source.url,
            ' · ' + fill(t('faro_now.verified_on', 'verificado a {date}'), { date: verifiedDate })));
        if (now.year > ferries.year || isStale(ferries.verified, today, VERIFIED_MAX_DAYS)) {
            const warning = el('p', 'live-data-updated is-stale',
                fill(t('beaches.outdated', 'Horário de {year}: confirme junto do operador se já existe horário novo.'), { year: ferries.year }));
            warning.setAttribute('role', 'note');
            nodes.push(warning);
        }
    } else {
        nodes.push(unavailable(t('faro_now.ferries_unavailable', 'Horários dos barcos indisponíveis de momento.')));
    }

    container.replaceChildren(...nodes);
}

async function loadFerries() {
    const response = await fetch(siteUrl('assets/data/barcos.json'));
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    if (!Array.isArray(data?.routes)) throw new Error('barcos.json sem routes');
    return data;
}

// ---------- Hoje ----------

/**
 * Frases sobre o dia de hoje: feriado, domingo, época dos barcos/praias
 * @param {Date} [date]
 * @returns {Array<string>}
 */
export function todayNotes(date = new Date()) {
    const { domingo, foraDeEpoca, feriado } = contextoHoje(date);
    const notes = [];
    if (feriado) {
        const name = t(`holidays.names.${feriado.key}`, '');
        notes.push(fill(t('faro_now.today_holiday', 'Feriado{name}: muitas lojas e serviços seguem o horário de domingo.'), { name: name ? ` (${name})` : '' }));
    } else if (domingo) {
        notes.push(t('faro_now.today_sunday', 'Domingo: muitas lojas e serviços públicos estão fechados ou com horário reduzido.'));
    } else {
        notes.push(t('faro_now.today_weekday', 'Dia útil: serviços públicos e comércio com o horário habitual.'));
    }
    notes.push(foraDeEpoca
        ? t('faro_now.today_off_season', 'Fora de época (novembro a abril): sem barcos da Câmara para o Farol e a Culatra, e praias sem nadadores-salvadores.')
        : t('faro_now.today_season', 'Época dos barcos para as ilhas (maio a outubro): veja o último regresso antes de sair.'));
    return notes;
}

function renderToday(container) {
    const list = el('ul', 'agora-list');
    todayNotes().forEach((note) => list.append(el('li', null, note)));
    container.replaceChildren(list);
}

// ---------- Arranque ----------

async function init() {
    const warningsBox = document.querySelector('[data-agora="warnings"]');
    const beachesBox = document.querySelector('[data-agora="beaches"]');
    const todayBox = document.querySelector('[data-agora="today"]');
    if (!warningsBox && !beachesBox && !todayBox) return;

    let warnings = null;       // null também quando a fonte falhou
    let warningsLoaded = false;
    let beaches = null;

    const show = () => {
        renderDate();
        if (todayBox) renderToday(todayBox);
        if (warningsBox && warningsLoaded) renderWarnings(warningsBox, warnings);
        if (beachesBox && beaches) renderBeaches(beachesBox, beaches);
    };

    renderDate();
    if (todayBox) renderToday(todayBox);

    const warningsDone = warningsBox
        ? getIpmaWarnings().then((r) => r, (error) => { console.warn('Faro Agora: avisos IPMA indisponíveis', error); return null; })
            .then((r) => { warnings = r; warningsLoaded = true; renderWarnings(warningsBox, r); })
        : Promise.resolve();

    const beachesDone = beachesBox
        ? Promise.allSettled([loadAir(), loadSea(), loadFerries()]).then(([airR, seaR, ferriesR]) => {
            beaches = {
                air: airR.value?.air ?? null,
                airMeta: airR.value?.meta ?? null,
                sea: seaR.value?.sea ?? null,
                seaMeta: seaR.value?.meta ?? null,
                ferries: ferriesR.value ?? null
            };
            renderBeaches(beachesBox, beaches);
        })
        : Promise.resolve();

    // Re-renderizar quando as traduções chegam ou a língua muda
    document.addEventListener('i18nLoaded', show);
    await Promise.all([warningsDone, beachesDone]);
}

onReady(init);
