// sugestoes.js - Página sugestoes.html: formulário de sugestões do Tally (tally.so), embebido para
// parecer parte do site (fundo transparente, sem título do Tally, altura ajustada ao conteúdo).
//
// - Os IDs dos formulários (um por língua: o Tally é monolíngue) estão só aqui, em TALLY_FORMS.
// - A altura dinâmica é feita pelo embed.js do Tally (protocolo iframe-resizer), carregado só nesta
//   página: a CSP de sugestoes.html tem https://tally.so/widgets/embed.js em script-src e
//   https://tally.so em frame-src.
// - Proteções: mensagens só aceites da origem e da janela do iframe; iframe em sandbox sem
//   allow-top-navigation; redirecionamentos do formulário para fora deste site travados
//   (blocksRedirect). Contra bots, a proteção é no Tally (reCAPTCHA, duplicados): as respostas vão
//   do browser diretamente para o Tally, e quem quiser abusar nem precisa de passar por esta página.
// - Campos ocultos enviados ao Tally: lang (pt/en) e origem (só o caminho da página deste site de
//   onde a pessoa veio, nunca um URL de outro site). O embed.js junta ainda originPage (esta página).
// - Sem rede, ou se o Tally não carregar, mostra-se o bloco de alternativa (#sugestoes-fallback),
//   com o link direto para o formulário e para as issues do GitHub.

import { isSameOriginUrl } from '../utils/sanitize.js';

export const TALLY_ORIGIN = 'https://tally.so';
export const TALLY_SCRIPT = `${TALLY_ORIGIN}/widgets/embed.js`;

// IDs de tally.so/r/<ID> (formulários PT e EN do projeto).
export const TALLY_FORMS = {
    pt: 'o9O4D1',
    en: 'peVlyV'
};

const LOAD_TIMEOUT_MS = 15000;
export const IFRAME_SANDBOX = 'allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox';

const t = (key, fallback) => {
    const value = window.i18n?.t?.(key);
    return typeof value === 'string' && value !== key ? value : fallback;
};

/** Língua da página: fixa nas páginas geradas (data-static-lang), senão o lang do <html> ("en-GB"). */
export function pageLang(doc = document) {
    const lang = doc.documentElement.dataset.staticLang || doc.documentElement.lang;
    return /^en(-|$)/i.test(lang) ? 'en' : 'pt';
}

/** Caminho (pathname) da página deste site de onde a pessoa veio; '' para outros sites ou sem referrer. */
export function originPath(referrer, base) {
    if (!referrer || !isSameOriginUrl(referrer, base)) return '';
    return new URL(referrer, base).pathname;
}

/** URL do embed do Tally para a língua dada. */
export function embedUrl(lang, { origem = '', forms = TALLY_FORMS } = {}) {
    const id = forms[lang] || forms.pt;
    const url = new URL(`/embed/${encodeURIComponent(id)}`, TALLY_ORIGIN);
    url.searchParams.set('alignLeft', '1');
    url.searchParams.set('hideTitle', '1');
    url.searchParams.set('transparentBackground', '1');
    url.searchParams.set('dynamicHeight', '1');
    url.searchParams.set('lang', lang);
    if (origem) url.searchParams.set('origem', origem);
    return url.toString();
}

/** Link direto (página do Tally), para quando o embed não funciona. */
export function directUrl(lang, forms = TALLY_FORMS) {
    return `${TALLY_ORIGIN}/r/${encodeURIComponent(forms[lang] || forms.pt)}`;
}

/**
 * Mensagem do Tally enviada por postMessage ({"event":"Tally.FormSubmitted","payload":{...}} em
 * string JSON). Devolve { event, payload }, ou null se não vier do Tally (origem ou janela errada).
 */
export function tallyMessage(message, iframeWindow) {
    if (!message || message.origin !== TALLY_ORIGIN) return null;
    if (iframeWindow && message.source !== iframeWindow) return null;
    if (typeof message.data !== 'string') return null;
    try {
        const data = JSON.parse(message.data);
        if (typeof data?.event !== 'string' || !data.event.startsWith('Tally.')) return null;
        return { event: data.event, payload: data.payload && typeof data.payload === 'object' ? data.payload : {} };
    } catch (e) {
        return null;
    }
}

/** Só o nome do evento do Tally (ou null). */
export function tallyEvent(message, iframeWindow) {
    return tallyMessage(message, iframeWindow)?.event ?? null;
}

/**
 * true se um "Tally.FormRedirect" deve ser travado. O embed.js muda a página de topo para o URL
 * pedido pelo formulário ("Redirect on completion"): só deixamos ir para páginas deste site, para
 * que uma conta Tally comprometida não consiga mandar quem sugere para um site de phishing.
 */
export function blocksRedirect(payload, base = location.href) {
    const url = payload?.url;
    return typeof url !== 'string' || url.trim() === '' || !isSameOriginUrl(url, base);
}

