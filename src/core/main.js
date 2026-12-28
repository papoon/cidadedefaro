// main.js - Script principal da aplicação

document.addEventListener('DOMContentLoaded', function() {
    // Marcar o link da página atual (nav principal + índice)
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('nav a').forEach(link => {
        const href = link.getAttribute('href');
        if (href === currentPage || (currentPage === '' && href === 'index.html')) {
            link.classList.add('active');
            link.setAttribute('aria-current', 'page');
        }
    });

    initNavIndex();
});

// "Índice" — painel com todas as secções do site (src/partials/navigation.html). Abre-se pelo
// botão da navegação do cabeçalho ou pelo da barra inferior (src/partials/footer.html). No
// telemóvel só existe o da barra: o painel abre por cima dela e o foco entra no painel, porque no
// HTML ele está no cabeçalho, longe do botão. Exportado para os testes.
export function initNavIndex() {
    const panel = document.getElementById('nav-index');
    const toggles = [...document.querySelectorAll('[aria-controls="nav-index"]')];
    if (!panel || !toggles.length) return;
    let opener = null;

    const setExpanded = (value) => toggles.forEach((t) => t.setAttribute('aria-expanded', String(value)));
    const isToggle = (node) => toggles.some((t) => t.contains(node));

    const open = (toggle) => {
        opener = toggle;
        panel.hidden = false;
        setExpanded(true);
        if (toggle.closest('.tab-bar')) panel.querySelector('a')?.focus({ preventScroll: true });
    };
    const close = (returnFocus) => {
        if (panel.hidden) return;
        panel.hidden = true;
        setExpanded(false);
        if (returnFocus) opener?.focus();
        opener = null;
    };

    toggles.forEach((toggle) => {
        toggle.addEventListener('click', (e) => {
            e.stopPropagation();
            panel.hidden ? open(toggle) : close(false);
        });
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !panel.hidden) close(true);
    });

    document.addEventListener('click', (e) => {
        if (!panel.hidden && !panel.contains(e.target) && !isToggle(e.target)) close(false);
    });

    // Fechar quando o foco sai do painel (Tab para fora)
    panel.addEventListener('focusout', (e) => {
        if (e.relatedTarget && !panel.contains(e.relatedTarget) && !isToggle(e.relatedTarget)) close(false);
    });

    // Ao voltar atrás (bfcache) a página não deve reaparecer com o painel aberto
    window.addEventListener('pagehide', () => close(false));
}
