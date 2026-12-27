// hoteis.js - Sistema de listagem e filtros de hotéis e alojamento
import { siteUrl } from '../utils/site-root.js';
import { followHash } from '../utils/hash-target.js';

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
    const u = String(url || '');
    return /^https?:\/\//i.test(u) ? u : null;
}

// Texto traduzido, com o português como reserva enquanto o JSON do idioma não chega
function t(key, fallback) {
    return window.i18n?.t(key) || fallback;
}

function infoRow(label, value, valueClass) {
    if (value === undefined || value === null || value === '') return null;
    const row = h('div', 'info-row');
    row.append(h('span', 'info-label', label), h('span', 'info-value' + (valueClass ? ' ' + valueClass : ''), value));
    return row;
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

        const header = h('div', 'hotel-header');
        header.appendChild(h('span', 'hotel-tipo', hotel.tipo));
        if (hotel.destaque) header.appendChild(h('span', 'destaque-badge', hotel.destaque));
        card.appendChild(header);

        card.appendChild(h('h3', 'hotel-nome', hotel.nome));

        const info = h('div', 'hotel-info');
        const estrelas = parseInt(hotel.classificacao, 10);
        [
            Number.isFinite(estrelas) ? infoRow(t('hotels.card_rating', 'Classificação'),
                `${'★'.repeat(estrelas)} (${t('hotels.card_stars', '{n} estrelas').replace('{n}', estrelas)})`, 'classificacao') : null,
            infoRow(t('hotels.card_zone', 'Zona'), hotel.zona),
            infoRow(t('hotels.card_address', 'Morada'), hotel.morada),
            infoRow(t('hotels.card_price', 'Preço por noite'), hotel.preco, 'preco'),
            infoRow(t('hotels.card_phone', 'Telefone'), hotel.telefone),
            // Sem telefone fixo publicado: remeter para a ficha/site do estabelecimento (não publicamos telemóveis)
            hotel.telefone ? null : infoRow(t('listings.contact_label', 'Contacto'),
                t('listings.contact_see_listing', 'Consulte a ficha no mapa ou o site do estabelecimento'))
        ].forEach(row => row && info.appendChild(row));
        card.appendChild(info);

        if (hotel.descricao) {
            const desc = h('div', 'hotel-descricao');
            desc.appendChild(h('p', '', hotel.descricao));
            card.appendChild(desc);
        }

        if (hotel.servicos && hotel.servicos.length > 0) {
            const servicos = h('div', 'hotel-servicos');
            hotel.servicos.forEach(servico => servicos.appendChild(h('span', 'servico-badge', servico)));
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
        counter.textContent = t('hotels.results_count_n', 'Mostrando {count} de {total} alojamentos')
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
        const errorMsg = t('errors.load_hotels', '❌ Erro ao carregar dados dos alojamentos.');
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
    });

    // Event listener para pesquisa
    if (searchInput) {
        let searchTimeout;
        searchInput.addEventListener('input', function() {
            clearTimeout(searchTimeout);
            const query = this.value.trim();
            
            if (clearSearchBtn) {
                clearSearchBtn.style.display = query ? 'block' : 'none';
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
                this.style.display = 'none';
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
            
            // Limpar campo de pesquisa
            if (searchInput) {
                searchInput.value = '';
            }
            if (clearSearchBtn) {
                clearSearchBtn.style.display = 'none';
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
