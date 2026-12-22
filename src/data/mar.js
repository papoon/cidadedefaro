// mar.js - Estado do mar ao largo da Praia de Faro (praias.html)
// Fonte: Open-Meteo Marine API (https://open-meteo.com/en/docs/marine-weather-api), CC BY 4.0, sem chave.
// As marés vêm de sea_level_height_msl (modelo, resolução horária): são indicativas, não servem para navegar.

import { t, fill, el, currentLang, lisbonIso, fetchJsonWithMeta, onReady, openMeteoSource, freshnessNote } from '../utils/live-data.js';

const LAT = 36.99;  // mar ao largo da Praia de Faro
const LNG = -7.93;
const CACHE_KEY = 'guiafaro-marine-cache';
const CACHE_TTL_MS = 60 * 60 * 1000;

export const MARINE_URL =
    `https://marine-api.open-meteo.com/v1/marine?latitude=${LAT}&longitude=${LNG}` +
    '&current=wave_height,wave_period,sea_surface_temperature' +
    '&hourly=sea_level_height_msl&timezone=Europe%2FLisbon&forecast_days=3';

/**
 * Próxima maré cheia e vazia depois de `nowIso`, a partir de uma série horária do nível do mar.
 * Um extremo é um ponto maior (ou menor) que o anterior e pelo menos igual ao seguinte.
 * @returns {{ high: {time, level}|null, low: {time, level}|null }}
 */
export function nextTides(times, levels, nowIso) {
    let high = null;
    let low = null;
    for (let i = 1; i < times.length - 1 && (!high || !low); i++) {
        const [prev, cur, next] = [levels[i - 1], levels[i], levels[i + 1]];
        if (times[i] <= nowIso || cur == null || prev == null || next == null) continue;
        if (!high && cur > prev && cur >= next) high = { time: times[i], level: cur };
        if (!low && cur < prev && cur <= next) low = { time: times[i], level: cur };
    }
    return { high, low };
}

/** Normaliza a resposta da API; devolve null se faltar o essencial. */
export function parseMarine(data, nowIso = lisbonIso()) {
    const current = data?.current;
    if (!current) return null;
    const hourly = data.hourly || {};
    const tides = Array.isArray(hourly.time) && Array.isArray(hourly.sea_level_height_msl)
        ? nextTides(hourly.time, hourly.sea_level_height_msl, nowIso)
        : { high: null, low: null };
    return {
        waveHeight: current.wave_height ?? null,
        wavePeriod: current.wave_period ?? null,
        waterTemp: current.sea_surface_temperature ?? null,
        ...tides
    };
}

const num = (value, digits) =>
    value.toLocaleString(currentLang() === 'en' ? 'en-GB' : 'pt-PT', { maximumFractionDigits: digits, minimumFractionDigits: digits });

function tideText(tide, nowIso) {
    const hour = tide.time.slice(11, 16);
    const sameDay = tide.time.slice(0, 10) === nowIso.slice(0, 10);
    return sameDay
        ? fill(t('sea.tide_today', 'por volta das {time}'), { time: hour })
        : fill(t('sea.tide_tomorrow', 'amanhã, por volta das {time}'), { time: hour });
}

function render(container, sea, meta) {
    const nowIso = lisbonIso();
    const list = el('dl', 'live-data-list');
    const row = (label, value) => {
        list.appendChild(el('dt', null, label));
        list.appendChild(el('dd', null, value));
    };

    if (sea.waveHeight != null) {
        const period = sea.wavePeriod != null
            ? ' ' + fill(t('sea.wave_period', '(período de {s} s)'), { s: num(sea.wavePeriod, 0) })
            : '';
        row(t('sea.waves', 'Ondulação'), `${num(sea.waveHeight, 1)} m${period}`);
    }
    if (sea.waterTemp != null) row(t('sea.water_temp', 'Temperatura da água'), `${num(sea.waterTemp, 0)} °C`);
    if (sea.high) row(t('sea.high_tide', 'Próxima maré cheia'), tideText(sea.high, nowIso));
    if (sea.low) row(t('sea.low_tide', 'Próxima maré vazia'), tideText(sea.low, nowIso));

    const note = el('p', 'live-data-note', t('sea.tide_note', 'Valores de modelo, indicativos. Não use para navegação.'));
    container.replaceChildren(list, note, openMeteoSource(), freshnessNote(meta));
}

/**
 * Estado do mar (cache de 1 h; sem rede, os últimos dados até 24 h, marcados como antigos)
 * @returns {Promise<{sea: Object, meta: {fetchedAt: number, stale: boolean}}>} Rejeita sem dados
 */
export async function loadSea() {
    const { data, fetchedAt, stale } = await fetchJsonWithMeta(MARINE_URL, CACHE_KEY, CACHE_TTL_MS);
    const sea = parseMarine(data);
    if (!sea) throw new Error('sem dados do mar');
    return { sea, meta: { fetchedAt, stale } };
}

async function init() {
    const container = document.getElementById('sea-conditions');
    if (!container) return;
    let sea = null;
    let meta = null;
    const show = () => {
        if (sea) render(container, sea, meta);
        else container.replaceChildren(el('p', 'live-data-note', t('sea.unavailable', 'Dados do mar indisponíveis de momento.')));
    };
    try {
        ({ sea, meta } = await loadSea());
    } catch (error) {
        console.warn('Erro ao carregar o estado do mar:', error);
    }
    show();
    // Re-renderizar quando as traduções chegam ou a língua muda
    document.addEventListener('i18nLoaded', show);
}

onReady(init);
