// hash-target.js - Ir para um item (#id) de uma lista criada em JavaScript.
//
// O browser procura o #id quando a página abre, antes de os dados carregarem, e não o
// encontra. As listas chamam followHash() depois de apresentarem os itens.

/**
 * Mostra e foca o item indicado no URL, agora e sempre que o #id mudar
 * @param {string[]} ids - Ids dos itens da lista (os outros #id ficam para o browser)
 * @param {(id: string) => void} [reveal] - Torna o item visível (filtros, lista recolhida)
 */
export function followHash(ids, reveal) {
    const go = () => {
        const id = location.hash.slice(1);
        if (!ids.includes(id)) return;
        if (reveal) reveal(id);
        const target = document.getElementById(id);
        if (!target) return;
        target.tabIndex = -1;
        target.focus({ preventScroll: true });
        // Sem animação: o scroll suave do site pode ser interrompido enquanto a página ainda carrega
        target.scrollIntoView({ block: 'center', behavior: 'instant' });
    };
    go();
    window.addEventListener('hashchange', go);
}
