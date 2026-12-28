// hoteis.js - Sistema de listagem e filtros de hotéis e alojamento
import { siteUrl } from '../utils/site-root.js';
import { followHash } from '../utils/hash-target.js';
import { phoneLink } from '../utils/phone-link.js';
import { isHttpUrl } from '../utils/sanitize.js';
import { detailList, labelled, metaLine, showActiveFilters, translateValue } from '../utils/listing-card.js';

// Valores dos dados → chave de tradução do filtro com o mesmo valor (hoteis.html)
const VALUE_KEYS = {
    'Hotel': 'hoteis.hotel',
    'Hostel': 'hoteis.hostel',
    'Alojamento Local': 'hoteis.alojamento_local',
    'Centro': 'hoteis.centro',
    'Montenegro': 'hoteis.montenegro',
    'Pequeno-almoço': 'hoteis.pequenoalmoo',
    'Wi-Fi': 'hoteis.wifi',
    'Estacionamento': 'hoteis.estacionamento',
    'Piscina': 'hoteis.piscina',
    'Cozinha Partilhada': 'hoteis.cozinha_partilhada'
};

/**
 * Classe para gerir hotéis e alojamentos
 */
class HoteisManager {
    constructor() {
        this.hoteis = [];
        this.filteredHoteis = [];
        this.searchTerm = '';
        this.activeFilters = {
            tipo: [],
            zona: [],
            preco: [],
            classificacao: [],
            servicos: []
        };
    }

    /**
     * Carrega dados dos hotéis do JSON
     */
    async loadHoteis() {
        try {
            const response = await fetch(siteUrl('assets/data/hoteis.json'));
            if (!response.ok) {
                throw new Error('Erro ao carregar dados dos hotéis');
            }
            this.hoteis = await response.json();
            this.filteredHoteis = [...this.hoteis];
            return true;
        } catch (error) {
            console.error('Erro ao carregar hotéis:', error);
            return false;
        }
    }

    /**
     * Filtra hotéis baseado em pesquisa e filtros ativos
     */
    filterHoteis() {
        let results = [...this.hoteis];

        // Aplicar pesquisa por nome, descrição ou morada
        if (this.searchTerm.trim()) {
            const searchLower = this.searchTerm.toLowerCase().trim();
            results = results.filter(hotel => 
                hotel.nome.toLowerCase().includes(searchLower) ||
                hotel.descricao?.toLowerCase().includes(searchLower) ||
                hotel.morada.toLowerCase().includes(searchLower)
            );
        }

        // Aplicar filtros por tipo
        if (this.activeFilters.tipo.length > 0) {
            results = results.filter(hotel => 
                this.activeFilters.tipo.includes(hotel.tipo)
            );
        }

        // Aplicar filtros por zona
        if (this.activeFilters.zona.length > 0) {
            results = results.filter(hotel => 
                this.activeFilters.zona.includes(hotel.zona)
            );
        }

        // Aplicar filtros por preço
        if (this.activeFilters.preco.length > 0) {
            results = results.filter(hotel => 
                this.activeFilters.preco.includes(hotel.preco)
            );
        }

        // Aplicar filtros por classificação
        if (this.activeFilters.classificacao.length > 0) {
            results = results.filter(hotel => {
                const rating = parseInt(hotel.classificacao, 10);
                return this.activeFilters.classificacao.some(filter => {
                    if (filter === '1-2') return rating >= 1 && rating <= 2;
                    if (filter === '3') return rating === 3;
                    if (filter === '4-5') return rating >= 4 && rating <= 5;
                    return false;
                });
            });
        }

        // Aplicar filtros por serviços
        if (this.activeFilters.servicos.length > 0) {
            results = results.filter(hotel => {
                if (!hotel.servicos) return false;
                return this.activeFilters.servicos.every(servico => 
                    hotel.servicos.includes(servico)
                );
            });
        }

        this.filteredHoteis = results;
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
            zona: [],
            preco: [],
            classificacao: [],
            servicos: []
        };
        this.searchTerm = '';
    }

    /**
     * Retorna hotéis filtrados
     */
    getFilteredHoteis() {
        return this.filteredHoteis;
    }
}

// Instância global
const hoteisManager = new HoteisManager();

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
 * Renderiza cards de hotéis
 */
