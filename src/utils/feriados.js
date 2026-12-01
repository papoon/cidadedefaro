// feriados.js - Feriados nacionais de Portugal + feriado municipal de Faro, calculados localmente
// (funciona offline). O Carnaval não é feriado obrigatório, por isso não entra.
// Base legal: Código do Trabalho, art. 234.º (feriados obrigatórios). Faro: 7 de setembro.

import { lisbonNow } from '../data/barcos.js';

/** Domingo de Páscoa (calendário gregoriano, algoritmo de Meeus/Jones/Butcher). Devolve 'MM-DD'. */
export function easterSunday(year) {
    const a = year % 19;
    const b = Math.floor(year / 100);
    const c = year % 100;
    const d = Math.floor(b / 4);
    const e = b % 4;
    const f = Math.floor((b + 8) / 25);
    const g = Math.floor((b - f + 1) / 3);
    const h = (19 * a + b - d - g + 15) % 30;
    const i = Math.floor(c / 4);
    const k = c % 4;
    const l = (32 + 2 * e + 2 * i - h - k) % 7;
    const m = Math.floor((a + 11 * h + 22 * l) / 451);
    const month = Math.floor((h + l - 7 * m + 114) / 31);
    const day = ((h + l - 7 * m + 114) % 31) + 1;
    return `${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

/** 'MM-DD' deslocado `days` dias dentro de `year`. */
function shift(year, md, days) {
    const [m, d] = md.split('-').map(Number);
    const date = new Date(Date.UTC(year, m - 1, d + days));
    return `${String(date.getUTCMonth() + 1).padStart(2, '0')}-${String(date.getUTCDate()).padStart(2, '0')}`;
}

/** Lista ordenada de feriados de um ano: [{ date: 'MM-DD', key, municipal? }]. */
export function feriados(year) {
    const easter = easterSunday(year);
    return [
        { date: '01-01', key: 'new_year' },
        { date: shift(year, easter, -2), key: 'good_friday' },
        { date: easter, key: 'easter' },
        { date: '04-25', key: 'freedom_day' },
        { date: '05-01', key: 'labour_day' },
        { date: shift(year, easter, 60), key: 'corpus_christi' },
        { date: '06-10', key: 'portugal_day' },
        { date: '08-15', key: 'assumption' },
        { date: '09-07', key: 'faro_day', municipal: true },
        { date: '10-05', key: 'republic_day' },
        { date: '11-01', key: 'all_saints' },
        { date: '12-01', key: 'restoration' },
        { date: '12-08', key: 'immaculate_conception' },
        { date: '12-25', key: 'christmas' }
    ].sort((x, y) => x.date.localeCompare(y.date));
}

/** Feriado de hoje em Faro (hora de Lisboa), ou null. */
export function feriadoHoje(date = new Date()) {
    const { year, md } = lisbonNow(date);
    return feriados(year).find((f) => f.date === md) || null;
}
