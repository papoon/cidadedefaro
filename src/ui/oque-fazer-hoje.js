// oque-fazer-hoje.js - Filtros de atividades da página "O que fazer hoje" (por tipo e por dia).
// Era um <script> inline: a CSP do site não permite scripts inline (ver scripts/check-content.mjs).

function init() {
    const filterButtons = document.querySelectorAll('.filter-btn');
    const activityCards = document.querySelectorAll('.activity-card');
    const noResults = document.getElementById('no-results');
    const daySelector = document.getElementById('day-selector');

    let currentFilter = 'todos';
    let currentDay = 'todos';

    function applyFilters() {
        let visibleCount = 0;

        activityCards.forEach((card) => {
            const categories = card.getAttribute('data-categories');
            const days = card.getAttribute('data-days');
            const matchesCategory = currentFilter === 'todos' || (categories && categories.includes(currentFilter));
            const matchesDay = currentDay === 'todos' || (days && (days.includes(currentDay) || days.includes('todos')));

            if (matchesCategory && matchesDay) {
                card.classList.remove('hidden');
                visibleCount++;
            } else {
                card.classList.add('hidden');
            }
        });

        // Mensagem quando não há resultados
        noResults?.classList.toggle('hidden', visibleCount !== 0);
    }

    filterButtons.forEach((button) => {
        button.addEventListener('click', function () {
            filterButtons.forEach((btn) => btn.classList.remove('active'));
            this.classList.add('active');
            currentFilter = this.getAttribute('data-filter');
            applyFilters();
        });
    });

    daySelector?.addEventListener('change', function () {
        currentDay = this.value;
        applyFilters();
    });
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