function loadTallyScript(doc) {
    if (window.Tally?.loadEmbeds) return Promise.resolve();
    return new Promise((resolve, reject) => {
        let script = doc.querySelector(`script[src="${TALLY_SCRIPT}"]`);
        if (!script) {
            script = doc.createElement('script');
            script.src = TALLY_SCRIPT;
            script.async = true;
            doc.head.appendChild(script);
        }
        script.addEventListener('load', () => resolve(), { once: true });
        script.addEventListener('error', () => reject(new Error('Tally embed.js não carregou')), { once: true });
    });
}

/**
 * Monta o formulário em `container`. Devolve uma função que o desmonta (usada ao mudar de língua
 * em desenvolvimento, onde a página é traduzida no browser).
 */
export function mountSuggestions(doc = document) {
    const container = doc.getElementById('sugestoes-form');
    const fallback = doc.getElementById('sugestoes-fallback');
    const done = doc.getElementById('sugestoes-done');
    const status = doc.getElementById('sugestoes-status');
    const directLink = doc.getElementById('sugestoes-direct-link');
    if (!container) return () => {};

    const lang = pageLang(doc);
    if (directLink) directLink.href = directUrl(lang);

    let loaded = false;
    let timer = null;
    let observer = null;
    // Sem resposta a tempo: troca o formulário pela alternativa (mas volta atrás se ele ainda chegar)
    const startTimer = () => {
        clearTimeout(timer);
        timer = setTimeout(showFallback, LOAD_TIMEOUT_MS);
    };

    const showFallback = () => {
        if (loaded) return;
        container.hidden = true;
        if (fallback) fallback.hidden = false;
    };

    container.replaceChildren();
    container.hidden = false;
    if (fallback) fallback.hidden = true;
    if (done) done.hidden = true;

    if (navigator.onLine === false) {
        showFallback();
        const retry = () => mountSuggestions(doc);
        window.addEventListener('online', retry, { once: true });
        return () => window.removeEventListener('online', retry);
    }

    const iframe = doc.createElement('iframe');
    iframe.dataset.tallySrc = embedUrl(lang, { origem: originPath(doc.referrer, location.href) });
    iframe.title = t('suggestions.form_title', 'Formulário de sugestões');
    iframe.className = 'suggestions-iframe';
    iframe.loading = 'lazy';
    iframe.width = '100%';
    iframe.height = '520';
    // O formulário não pode navegar esta página (sem allow-top-navigation): um formulário alterado
    // no Tally não consegue mandar a pessoa para outro site. allow-popups: links do formulário.
    iframe.setAttribute('sandbox', IFRAME_SANDBOX);
    container.appendChild(iframe);

    // Registado antes do embed.js: stopImmediatePropagation impede que o listener dele veja a mensagem
    const onMessage = (message) => {
        const msg = tallyMessage(message, iframe.contentWindow);
        const event = msg?.event;
        if (event === 'Tally.FormRedirect' && blocksRedirect(msg.payload)) {
            message.stopImmediatePropagation();
        } else if (event === 'Tally.FormLoaded') {
            loaded = true;
            clearTimeout(timer);
            container.hidden = false;
            if (fallback) fallback.hidden = true;
            container.classList.add('is-loaded');
        } else if (event === 'Tally.FormSubmitted') {
            // Trocar a página de agradecimento do Tally (com a marca "Criado com Tally", que só sai
            // no plano pago) por uma confirmação do site. Tirar o iframe também liberta a memória dele.
            clearTimeout(timer);
            container.replaceChildren();
            container.hidden = true;
            if (done) done.hidden = false;
            if (status) {
                status.textContent = t('suggestions.thanks', 'Obrigado! A sua sugestão foi enviada.');
                status.focus();
            }
        }
    };
    window.addEventListener('message', onMessage);

    // O embed.js só dá src ao iframe quando ele se aproxima do ecrã: o prazo do formulário conta a
    // partir daí, não da abertura da página (num ecrã pequeno a pessoa pode ainda não ter descido).
    if (typeof MutationObserver === 'function') {
        observer = new MutationObserver(() => {
            if (iframe.getAttribute('src')) {
                observer.disconnect();
                startTimer();
            }
        });
        observer.observe(iframe, { attributes: true, attributeFilter: ['src'] });
    }

    startTimer(); // prazo para o próprio embed.js
    loadTallyScript(doc)
        .then(() => {
            clearTimeout(timer);
            window.Tally?.loadEmbeds?.();
        })
        .catch(showFallback);

    return () => {
        clearTimeout(timer);
        observer?.disconnect();
        window.removeEventListener('message', onMessage);
    };
}

function init() {
    let unmount = mountSuggestions();
    let mountedLang = pageLang();
    document.getElementById('sugestoes-again')?.addEventListener('click', () => {
        unmount();
        unmount = mountSuggestions();
        document.getElementById('sugestoes-form')?.scrollIntoView({ block: 'start' });
    });
    // Em desenvolvimento a língua muda sem recarregar a página: montar o formulário da outra língua
    document.addEventListener('languageChanged', () => {
        if (pageLang() === mountedLang) return;
        unmount();
        mountedLang = pageLang();
        unmount = mountSuggestions();
    });
}

if (typeof document !== 'undefined' && document.getElementById('sugestoes-form')) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
}