function renderHoteis(hoteis, container) {
    if (!container) return;

    if (hoteis.length === 0) {
        renderEmpty(container, t('hotels.no_results_title', 'Nenhum alojamento encontrado'),
            t('hotels.no_results_text', 'Tente ajustar os filtros ou termo de pesquisa'));
        return;
    }

    const grid = h('div', 'hoteis-grid');

    hoteis.forEach(hotel => {
        const card = h('article', 'hotel-card');
        card.id = hotel.id;
        card.dataset.id = hotel.id;

        // Ficha curta: meta numa linha, nome, descrição, pormenores e serviços
        const estrelas = parseInt(hotel.classificacao, 10);
        const header = h('div', 'hotel-header');
        header.appendChild(metaLine('listing-meta', [
            translateValue(t, VALUE_KEYS, hotel.tipo),
            Number.isFinite(estrelas) ? t('hotels.card_stars', '{n} estrelas').replace('{n}', estrelas) : null,
            translateValue(t, VALUE_KEYS, hotel.zona),
            hotel.preco && labelled(t('hotels.card_price', 'Preço por noite'), hotel.preco)
        ]));
        if (hotel.destaque) header.appendChild(h('span', 'destaque-badge', hotel.destaque));
        card.appendChild(header);

        card.appendChild(h('h3', 'hotel-nome', hotel.nome));
        if (hotel.descricao) card.appendChild(h('p', 'listing-description', hotel.descricao));

        const details = detailList('listing-details', [
            { icon: 'i-pin', label: t('hotels.card_address', 'Morada'), value: hotel.morada },
            { icon: 'i-phone', label: t('hotels.card_phone', 'Telefone'), value: hotel.telefone && phoneLink(hotel.telefone) }
        ]);
        if (details) card.appendChild(details);

        if (hotel.servicos && hotel.servicos.length > 0) {
            const servicos = h('ul', 'hotel-servicos');
            servicos.setAttribute('aria-label', t('hotels.filter_services', 'Serviços'));
            hotel.servicos.forEach(servico => servicos.appendChild(h('li', 'servico-badge', translateValue(t, VALUE_KEYS, servico))));
            card.appendChild(servicos);
        }

        const actions = h('div', 'hotel-actions');
        const maps = safeHref(hotel.mapsLink);
        if (maps) {
            const a = h('a', 'btn-map', t('listings.view_on_map', 'Ver no mapa'));
            a.href = maps; a.target = '_blank'; a.rel = 'noopener noreferrer';
            actions.appendChild(a);
        }
        const site = safeHref(hotel.website);
        if (site) {
            const a = h('a', 'btn-website', 'Website');
            a.href = site; a.target = '_blank'; a.rel = 'noopener noreferrer';
            actions.appendChild(a);
        }
        if (actions.childElementCount) card.appendChild(actions);

        if (typeof createFavoriteButton === 'function') {
            header.appendChild(createFavoriteButton(hotel.id, 'hotel', hotel.nome, `hoteis.html#${hotel.id}`));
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
        counter.textContent = t('hotels.results_count_n', 'A mostrar {count} de {total} alojamentos')
            .replace('{count}', count).replace('{total}', total);
    }
}

/**
 * Inicializa página de hotéis
 */
async function initializeHoteisPage() {
    const container = document.getElementById('hoteis-container');
    const searchInput = document.getElementById('search-hoteis');
    const clearSearchBtn = document.getElementById('clear-search');
    const clearFiltersBtn = document.getElementById('clear-filters');

    if (!container) return;

    // Mostrar loading
    const loading = h('div', 'loading');
    loading.appendChild(h('p', '', t('hotels.loading', 'A carregar alojamentos...')));
    container.replaceChildren(loading);

    // Carregar dados
    const loaded = await hoteisManager.loadHoteis();
    
    if (!loaded) {
        const errorMsg = t('errors.load_hotels', 'Erro ao carregar dados dos alojamentos.');
        const tryAgain = t('errors.try_again', 'Por favor, tente novamente mais tarde.');
        // Textos traduzidos: com textContent, nunca num modelo HTML
        const erro = h('div', 'error-message');
        erro.append(h('p', '', errorMsg), h('p', '', tryAgain));
        container.replaceChildren(erro);
        return;
    }

    // Renderizar todos os hotéis inicialmente
    renderHoteis(hoteisManager.hoteis, container);
    updateResultsCount(
        hoteisManager.hoteis.length,
        hoteisManager.hoteis.length
    );

    // As traduções podem chegar depois da primeira apresentação: voltar a desenhar os cartões e o
    // contador (applyTranslations repõe o texto fixo de #results-count antes deste evento)
    document.addEventListener('i18nLoaded', () => {
        const results = hoteisManager.filterHoteis();
        renderHoteis(results, container);
        updateResultsCount(results.length, hoteisManager.hoteis.length);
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
                hoteisManager.setSearchTerm(query);
                const results = hoteisManager.filterHoteis();
                renderHoteis(results, container);
                updateResultsCount(results.length, hoteisManager.hoteis.length);
            }, 300);
        });
    }

    // Event listener para limpar pesquisa
    if (clearSearchBtn) {
        clearSearchBtn.addEventListener('click', function() {
            if (searchInput) {
                searchInput.value = '';
                this.hidden = true;
                hoteisManager.setSearchTerm('');
                const results = hoteisManager.filterHoteis();
                renderHoteis(results, container);
                updateResultsCount(results.length, hoteisManager.hoteis.length);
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
            
            hoteisManager.toggleFilter(filterType, filterValue);
            const results = hoteisManager.filterHoteis();
            renderHoteis(results, container);
            updateResultsCount(results.length, hoteisManager.hoteis.length);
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
            hoteisManager.clearFilters();
            const results = hoteisManager.filterHoteis();
            renderHoteis(results, container);
            updateResultsCount(results.length, hoteisManager.hoteis.length);
        });
    }

    // Links diretos para um item (pesquisa, favoritos); se um filtro o esconder, limpar os filtros
    followHash(hoteisManager.hoteis.map(item => item.id), id => {
        if (!document.getElementById(id)) clearFiltersBtn?.click();
    });
}

// Inicializar quando o DOM estiver pronto
document.addEventListener('DOMContentLoaded', function() {
    // Verificar se estamos na página de hotéis
    if (document.getElementById('hoteis-container')) {
        initializeHoteisPage();
    }
});
