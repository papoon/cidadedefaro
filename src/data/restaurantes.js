// restaurantes.js - Sistema de listagem e filtros de restaurantes
import { siteUrl } from '../utils/site-root.js';
import { followHash } from '../utils/hash-target.js';
import { phoneLink } from '../utils/phone-link.js';
import { isHttpUrl } from '../utils/sanitize.js';
import { detailList, labelled, metaLine, showActiveFilters, translateValue } from '../utils/listing-card.js';

// Valores dos dados → chave de tradução do filtro com o mesmo valor (restaurantes.html)
const VALUE_KEYS = {
    'Café': 'restaurantes.caf',
    'Pastelaria': 'restaurantes.pastelaria',
    'Restaurante': 'restaurantes.restaurante',
    'Tradicional': 'restaurantes.tradicional',
    'Vegetariano': 'restaurantes.vegetariano',
    'Take-away': 'restaurantes.takeaway',
    'Marisqueira': 'restaurantes.marisqueira',
    'Fast-food': 'restaurantes.fastfood',
    'Internacional': 'restaurantes.internacional',
    'Centro': 'restaurantes.centro',
    'Cidade Velha': 'restaurantes.cidade_velha',
    'Universidade': 'restaurantes.universidade',
    'Praia': 'restaurantes.praia'
};

/**
 * Classe para gerir restaurantes
 */
class RestaurantesManager {
    constructor() {
        this.restaurantes = [];
        this.filteredRestaurantes = [];
        this.searchTerm = '';
        this.activeFilters = {
            tipo: [],
            categoria: [],
            zona: [],
            preco: []
        };
    }

    /**
     * Carrega dados dos restaurantes do JSON
     */
    async loadRestaurantes() {
        try {
            const response = await fetch(siteUrl('assets/data/restaurantes.json'));
            if (!response.ok) {
                throw new Error('Erro ao carregar dados dos restaurantes');
            }
            this.restaurantes = await response.json();
            this.filteredRestaurantes = [...this.restaurantes];
            return true;
        } catch (error) {
            console.error('Erro ao carregar restaurantes:', error);
            return false;
        }
    }

    /**
     * Filtra restaurantes baseado em pesquisa e filtros ativos
     */
    filterRestaurantes() {
        let results = [...this.restaurantes];

        // Aplicar pesquisa por nome
        if (this.searchTerm.trim()) {
            const searchLower = this.searchTerm.toLowerCase().trim();
            results = results.filter(rest => 
                rest.nome.toLowerCase().includes(searchLower) ||
                rest.descricao?.toLowerCase().includes(searchLower) ||
                rest.morada.toLowerCase().includes(searchLower)
            );
        }

        // Aplicar filtros por tipo
        if (this.activeFilters.tipo.length > 0) {
            results = results.filter(rest => 
                this.activeFilters.tipo.includes(rest.tipo)
            );
        }

        // Aplicar filtros por categoria
        if (this.activeFilters.categoria.length > 0) {
            results = results.filter(rest => 
                this.activeFilters.categoria.includes(rest.categoria)
            );
        }

        // Aplicar filtros por zona
        if (this.activeFilters.zona.length > 0) {
            results = results.filter(rest => 
                this.activeFilters.zona.includes(rest.zona)
            );
        }

        // Aplicar filtros por preço
        if (this.activeFilters.preco.length > 0) {
            results = results.filter(rest => 
                this.activeFilters.preco.includes(rest.preco)
            );
        }

        this.filteredRestaurantes = results;
        return results;
    }

    /**
     * Define termo de pesquisa
     */
    setSearchTerm(term) {
        this.searchTerm = term;
    }

    /**
     * Adiciona ou remove filtro
     */
    toggleFilter(filterType, value) {
        const index = this.activeFilters[filterType].indexOf(value);
        if (index > -1) {
            this.activeFilters[filterType].splice(index, 1);
        } else {
            this.activeFilters[filterType].push(value);
        }
    }

    /**
     * Limpa todos os filtros
     */
    clearFilters() {
        this.activeFilters = {
            tipo: [],
            categoria: [],
            zona: [],
            preco: []
        };
        this.searchTerm = '';
    }

