// ar-uv.js - Índice UV (praias.html) e qualidade do ar / pólenes (saude.html) em Faro
// Fonte: Open-Meteo Air Quality API (https://open-meteo.com/en/docs/air-quality-api), dados CAMS, CC BY 4.0, sem chave.

import { t, el, currentLang, fetchJsonWithMeta, onReady, openMeteoSource, freshnessNote } from '../utils/live-data.js';

const LAT = 37.02;
const LNG = -7.93;
const CACHE_KEY = 'guiafaro-air-cache';
const CACHE_TTL_MS = 60 * 60 * 1000;

export const AIR_URL =
    `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${LAT}&longitude=${LNG}` +
    '&current=uv_index,european_aqi,pm2_5,pm10,grass_pollen,olive_pollen' +
    '&daily=uv_index_max&timezone=Europe%2FLisbon&forecast_days=1';

// Cores: ok / warn / danger reutilizam os tokens do design system (claro e escuro).
const TONE = { low: 'ok', moderate: 'warn', high: 'danger', very_high: 'danger', extreme: 'danger',
    good: 'ok', fair: 'ok', poor: 'danger', very_poor: 'danger', extremely_poor: 'danger' };

/** Categoria OMS do índice UV: low (0-2), moderate (3-5), high (6-7), very_high (8-10), extreme (11+). */
export function uvLevel(index) {
    if (index == null || Number.isNaN(index)) return null;
    const uv = Math.round(index);
    if (uv <= 2) return 'low';
    if (uv <= 5) return 'moderate';
    if (uv <= 7) return 'high';
    if (uv <= 10) return 'very_high';
    return 'extreme';
}

/** Categoria do Índice Europeu de Qualidade do Ar (EAQI, 0-100+). */
export function aqiLevel(eaqi) {
    if (eaqi == null || Number.isNaN(eaqi)) return null;
    if (eaqi <= 20) return 'good';
    if (eaqi <= 40) return 'fair';
    if (eaqi <= 60) return 'moderate';
    if (eaqi <= 80) return 'poor';
    if (eaqi <= 100) return 'very_poor';
    return 'extremely_poor';
}

/** Normaliza a resposta da API; devolve null se faltar o essencial. */
export function parseAir(data) {
    const c = data?.current;
    if (!c) return null;
    return {
        uvNow: c.uv_index ?? null,
        uvMaxToday: data.daily?.uv_index_max?.[0] ?? null,
        aqi: c.european_aqi ?? null,
        pm25: c.pm2_5 ?? null,
        pm10: c.pm10 ?? null,
        pollen: { grass: c.grass_pollen ?? null, olive: c.olive_pollen ?? null }
    };
}

const num = (value) => Math.round(value).toLocaleString(currentLang() === 'en' ? 'en-GB' : 'pt-PT');

// Each key written out from its group: the build keeps in the runtime dictionary only the keys
// it finds in the source, and a template that starts with a variable (`${group}.level_…`) names
// none (scripts/runtime-dictionary.mjs)
const LEVEL_KEY = {
    uv: (level) => `uv.level_${level}`,
    air: (level) => `air.level_${level}`
};

function levelBadge(group, level) {
    const badge = el('span', `level-badge level-${TONE[level]}`, t(LEVEL_KEY[group](level), level));
    return badge;
}

function valueWithLevel(value, group, level) {
    const dd = el('dd');
    dd.appendChild(document.createTextNode(value + ' '));
    if (level) dd.appendChild(levelBadge(group, level));
    return dd;
}

function renderUv(container, air, meta) {
    if (air.uvMaxToday == null) throw new Error('sem uv_index_max');
    const level = uvLevel(air.uvMaxToday);
    const list = el('dl', 'live-data-list');
    list.appendChild(el('dt', null, t('uv.max_today', 'Índice UV máximo hoje')));
    list.appendChild(valueWithLevel(num(air.uvMaxToday), 'uv', level));
    container.replaceChildren(list, el('p', null, t(`uv.advice_${level}`, '')), openMeteoSource(), freshnessNote(meta));
}

function renderAir(container, air, meta) {
    const list = el('dl', 'live-data-list');
    if (air.aqi != null) {
        list.appendChild(el('dt', null, t('air.aqi', 'Qualidade do ar (índice europeu)')));
        list.appendChild(valueWithLevel(num(air.aqi), 'air', aqiLevel(air.aqi)));
    }
    if (air.pm25 != null) {
        list.appendChild(el('dt', null, t('air.pm25', 'Partículas finas PM2.5')));
        list.appendChild(el('dd', null, `${num(air.pm25)} µg/m³`));
    }
    if (air.pm10 != null) {
        list.appendChild(el('dt', null, t('air.pm10', 'Partículas PM10')));
        list.appendChild(el('dd', null, `${num(air.pm10)} µg/m³`));
    }
    if (air.uvNow != null) {
        list.appendChild(el('dt', null, t('uv.now', 'Índice UV agora')));
        list.appendChild(valueWithLevel(num(air.uvNow), 'uv', uvLevel(air.uvNow)));
    }
    // Pólenes: só mostrar os que estão presentes no ar (fora de época vêm a 0)
    const pollens = Object.entries(air.pollen).filter(([, v]) => v != null && v >= 1);
    if (pollens.length) {
        pollens.forEach(([type, value]) => {
            list.appendChild(el('dt', null, t(`air.pollen_${type}`, type)));
            list.appendChild(el('dd', null, `${num(value)} ${t('air.pollen_unit', 'grãos/m³')}`));
        });
    } else {
        list.appendChild(el('dt', null, t('air.pollen', 'Pólenes')));
        list.appendChild(el('dd', null, t('air.pollen_none', 'Sem pólen relevante no ar neste momento.')));
    }
    if (!list.children.length) throw new Error('sem dados de qualidade do ar');
    container.replaceChildren(list, el('p', 'live-data-note', t('air.note', 'Valores de modelo (CAMS) para a zona de Faro.')), openMeteoSource(), freshnessNote(meta));
}

/**
 * UV e qualidade do ar (cache de 1 h; sem rede, os últimos dados até 24 h, marcados como antigos)
 * @returns {Promise<{air: Object, meta: {fetchedAt: number, stale: boolean}}>} Rejeita sem dados
 */
export async function loadAir() {
    const { data, fetchedAt, stale } = await fetchJsonWithMeta(AIR_URL, CACHE_KEY, CACHE_TTL_MS);
    const air = parseAir(data);
    if (!air) throw new Error('sem dados de qualidade do ar');
    return { air, meta: { fetchedAt, stale } };
}

async function init() {
    const uvBox = document.getElementById('uv-today');
    const airBox = document.getElementById('air-quality');
    if (!uvBox && !airBox) return;

    let air = null;
    let meta = null;
    try {
        ({ air, meta } = await loadAir());
    } catch (error) {
        console.warn('Erro ao carregar UV / qualidade do ar:', error);
    }

    const show = () => {
        [[uvBox, renderUv], [airBox, renderAir]].forEach(([box, render]) => {
            if (!box) return;
            try {
                if (!air) throw new Error('sem dados');
                render(box, air, meta);
            } catch (error) {
                box.replaceChildren(el('p', 'live-data-note', t('air.unavailable', 'Dados indisponíveis de momento.')));
            }
        });
    };
    show();
    // Re-renderizar quando as traduções chegam ou a língua muda
    document.addEventListener('i18nLoaded', show);
}

onReady(init);
