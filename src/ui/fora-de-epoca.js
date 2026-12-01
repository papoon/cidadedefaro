// fora-de-epoca.js - Destaca, em oque-fazer-hoje.html, o painel que se aplica hoje
// (domingo e/ou fora de época), com base na data em Lisboa.
//
// Fora de época = 1 nov – 30 abr: coincide com o período sem barcos de Faro para o
// Farol/Culatra (assets/data/barcos.json, horário da Câmara) e sem nadadores-salvadores.

import { lisbonNow } from '../data/barcos.js';
import { feriadoHoje } from '../utils/feriados.js';

export function lisbonWeekday(date = new Date()) {
    return new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Lisbon', weekday: 'short' }).format(date);
}

/** { domingo, foraDeEpoca, feriado } para um instante (feriado = { date, key } ou null). */
export function contextoHoje(date = new Date()) {
    const { md } = lisbonNow(date);
    return {
        domingo: lisbonWeekday(date) === 'Sun',
        foraDeEpoca: md < '05-01' || md > '10-31',
        feriado: feriadoHoje(date)
    };
}

function marcar(painel) {
    if (!painel || painel.classList.contains('is-today')) return;
    painel.classList.add('is-today');
    const badge = document.createElement('span');
    badge.className = 'today-badge';
    badge.setAttribute('data-i18n', 'off_season.today_badge');
    badge.textContent = window.i18n?.t('off_season.today_badge') || 'Aplica-se hoje';
    painel.querySelector('h3')?.appendChild(badge);
}

// Num feriado o comércio e os serviços seguem, em geral, o horário de domingo:
// destaca o painel de domingo e junta um badge com o nome do feriado.
function marcarFeriado(painel, feriado) {
    if (!painel) return;
    marcar(painel);
    const badge = document.createElement('span');
    badge.className = 'today-badge holiday-badge';
    const update = () => {
        const label = window.i18n?.t('holidays.badge') || 'Feriado';
        const name = window.i18n?.t(`holidays.names.${feriado.key}`) || '';
        badge.textContent = name ? `${label}: ${name}` : label;
    };
    update();
    document.addEventListener('i18nLoaded', update);
    painel.querySelector('h3')?.appendChild(badge);
}

function init() {
    const { domingo, foraDeEpoca, feriado } = contextoHoje();
    if (domingo) marcar(document.getElementById('painel-domingo'));
    if (feriado) marcarFeriado(document.getElementById('painel-domingo'), feriado);
    if (foraDeEpoca) marcar(document.getElementById('painel-fora-epoca'));
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