    /**
     * Retorna restaurantes filtrados
     */
    getFilteredRestaurantes() {
        return this.filteredRestaurantes;
    }
}

// Instância global
const restaurantesManager = new RestaurantesManager();

// Small DOM builder: data from JSON is always set as text, never parsed as HTML
function h(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
}

function safeHref(url) {
    return isHttpUrl(url) ? String(url).trim() : null;
}

// Texto traduzido, com o português como reserva enquanto o JSON do idioma não chega
function t(key, fallback) {
    return window.i18n?.t(key) || fallback;
}

function renderEmpty(container, title, text) {
    const box = h('div', 'no-results');
    box.append(h('h3', '', title), h('p', '', text));
    container.replaceChildren(box);
}

/**
 * Renderiza cards de restaurantes
 */
function renderRestaurantes(restaurantes, container) {
    if (!container) return;

    if (restaurantes.length === 0) {
        renderEmpty(container, t('restaurants.no_results_title', 'Nenhum estabelecimento encontrado'),
            t('restaurants.no_results_text', 'Tente ajustar os filtros ou termo de pesquisa'));
        return;
    }

    const grid = h('div', 'restaurantes-grid');

    restaurantes.forEach(rest => {
        const card = h('article', 'restaurante-card');
        card.id = rest.id;
        card.dataset.id = rest.id;

        // Ficha curta: meta numa linha, nome, descrição e só os pormenores que servem para lá ir
        const header = h('div', 'restaurante-header');
        header.appendChild(metaLine('listing-meta', [
            translateValue(t, VALUE_KEYS, rest.tipo),
            translateValue(t, VALUE_KEYS, rest.categoria),
            translateValue(t, VALUE_KEYS, rest.zona),
            rest.preco && labelled(t('restaurants.card_price', 'Preço'), rest.preco)
        ]));
        if (rest.destaque) header.appendChild(h('span', 'destaque-badge', rest.destaque));
        card.appendChild(header);

        card.appendChild(h('h3', 'restaurante-nome', rest.nome));
        if (rest.descricao) card.appendChild(h('p', 'listing-description', rest.descricao));

        const details = detailList('listing-details', [
            { icon: 'i-pin', label: t('restaurants.card_address', 'Morada'), value: rest.morada },
            { icon: 'i-clock', label: t('restaurants.card_hours', 'Horário'), value: rest.horario },
            { icon: 'i-phone', label: t('restaurants.card_phone', 'Telefone'), value: rest.telefone && phoneLink(rest.telefone) }
        ]);
        if (details) card.appendChild(details);

        const maps = safeHref(rest.mapsLink);
        if (maps) {
            const actions = h('div', 'restaurante-actions');
            const a = h('a', 'btn-map', t('listings.view_on_map', 'Ver no mapa'));
            a.href = maps; a.target = '_blank'; a.rel = 'noopener noreferrer';
            actions.appendChild(a);
            card.appendChild(actions);
        }

        if (typeof createFavoriteButton === 'function') {
            header.appendChild(createFavoriteButton(rest.id, 'restaurant', rest.nome, `restaurantes.html#${rest.id}`));
        }

        grid.appendChild(card);
    });

    container.replaceChildren(grid);
}

/**
 * Atualiza contadores de resultados
 */
function updateResultsCount(count, total) {
    const counter = document.getElementById('results-count');
    if (counter) {
        counter.textContent = t('restaurants.results_count_n', 'A mostrar {count} de {total} estabelecimentos')
            .replace('{count}', count).replace('{total}', total);
    }
}

/**
 * Inicializa página de restaurantes
 */
