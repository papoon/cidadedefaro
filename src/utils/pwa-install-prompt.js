// pwa-install-prompt.js - Convite discreto para instalar a app: uma barra no fundo do ecrã,
// não uma janela modal. A página continua utilizável e a barra não tira o foco a ninguém.
//
// Quando aparece: num telemóvel ou tablet, com o site ainda não instalado, a partir da segunda
// visita (sessão do navegador), no máximo uma vez por visita e nunca nas páginas de saúde (quem
// lá chega pode estar com pressa). "Agora não" adia o convite 30 dias (também se recusar o pedido
// do navegador); "Não mostrar novamente" é para sempre; Esc só a fecha nesta visita.
// Android/Chrome: "Instalar" abre o pedido de instalação do navegador (beforeinstallprompt).
// iOS: não há esse pedido; "Como instalar" mostra os passos.
//
// Fica no dispositivo (política de privacidade, privacy.local_data_item2): se o site já foi
// visitado, e se o convite foi adiado (até quando) ou dispensado.

import { siteUrl } from './site-root.js';

const DISMISSED_KEY = 'guiafaro-pwa-install-dismissed';         // 'true': não mostrar mais
const SNOOZED_UNTIL_KEY = 'guiafaro-pwa-install-snoozed-until'; // data (ms) até à qual não aparece
const SEEN_KEY = 'guiafaro-visited-before';                     // '1' a partir da primeira visita
const VISIT_KEY = 'guiafaro-visit';                             // sessionStorage: 'first' | 'returning'
const SHOWN_KEY = 'guiafaro-pwa-install-shown';                 // sessionStorage: já apareceu nesta visita

export const SNOOZE_DAYS = 30;
export const NO_PROMPT_PAGES = new Set(['saude.html', 'saude-onde-ir-agora.html']);
const SHOW_DELAY_MS = 2000;
const DAY_MS = 24 * 60 * 60 * 1000;

// ---------- regras (puras, testadas em tests/pwa-install-prompt.test.js) ----------

/** Página atual a partir do caminho do URL ("/en/saude.html" → "saude.html"; "/" → "index.html"). */
export function pageName(pathname) {
    return String(pathname).split('/').pop() || 'index.html';
}

/**
 * Regista a visita na primeira página de cada sessão e diz se o site já tinha sido visitado antes.
 * Guarda só isso (não conta visitas nem páginas).
 * @param {Storage} local - localStorage
 * @param {Storage} session - sessionStorage
 */
export function isReturningVisit(local, session) {
    let visit = session.getItem(VISIT_KEY);
    if (visit !== 'first' && visit !== 'returning') {
        visit = local.getItem(SEEN_KEY) ? 'returning' : 'first';
        session.setItem(VISIT_KEY, visit);
        local.setItem(SEEN_KEY, '1');
    }
    return visit === 'returning';
}

/** Se o convite pode aparecer agora. */
export function shouldOffer({ returning, dismissed, snoozedUntil = 0, shownThisVisit, page, now = Date.now() }) {
    return Boolean(returning) && !dismissed && !shownThisVisit && !(snoozedUntil > now) && !NO_PROMPT_PAGES.has(page);
}

/** Até quando (ms) "Agora não" adia o convite. */
export function snoozeUntil(now = Date.now(), days = SNOOZE_DAYS) {
    return now + days * DAY_MS;
}

// ---------- browser ----------

const isIOSDevice = () => /iPhone|iPad|iPod/i.test(navigator.userAgent)
    // iPadOS identifica-se como Mac
    || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);

const isMobileDevice = () => /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) || isIOSDevice();

const isAppInstalled = () => Boolean(window.matchMedia?.('(display-mode: standalone)').matches)
    || window.navigator.standalone === true
    || document.referrer.includes('android-app://');

// localStorage/sessionStorage, ou null se o navegador não os deixar usar (sem eles a escolha
// "Agora não" não ficava guardada e o convite voltava sempre)
function storage(name) {
    try {
        const s = window[name];
        s.setItem('guiafaro-test', '1');
        s.removeItem('guiafaro-test');
        return s;
    } catch (e) {
        return null;
    }
}

// Texto traduzido, com o português como reserva enquanto o JSON do idioma não chega.
// O data-i18n fica no elemento para o i18n.js o traduzir se o JSON chegar depois.
function textEl(tag, className, key, fallback) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    node.setAttribute('data-i18n', key);
    node.textContent = window.i18n?.t?.(key) || fallback;
    return node;
}

let local = null;
let session = null;
let deferredPrompt = null;
let bar = null;

function canOffer() {
    return shouldOffer({
        returning: session.getItem(VISIT_KEY) === 'returning',
        dismissed: local.getItem(DISMISSED_KEY) === 'true',
        snoozedUntil: Number(local.getItem(SNOOZED_UNTIL_KEY)) || 0,
        shownThisVisit: session.getItem(SHOWN_KEY) === '1',
        page: pageName(location.pathname)
    });
}

