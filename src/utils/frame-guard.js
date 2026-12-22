// frame-guard.js - Proteção contra clickjacking.
//
// O GitHub Pages não deixa enviar cabeçalhos HTTP, e frame-ancestors / X-Frame-Options não funcionam
// numa <meta>. Por isso, dentro de uma moldura (iframe) de outro site, a página fica escondida: não
// há nada visível em que se possa levar alguém a clicar sem saber.
// Continuam a funcionar: molduras do próprio site e o servidor de desenvolvimento (localhost), que as
// pré-visualizações do editor mostram dentro de uma moldura.
// Carregado em primeiro lugar em todas as páginas (src/partials/scripts-common.html).

const LOCAL_HOSTS = /^(localhost|127\.0\.0\.1|\[::1\])$/;

/** true se a página está dentro de uma moldura de outra origem. */
export function isFramedByOtherSite(win = window) {
    if (win.top === win.self) return false;
    try {
        return win.top.location.origin !== win.location.origin;
    } catch (e) {
        return true; // outra origem: o browser não deixa ler top.location
    }
}

/** Esconde a página se estiver numa moldura de outro site. Devolve true se a escondeu. */
export function guardAgainstFraming(win = window, doc = document) {
    if (LOCAL_HOSTS.test(win.location.hostname) || !isFramedByOtherSite(win)) return false;
    // CSSOM (não é bloqueado pela CSP) e !important, para nenhuma folha de estilos o desfazer
    doc.documentElement.style.setProperty('display', 'none', 'important');
    return true;
}

guardAgainstFraming();