async function initializeRestaurantesPage() {
    const container = document.getElementById('restaurantes-container');
    const searchInput = document.getElementById('search-restaurantes');
    const clearSearchBtn = document.getElementById('clear-search');
    const clearFiltersBtn = document.getElementById('clear-filters');

    if (!container) return;

    // Mostrar loading
    const loading = h('div', 'loading');
    loading.appendChild(h('p', '', t('restaurants.loading', 'A carregar estabelecimentos...')));
    container.replaceChildren(loading);

    // Carregar dados
    const loaded = await restaurantesManager.loadRestaurantes();
    
    if (!loaded) {
        const errorMsg = t('errors.load_restaurants', 'Erro ao carregar dados dos estabelecimentos.');
        const tryAgain = t('errors.try_again', 'Por favor, tente novamente mais tarde.');
        // Textos traduzidos: com textContent, nunca num modelo HTML
        const erro = h('div', 'error-message');
        erro.append(h('p', '', errorMsg), h('p', '', tryAgain));
        container.replaceChildren(erro);
        return;
    }

    // Renderizar todos os restaurantes inicialmente
    renderRestaurantes(restaurantesManager.restaurantes, container);
    updateResultsCount(
        restaurantesManager.restaurantes.length,
        restaurantesManager.restaurantes.length
    );

    // As traduções podem chegar depois da primeira apresentação: voltar a desenhar os cartões e o
    // contador (applyTranslations repõe o texto fixo de #results-count antes deste evento)
    document.addEventListener('i18nLoaded', () => {
        const results = restaurantesManager.filterRestaurantes();
        renderRestaurantes(results, container);
        updateResultsCount(results.length, restaurantesManager.restaurantes.length);
        showActiveFilters(t, document.querySelectorAll('.filter-checkbox input[type="checkbox"]'));
    });

    // Event listener para pesquisa
    if (searchInput) {
        let searchTimeout;
        searchInput.addEventListener('input', function() {
            clearTimeout(searchTimeout);
            const query = this.value.trim();
            
            if (clearSearchBtn) {
                clearSearchBtn.hidden = !query;
            }

            searchTimeout = setTimeout(() => {
                restaurantesManager.setSearchTerm(query);
                const results = restaurantesManager.filterRestaurantes();
                renderRestaurantes(results, container);
                updateResultsCount(results.length, restaurantesManager.restaurantes.length);
            }, 300);
        });
    }

    // Event listener para limpar pesquisa
    if (clearSearchBtn) {
        clearSearchBtn.addEventListener('click', function() {
            if (searchInput) {
                searchInput.value = '';
                this.hidden = true;
                restaurantesManager.setSearchTerm('');
                const results = restaurantesManager.filterRestaurantes();
                renderRestaurantes(results, container);
                updateResultsCount(results.length, restaurantesManager.restaurantes.length);
                searchInput.focus();
            }
        });
    }

    // Event listeners para filtros
    const filterCheckboxes = document.querySelectorAll('.filter-checkbox input[type="checkbox"]');
    filterCheckboxes.forEach(checkbox => {
        checkbox.addEventListener('change', function() {
            const filterType = this.getAttribute('data-filter-type');
            const filterValue = this.value;
            showActiveFilters(t, filterCheckboxes);
            
            restaurantesManager.toggleFilter(filterType, filterValue);
            const results = restaurantesManager.filterRestaurantes();
            renderRestaurantes(results, container);
            updateResultsCount(results.length, restaurantesManager.restaurantes.length);
        });
    });

    // Event listener para limpar filtros
    if (clearFiltersBtn) {
        clearFiltersBtn.addEventListener('click', function() {
            // Desmarcar todos os checkboxes
            filterCheckboxes.forEach(cb => cb.checked = false);
            showActiveFilters(t, filterCheckboxes);
            
            // Limpar campo de pesquisa
            if (searchInput) {
                searchInput.value = '';
            }
            if (clearSearchBtn) {
                clearSearchBtn.hidden = true;
            }
            
            // Resetar filtros
            restaurantesManager.clearFilters();
            const results = restaurantesManager.filterRestaurantes();
            renderRestaurantes(results, container);
            updateResultsCount(results.length, restaurantesManager.restaurantes.length);
        });
    }

    // Links diretos para um item (pesquisa, favoritos); se um filtro o esconder, limpar os filtros
    followHash(restaurantesManager.restaurantes.map(item => item.id), id => {
        if (!document.getElementById(id)) clearFiltersBtn?.click();
    });
}

// Inicializar quando o DOM estiver pronto
document.addEventListener('DOMContentLoaded', function() {
    // Verificar se estamos na página de restaurantes
    if (document.getElementById('restaurantes-container')) {
        initializeRestaurantesPage();
    }
});