function snooze() {
    local.setItem(SNOOZED_UNTIL_KEY, String(snoozeUntil()));
}

function hide() {
    if (!bar) return;
    const hadFocus = bar.contains(document.activeElement);
    bar.remove();
    bar = null;
    // O botão que tinha o foco desapareceu: continuar no conteúdo, sem saltar na página
    const main = document.getElementById('main-content');
    if (hadFocus && main) {
        main.setAttribute('tabindex', '-1');
        main.focus({ preventScroll: true });
        main.addEventListener('blur', () => main.removeAttribute('tabindex'), { once: true });
    }
}

async function install() {
    const prompt = deferredPrompt;
    deferredPrompt = null;
    if (prompt) {
        try {
            prompt.prompt();
            const { outcome } = await prompt.userChoice;
            if (outcome !== 'accepted') snooze();
        } catch (error) {
            console.error('Erro ao pedir a instalação:', error);
        }
    }
    hide();
}

function buildBar(ios) {
    const aside = document.createElement('aside');
    aside.className = 'pwa-install-bar';
    aside.id = 'pwa-install-bar';
    aside.setAttribute('aria-labelledby', 'pwa-install-title');

    const icon = document.createElement('img');
    icon.className = 'pwa-install-icon';
    icon.src = siteUrl('assets/branding/pwa/icon-192x192.png');
    icon.alt = '';
    icon.width = 40;
    icon.height = 40;

    const text = document.createElement('div');
    const title = textEl('p', 'pwa-install-title', 'pwa_install.bar_title', 'Instalar o Faro Formoso');
    title.id = 'pwa-install-title';
    text.append(title, textEl('p', 'pwa-install-desc', 'pwa_install.bar_description',
        'Abre como uma app no ecrã principal e funciona mesmo sem rede.'));

    const main = ios
        ? textEl('button', 'btn btn-primary', 'pwa_install.ios_how_button', 'Como instalar')
        : textEl('button', 'btn btn-primary', 'pwa_install.install_button', 'Instalar');
    const later = textEl('button', 'btn btn-secondary', 'pwa_install.later_button', 'Agora não');
    const never = textEl('button', 'pwa-install-never', 'pwa_install.dont_show_button', 'Não mostrar novamente');
    const actions = document.createElement('div');
    actions.className = 'pwa-install-actions';
    for (const button of [main, later, never]) button.type = 'button';
    actions.append(main, later);

    aside.append(icon, text, actions);

    if (ios) {
        const steps = document.createElement('ol');
        steps.className = 'pwa-install-steps';
        steps.id = 'pwa-install-steps';
        steps.hidden = true;
        steps.append(
            textEl('li', '', 'pwa_install.ios_step_1', 'No Safari, toque em Partilhar (o quadrado com uma seta para cima; pode estar no menu ⋯).'),
            textEl('li', '', 'pwa_install.ios_step_2', 'Escolha «Adicionar ao ecrã principal».'),
            textEl('li', '', 'pwa_install.ios_step_3', 'Confirme em «Adicionar».')
        );
        main.setAttribute('aria-expanded', 'false');
        main.setAttribute('aria-controls', steps.id);
        main.addEventListener('click', () => {
            steps.hidden = !steps.hidden;
            main.setAttribute('aria-expanded', String(!steps.hidden));
        });
        // Logo a seguir ao botão que os mostra
        aside.append(steps);
    } else {
        main.addEventListener('click', install);
    }
    aside.append(never);

    later.addEventListener('click', () => {
        snooze();
        hide();
    });
    never.addEventListener('click', () => {
        local.setItem(DISMISSED_KEY, 'true');
        hide();
    });
    aside.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') hide();
    });
    return aside;
}

function show(ios) {
    // Volta a confirmar: pode ter sido dispensado noutro separador entretanto
    if (bar || !canOffer() || (!ios && !deferredPrompt)) return;
    bar = buildBar(ios);
    document.body.appendChild(bar);
    session.setItem(SHOWN_KEY, '1');
}

function initPWAInstallPrompt() {
    if (!isMobileDevice() || isAppInstalled()) return;
    local = storage('localStorage');
    session = storage('sessionStorage');
    if (!local || !session) return;

    isReturningVisit(local, session);

    if (isIOSDevice()) {
        if (canOffer()) setTimeout(() => show(true), SHOW_DELAY_MS);
        return;
    }

    window.addEventListener('beforeinstallprompt', (e) => {
        // Sem o aviso de instalação do próprio navegador: o convite é este, e só quando canOffer() deixa
        e.preventDefault();
        deferredPrompt = e;
        if (canOffer()) setTimeout(() => show(false), SHOW_DELAY_MS);
    });
    window.addEventListener('appinstalled', () => {
        deferredPrompt = null;
        hide();
    });
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPWAInstallPrompt);
} else {
    initPWAInstallPrompt();
}
